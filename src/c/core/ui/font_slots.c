/**
 * @file font_slots.c
 * @brief The decisions behind the font registry: who owns each slot's font, when a swap has
 * nothing to do, and when a font can be freed.
 *
 * @ingroup lib_core
 */
#include "ui/font_slots.h"

#include <stddef.h>

/**
 * @brief Whether a slot id is inside the tables.
 *
 * @param slots The registry's tables.
 * @param id The slot.
 * @return true when the tables hold that slot.
 */
static bool slot_in_range(const FontSlots *slots, int id)
{
    return id >= 0 && id < slots->count;
}

void font_slots_put(const FontSlots *slots, int id, void *handle, bool owned)
{
    if (!slot_in_range(slots, id))
    {
        return;
    }

    slots->handles[id] = handle;
    slots->states[id] = owned ? FONT_SLOT_OWNED : FONT_SLOT_UNOWNED;
}

/**
 * @brief Writes a font that was just loaded into a slot, or empties the slot when the load failed.
 *
 * @param slots The registry's tables.
 * @param resources One resource id a slot.
 * @param id The slot.
 * @param resource The resource the font was loaded from.
 * @param handle The loaded font, or NULL when the load failed.
 * @return true when there is a font to write.
 */
static bool put_loaded(const FontSlots *slots, uint32_t *resources, int id, uint32_t resource,
                       void *handle)
{
    slots->handles[id] = handle;
    slots->states[id] = handle ? FONT_SLOT_LOADED : FONT_SLOT_UNOWNED;
    resources[id] = resource;
    return handle != NULL;
}

bool font_slots_load(const FontSlots *slots, uint32_t *resources, int id, uint32_t resource,
                     FontSlotLoad load)
{
    // checked before the load, since a font loaded for a slot that does not exist could never be freed
    if (!slot_in_range(slots, id))
    {
        return false;
    }

    return put_loaded(slots, resources, id, resource, load(resource));
}

/**
 * @brief Lets go of the font in a slot before the slot takes another, freeing it if nothing else
 * holds it.
 *
 * Only slots the app owns count as holding a font for this. A copy put in as a system font would
 * otherwise keep it alive with nobody left to free it, so ownership moves to the first slot that
 * held it as a system font instead. That slot then frees it like any font the app owns. Registering
 * over that slot afterwards leaves the font it took over loaded, as registering over any owned slot
 * does, so nothing frees it until the face does.
 *
 * @param slots The registry's tables.
 * @param id The slot letting go.
 * @param unload The call that frees a font.
 */
static void let_go(const FontSlots *slots, int id, FontSlotUnload unload)
{
    void *old = slots->handles[id];
    if (!old || slots->states[id] == FONT_SLOT_UNOWNED)
    {
        return;
    }

    int heir = -1;
    for (int i = 0; i < slots->count; i++)
    {
        if (i == id || slots->handles[i] != old)
        {
            continue;
        }

        if (slots->states[i] != FONT_SLOT_UNOWNED)
        {
            // another owner holds it and frees it later
            return;
        }

        if (heir < 0)
        {
            heir = i;
        }
    }

    if (heir >= 0)
    {
        slots->states[heir] = FONT_SLOT_OWNED;
        return;
    }

    unload(old);
}

bool font_slots_swap(const FontSlots *slots, uint32_t *resources, int id, uint32_t resource,
                     FontSlotLoad load, FontSlotUnload unload)
{
    if (!slot_in_range(slots, id))
    {
        return false;
    }

    // only a slot whose last write was a load records a resource, so a font put in by any other
    // write, or a freed one whose address came back, never counts as already loaded
    if (slots->handles[id] && slots->states[id] == FONT_SLOT_LOADED && resources[id] == resource)
    {
        return true;
    }

    // the new font loads before the old one is freed, so both sit in the heap for the length of the
    // swap, one small struct each. the firmware keeps the glyph offsets of the last font it drew and
    // knows that font only by its address, so a new font landing in the old one's freed memory would
    // draw with the old offsets, with letters missing and noise in their place
    // a second swap in the same save can still land in this one's freed memory before anything draws
    // no face swaps twice in one save. if one does, measuring a character in a system font after the
    // free moves the firmware off that address
    void *handle = load(resource);

    // only both loads failing onto the firmware's same fallback font gives back the old handle,
    // and the slot keeps holding that one
    if (handle != slots->handles[id])
    {
        let_go(slots, id, unload);
    }

    return put_loaded(slots, resources, id, resource, handle);
}

void font_slots_unload_all(const FontSlots *slots, FontSlotUnload unload)
{
    for (int i = 0; i < slots->count; i++)
    {
        void *handle = slots->handles[i];
        if (handle && slots->states[i] != FONT_SLOT_UNOWNED)
        {
            unload(handle);

            // one handle can sit in several slots, so clear every copy of it before moving on
            // or the next slot holding it would unload it a second time
            for (int j = i; j < slots->count; j++)
            {
                if (slots->handles[j] == handle)
                {
                    slots->handles[j] = NULL;
                    slots->states[j] = FONT_SLOT_UNOWNED;
                }
            }
        }

        slots->handles[i] = NULL;
        slots->states[i] = FONT_SLOT_UNOWNED;
    }
}
