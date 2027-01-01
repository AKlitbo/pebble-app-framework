/**
 * @file readings_store.c
 * @brief The active readings store: holds the complication readings and their icons, owns the
 * appmessage readings channels, and asks the phone at launch, when the link comes back, and when the
 * slots the face shows change.
 *
 * @ingroup lib_stores
 */
#include "io/stores/readings_store.h"

#include "io/appmessage/appmessage_stores.h"
#include "io/appmessage/appmessage_features.h"
#include "io/stores/store_fetch.h"
#include "io/stores/system_store.h"
#include "ui/wire_gbitmap.h"

#include <stdlib.h>
#include <string.h>

// everything below is built only for a face with the readings keys. any other face gets the public
// calls as stubs, so its code runs nothing and every slot reads as nothing
#if defined(APPMESSAGE_HAS_READINGS)

/**
 * @brief Delay before the first ask after launch, in ms.
 *
 * It fires from the event loop so appmessage is open by then. The outbox holds every kind's ask at
 * once, so it does not have to wait behind the other stores' first asks.
 */
#define READINGS_FIRST_ASK_MS 1400

/// Every slot the face keeps, one bit each
#define READINGS_ALL_SLOTS ((uint16_t)((1u << READINGS_FACE_SLOTS) - 1u))

/**
 * @brief What the store holds for the slots it shows.
 *
 * It sits in one block on the heap, taken while the mask shows a slot and given back when it shows none,
 * so a face whose layout places no panel that reads a slot keeps that memory for everything else. With 16
 * slots, their captions, and their icons it comes to about 1.5 KB.
 */
typedef struct
{
    ReadingSlot slot[READINGS_FACE_SLOTS]; ///< The readings, filled up to s_count
#if defined(APPMESSAGE_HAS_READINGS_PANELS)
    /// Each slot's note, the goal caption a Plugin panel draws under its number. Only a face with Plugin
    /// panels keeps them, since only their fields carry one
    char note[READINGS_FACE_SLOTS][READINGS_NOTE_LEN];
#endif
#if defined(APPMESSAGE_HAS_READINGS_ICON)
    GBitmap *icon[READINGS_FACE_SLOTS]; ///< Each slot's icon, or NULL for none
#endif
} ReadingsHeld;

static ReadingsHeld *s_held;  ///< The readings, or NULL while the face shows no slot or the heap had no room
static uint8_t s_count;       ///< How many slots the phone sent, 0 for none
static uint16_t s_mask;       ///< The slots the face shows, bit 0 for the first
static uint16_t s_iconless;   ///< The slots in the mask the face draws without an icon
static GSize s_icon_size;     ///< The size the face draws an icon at, which the ask carries
static bool s_started;        ///< True once init has run
static bool s_live;           ///< Whether init started the store live, which only init decides
static void (*s_cb)(void);    ///< Called whenever a reading or an icon changes, so the face can redraw
static StoreFetch s_ask;      ///< The first ask or release after launch, while it waits
static bool s_fresh;          ///< Whether the watch may be missing what the phone sent, until a strip answers
static uint16_t s_left;       ///< The slots a reconfigure let go that no strip has shown the phone knows of

#if defined(APPMESSAGE_HAS_READINGS_PANELS)
#define READINGS_NOTES (s_held->note)
#else
#define READINGS_NOTES NULL
#endif

/**
 * @brief Whether the face shows a slot and the store holds its reading.
 *
 * @param index The slot, 0 for the first.
 * @return True when the slot is inside the mask and the readings are held.
 */
static bool shows_slot(uint8_t index)
{
    return s_held && index < READINGS_FACE_SLOTS && (s_mask & (1u << index)) != 0;
}

#if defined(APPMESSAGE_HAS_READINGS_ICON)
/**
 * @brief Whether a slot holds something to show, so its icon has a reading to sit beside.
 *
 * @param index The slot.
 * @return True for text, a number, a yes or no, or a time.
 */
static bool slot_has_reading(uint8_t index)
{
    const ReadingSlot *slot = s_held && index < s_count ? &s_held->slot[index] : NULL;
    return readings_slot_shows(slot, NULL) != READING_SHOWS_DASH;
}
#endif

/** @brief Tells the face something changed, when it asked to hear. */
static void notify(void)
{
    if (s_cb)
    {
        s_cb();
    }
}

/**
 * @brief Asks the phone for the slots the face shows, which is a release when it shows none. The ask
 * says fresh while the watch may be missing what the phone sent, so the phone sends it all again.
 */
