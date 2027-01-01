/**
 * @file location_store.c
 * @brief The active location store: holds the phone's coordinates and owns the appmessage
 * coords channel.
 *
 * @ingroup lib_stores
 */
#include "io/stores/location_store.h"
#include "io/stores/store_persist.h"

#include <stdio.h>
#include <string.h>

#include "io/appmessage/appmessage_stores.h"
#include "wire/coords.h"
#include "text/cstring_fit.h"

/**
 * @var s_persist_key
 * @brief Where the last good fix is kept, handed in by the face.
 *
 * A relaunch, such as coming back from the timeline, shows the coords straight away rather than
 * blanking to "--". The face picks the slot, so it is the one place that knows which keys it has
 * already spent.
 */
static uint32_t s_persist_key;

/**
 * @var s_state
 * @brief The last fix, laid out as the blob that gets persisted.
 */
static struct
{
    uint8_t tag;  ///< STORE_TAG_LOCATION, so a restore can tell this blob from another shape
    char lat[20]; ///< Latitude as text, as the phone sent it
    char lon[20]; ///< Longitude as text, as the phone sent it
} s_state;
_Static_assert(sizeof(s_state) <= PERSIST_DATA_MAX_LENGTH, "location state must fit one persist key");

static void (*s_cb)(void); ///< Called whenever the coords change, so the face can redraw
static uint32_t s_saved_sum; ///< Sum of the reading last written, so a reply that changes nothing is not written again
static bool s_live;        ///< True on a live face, so the cache is worth reading and writing

/**
 * @brief Stash the coords so a relaunch can restore them.
 *
 * Only a live face writes, and only a real fix, so a dropped one can't stomp the last good
 * location.
 */
static void persist_save(void)
{
    if (s_live && coords_look_real(s_state.lat, s_state.lon))
    {
        // the coordinates ride along with every weather reply, and a watch that stays put gets
        // the same pair each time. the whole blob is the reading, since it has no sync time
        store_save_changed(s_persist_key, &s_state, sizeof(s_state), sizeof(s_state), STORE_TAG_LOCATION,
                           &s_saved_sum);
    }
}

/**
 * @brief Copy a pair of coordinates into two fields the size of the state's, reading a missing
 * one as empty.
 *
 * @param out_lat Where the latitude goes, sizeof(s_state.lat) long.
 * @param out_lon Where the longitude goes, sizeof(s_state.lon) long.
 * @param lat Latitude string, or NULL.
 * @param lon Longitude string, or NULL.
 */
static void copy_pair(char *out_lat, char *out_lon, const char *lat, const char *lon)
{
    cstring_fit(out_lat, lat ? lat : "", sizeof(s_state.lat));
    cstring_fit(out_lon, lon ? lon : "", sizeof(s_state.lon));
}

/**
 * @brief Save the latest coordinates, and tell whoever is listening when they changed. It is the
 * coords channel handler, since its signature matches.
 *
 * @param lat Latitude string, empty when unavailable.
 * @param lon Longitude string, empty when unavailable.
 */
static void set(const char *lat, const char *lon)
{
    char next_lat[sizeof(s_state.lat)];
    char next_lon[sizeof(s_state.lon)];
    copy_pair(next_lat, next_lon, lat, lon);

    bool moved = strcmp(next_lat, s_state.lat) != 0 || strcmp(next_lon, s_state.lon) != 0;
    copy_pair(s_state.lat, s_state.lon, next_lat, next_lon);

    // saved even when the pair is the one already showing, since that can be a seed that was never
    // saved. the save compares against what is on flash, so a wearer standing still, who gets the
    // same two strings with every weather push, writes nothing
    persist_save();

    if (moved && s_cb)
    {
        s_cb();
    }
}

void location_store_subscribe(void (*cb)(void))
{
    s_cb = cb;
}

void location_store_init(LocationConfig cfg, const LocationSeed *seed)
{
    s_live = cfg.live;  // set before any set() so persist_save knows whether to write
    s_persist_key = cfg.persist_key;
    s_state.lat[0] = '\0';
    s_state.lon[0] = '\0';
    s_saved_sum = 0;  // nothing is known to be on flash until a restore or a save says so

    if (seed)
    {
        // a seed takes the place of the restore and shows until the phone sends a fix. it goes
        // straight into the state rather than through set(), so it is never saved over the last
        // real fix. s_cb is NULL until the face subscribes so no redraw fires yet
        copy_pair(s_state.lat, s_state.lon, seed->lat, seed->lon);
    }
    else if (cfg.live)
    {
        // restore the last good fix so a relaunch shows it right away. s_cb is still NULL so no
        // redraw fires here, but the first paint (window push) re-pulls every readout
        if (store_restore_reading(s_persist_key, &s_state, sizeof(s_state), sizeof(s_state), STORE_TAG_LOCATION,
                                  &s_saved_sum))
        {
            // the blob only has to match in size and tag to come back, so each string gets an end
            // of its own. damaged bytes would otherwise read on past the field when it is printed
            s_state.lat[sizeof(s_state.lat) - 1] = '\0';
            s_state.lon[sizeof(s_state.lon) - 1] = '\0';
        }
    }

    // the store owns its channel, and only a live store takes it, as stores.md and store_poll_start
    // set out
    appmessage_on_coords(cfg.live ? set : NULL);
}

const char *location_store_lat(void) { return s_state.lat; }
const char *location_store_lon(void) { return s_state.lon; }