static void ask(void)
{
    appmessage_request_readings(readings_wire_ask(s_mask, s_icon_size.w, s_icon_size.h, s_fresh));
}

/** @brief Tells the phone the face shows no slots, for a store started not live. */
static void release(void)
{
    appmessage_request_readings(0);
}

#if defined(APPMESSAGE_HAS_READINGS_ICON)
static uint16_t s_icon_tint; ///< One bit per slot, set for an icon to tint

/**
 * @brief Frees one slot's icon, if it has one.
 *
 * @param index The slot.
 * @return True when there was an icon to free.
 */
static bool drop_icon(uint8_t index)
{
    if (!s_held || !s_held->icon[index])
    {
        return false;
    }

    gbitmap_destroy(s_held->icon[index]);
    s_held->icon[index] = NULL;
    s_icon_tint &= (uint16_t)~(1u << index);
    return true;
}

/** @brief Frees every icon the store holds. */
static void drop_icons(void)
{
    for (uint8_t index = 0; index < READINGS_FACE_SLOTS; index++)
    {
        drop_icon(index);
    }
}

/**
 * @brief Keeps a new icon for a slot, freeing the one it held.
 *
 * @param index The slot.
 * @param icon The new icon, or NULL when there was no room to build it.
 * @param tint True for an icon to tint.
 */
static void put_icon(uint8_t index, GBitmap *icon, bool tint)
{
    drop_icon(index);
    s_held->icon[index] = icon;
    if (icon && tint)
    {
        s_icon_tint |= (uint16_t)(1u << index);
    }
}

/**
 * @brief Icon channel. An icon for a slot the face does not show, one it draws without an icon, or
 * one with no reading to sit beside, is left out, so its bitmap never takes heap and never draws
 * beside a dash. The phone sends
 * the strip before the icons, so the slot's reading is already here. A heap with no room leaves the
 * slot without one, which draws as no icon.
 *
 * @param buf The icon as the phone packed it.
 * @param len How many bytes there are.
 */
static void on_readings_icon(const uint8_t *buf, uint16_t len)
{
    ReadingIcon icon;
    if (!readings_icon_read(buf, len, &icon) || !shows_slot(icon.slot) || (s_iconless & (1u << icon.slot)))
    {
        return;
    }

    bool changed = drop_icon(icon.slot);
    if (!icon.clear && slot_has_reading(icon.slot))
    {
        // the old one is freed first, so the heap never holds two of a slot's icons at once
        put_icon(icon.slot, wire_gbitmap_create(&icon.bitmap), icon.tint);
        changed = changed || s_held->icon[icon.slot] != NULL;
    }

    if (changed)
    {
        notify();
    }
}
#endif

/**
 * @brief Takes the block the readings live in, if the store does not hold it yet. A new block starts
 * empty, with no slots sent and no icons.
 *
 * @return True when the store holds it, false when the heap had no room.
 */
static bool hold(void)
{
    if (!s_held)
    {
        s_held = calloc(1, sizeof(ReadingsHeld));
        s_count = 0;
    }
    return s_held != NULL;
}

/** @brief Gives the block back, icons and all, so every slot reads as nothing until the next hold. */
static void let_go(void)
{
#if defined(APPMESSAGE_HAS_READINGS_ICON)
    drop_icons();
#endif
    free(s_held);
    s_held = NULL;
    s_count = 0;
}

/**
 * @brief Strip channel. A strip that does not read clean leaves the readings as they were.
 *
 * A slot the new strip leaves out, or one that has nothing to show, loses its icon, so a clear from
 * the phone that went missing cannot leave an old icon beside a new reading.
 *
 * @param buf The strip as the phone packed it.
 * @param len How many bytes there are.
 */
static void on_readings_strip(const uint8_t *buf, uint16_t len)
{
    // a strip for a face that shows no slot has nowhere to land and nothing to draw
    if (!s_mask)
    {
        return;
    }

    // a heap that had no room for the block gets another try here, and one still full leaves the slots on
    // dashes. the phone counts what it sent meanwhile as sent and holds back an unchanged icon, so a strip
    // that has to take the block asks fresh, whether or not it reads clean, and the phone sends everything
    // again. the strip that answers finds the block held and goes on as a plain one
    bool late = !s_held;
    if (!hold())
    {
        return;
    }
    if (late)
    {
        s_fresh = true;
        if (!s_ask.timer)
        {
            ask();
        }
    }

    if (!readings_wire_decode(buf, len, s_held->slot, READINGS_FACE_SLOTS, &s_count, READINGS_NOTES))
    {
        return;
    }

    // a strip after the first ask is the phone answering, so the asks after it go as plain ones
    // again. one landing before the first ask goes is the phone sending what it held already, and
    // the watch is still missing anything it sent before the launch. a slot let go that the strip
    // carries as a dash or leaves out is one the phone holds nothing for either
    if (!late && !s_ask.timer)
    {
        s_fresh = false;
    }
    for (uint8_t index = 0; index < READINGS_FACE_SLOTS; index++)
    {
        if (index >= s_count || readings_slot_shows(&s_held->slot[index], NULL) == READING_SHOWS_DASH)
        {
            s_left &= (uint16_t)~(1u << index);
        }
    }

#if defined(APPMESSAGE_HAS_READINGS_ICON)
    for (uint8_t index = 0; index < READINGS_FACE_SLOTS; index++)
    {
        if (!slot_has_reading(index))
        {
            drop_icon(index);
        }
    }
#endif

    notify();
}

/**
 * @brief The phone link really dropped or came back. A drop keeps the readings, since most change
 * slowly. A return asks again, unless the first ask is still waiting to go. The ask goes fresh, so the
 * phone sends everything again however its sends fared while the link was down.
 */
static void on_link(void)
{
    if (system_store_bluetooth() && s_mask && !s_ask.timer)
    {
        s_fresh = true;
        ask();
    }
}

#endif

// --- public API ---

void readings_store_subscribe(void (*cb)(void))
{
#if defined(APPMESSAGE_HAS_READINGS)
    s_cb = cb;
#else
    (void)cb;
#endif
}

void readings_store_init(ReadingsConfig cfg, const ReadingsSeed *seed)
{
#if defined(APPMESSAGE_HAS_READINGS)
    s_started = true;
    s_live = cfg.live;
    s_mask = cfg.mask & READINGS_ALL_SLOTS;
    s_iconless = cfg.iconless & s_mask;
    s_icon_size = cfg.icon_size;
    // the store starts empty, so its asks go fresh until the phone answers. a phone whose code kept
    // running would otherwise hold back whatever it sent before
    s_fresh = true;
    s_left = 0;
    let_go();
    if (s_mask)
    {
        hold();
    }

    if (seed && s_held)
    {
        if (seed->slots)
        {
            s_count = seed->count < READINGS_FACE_SLOTS ? seed->count : READINGS_FACE_SLOTS;
            memcpy(s_held->slot, seed->slots, s_count * sizeof(ReadingSlot));
        }
#if defined(APPMESSAGE_HAS_READINGS_PANELS)
        if (seed->notes)
        {
            memcpy(s_held->note, seed->notes, s_count * sizeof(s_held->note[0]));
        }
#endif
#if defined(APPMESSAGE_HAS_READINGS_ICON)
        for (uint8_t index = 0; index < READINGS_FACE_SLOTS; index++)
        {
            if (seed->icon_resource[index] && !(s_iconless & (1u << index)))
            {
                put_icon(index, gbitmap_create_with_resource(seed->icon_resource[index]),
                         (seed->icon_tint & (1u << index)) != 0);
            }
        }
#endif
    }

    // the store's first word to the phone, once appmessage is open. a live store asks for the slots it
    // shows. one that is not tells the phone the face shows none, since a phone that subscribed for an
    // earlier layout keeps the subscription across its restarts. an ask still waiting from an earlier
    // start is replaced
    store_fetch_stop(&s_ask);
    s_ask.first_ms = READINGS_FIRST_ASK_MS;
    s_ask.request = cfg.live ? ask : release;
    store_fetch_arm(&s_ask);

    // only a live store takes its channels and the link, as stores.md and store_poll_start set out
    if (!cfg.live)
    {
        appmessage_on_readings_strip(NULL);
        appmessage_on_readings_icon(NULL);
        system_store_remove_link_listener(on_link);
        return;
    }

    appmessage_on_readings_strip(on_readings_strip);
#if defined(APPMESSAGE_HAS_READINGS_ICON)
    appmessage_on_readings_icon(on_readings_icon);
#endif
    system_store_add_link_listener(on_link);
#else
    (void)cfg;
    (void)seed;
#endif
}

void readings_store_reconfigure(ReadingsConfig cfg)
{
#if defined(APPMESSAGE_HAS_READINGS)
    // a store seeded for screenshots stays on its seed, and one whose init never ran has no channels
    if (!s_started || !s_live)
    {
        return;
    }

    uint16_t mask = cfg.live ? (uint16_t)(cfg.mask & READINGS_ALL_SLOTS) : 0;
    uint16_t iconless = (uint16_t)(cfg.iconless & mask);
    bool resized = !gsize_equal(&cfg.icon_size, &s_icon_size);
    if (mask == s_mask && iconless == s_iconless && !resized)
    {
        return;
    }

    // a slot that stays shown and leaves iconless had its icon sent while the store left it out. the phone
    // would hold it back as unchanged, so the ask goes fresh to have everything sent again
    if ((s_iconless & ~iconless & mask) != 0)
    {
        s_fresh = true;
    }

    // an icon at the old size stays until the phone sends the new one, so a resize never blanks it
    s_icon_size = cfg.icon_size;

    // an ask still waiting in the outbox goes out with the newest mask, so a slot that leaves and comes
    // back before it is written never left as far as the phone knows. the phone would then hold back
    // the reading and the icon it thinks are still here. so a slot back in the mask that was let go,
    // and that no strip has since shown as a dash or left out, makes the ask fresh
    s_left |= (uint16_t)(s_mask & ~mask);
    if ((mask & s_left) != 0)
    {
        s_fresh = true;
        s_left &= (uint16_t)~mask;
    }

    // a slot the face stops showing lets its reading and icon go. the icon takes no heap for a panel
    // that is gone, and a layout that brings the slot back shows a dash until the phone answers rather
    // than a reading from before it went
    for (uint8_t index = 0; s_held && index < READINGS_FACE_SLOTS; index++)
    {
#if defined(APPMESSAGE_HAS_READINGS_ICON)
        // a slot the face now draws without an icon gives its icon's heap back
        if (iconless & (1u << index))
        {
            drop_icon(index);
        }
#endif
        if ((mask & (1u << index)) == 0)
        {
            s_held->slot[index] = (ReadingSlot){0};
#if defined(APPMESSAGE_HAS_READINGS_PANELS)
            s_held->note[index][0] = '\0';
#endif
#if defined(APPMESSAGE_HAS_READINGS_ICON)
            drop_icon(index);
#endif
        }
    }

    // a mask that shows nothing gives the readings' block back, and one that shows a slot again takes it.
    // a heap with no room leaves the slots on dashes until a strip finds room. a block taken while the
    // face already showed slots missed whatever the phone sent meanwhile, so that ask goes fresh
    bool missed = s_mask && !s_held;
    s_mask = mask;
    s_iconless = iconless;
    if (mask == 0)
    {
        let_go();
    }
    else if (hold() && missed)
    {
        s_fresh = true;
    }

    // while the first ask still waits, it takes the new mask when it goes. otherwise a settings push
    // at launch would have the phone send every reading and icon twice
    if (!s_ask.timer)
    {
        ask();
    }

    notify();
#else
    (void)cfg;
#endif
}

const ReadingSlot *readings_store_slot(uint8_t index)
{
#if defined(APPMESSAGE_HAS_READINGS)
    if (!shows_slot(index) || index >= s_count)
    {
        return NULL;
    }

    return &s_held->slot[index];
#else
    (void)index;
    return NULL;
#endif
}

const char *readings_slot_note(uint8_t index)
{
#if defined(APPMESSAGE_HAS_READINGS_PANELS)
    if (!shows_slot(index) || index >= s_count)
    {
        return "";
    }

    return s_held->note[index];
#else
    (void)index;
    return "";
#endif
}

const GBitmap *readings_store_icon(uint8_t index, bool *tint)
{
#if defined(APPMESSAGE_HAS_READINGS_ICON)
    if (!shows_slot(index) || !s_held->icon[index])
    {
        return NULL;
    }

    if (tint)
    {
        *tint = (s_icon_tint & (1u << index)) != 0;
    }
    return s_held->icon[index];
#else
    (void)index;
    (void)tint;
    return NULL;
#endif
}

void readings_store_deinit(void)
{
#if defined(APPMESSAGE_HAS_READINGS)
#if defined(APPMESSAGE_HAS_READINGS_ICON)
    appmessage_on_readings_icon(NULL);
#endif
    appmessage_on_readings_strip(NULL);
    let_go();
#endif
}
