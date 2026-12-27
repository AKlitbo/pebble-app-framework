/**
 * @file preview.h
 * @brief Decides what a settings message does to the saved settings while the wearer edits on a page
 * that shows each change on the watch as it is made.
 *
 * The page sends a preview with each edit, the same settings a save carries plus SETTINGS_PREVIEW set
 * to 1. The watch shows it and saves nothing. A save from the page commits it. SETTINGS_PREVIEW set to
 * 0 ends the preview with nothing saved, and the watch puts its saved settings back. A dict holding
 * only SETTINGS_PREVIEW set to 1 keeps a preview alive while the wearer sits on an edit. A page the
 * phone dropped sends no end, so a preview with nothing heard for SETTINGS_PREVIEW_TIMEOUT_S seconds
 * ends by itself.
 *
 * This header only decides. It takes the kind of message and the clock and answers with what to do,
 * so the AppMessage layer reads the clock and does the work.
 *
 * @ingroup lib_core
 */
#pragma once
#include <stdbool.h>
#include <stdint.h>
#include <time.h>

/**
 * @addtogroup lib_core
 * @{
 */

/// Seconds with no preview, keep-alive, commit, or end before a preview puts the saved settings back
#define SETTINGS_PREVIEW_TIMEOUT_S 90

/**
 * @brief What kind of settings message arrived, by the two keys that tell them apart.
 */
typedef enum
{
    SETTINGS_MESSAGE_PLAIN,    ///< Neither key, such as the phone's time zone push
    SETTINGS_MESSAGE_COMMIT,   ///< SETTINGS_FRESH without SETTINGS_PREVIEW, a save or restore from the page
    SETTINGS_MESSAGE_PREVIEW,  ///< SETTINGS_PREVIEW set to anything but 0, a preview or a keep-alive
    SETTINGS_MESSAGE_END       ///< SETTINGS_PREVIEW set to 0, the page closed with nothing saved
} SettingsMessageKind;

/**
 * @brief What to do with a settings message, or with the settings when a preview times out.
 */
typedef enum
{
    SETTINGS_PREVIEW_SAVE_IF_MOVED,  ///< Apply it, and save when a field moved, as every message does with no preview on
    SETTINGS_PREVIEW_SAVE,           ///< Apply it and save even when nothing moved, which a commit does
    SETTINGS_PREVIEW_APPLY,          ///< Apply it and redraw, with no save, no long text, and no weather fetch
    SETTINGS_PREVIEW_HOLD,           ///< Apply it without a save. A commit saves it, and an end or a timeout drops it
    SETTINGS_PREVIEW_REVERT,         ///< Put the saved settings back and redraw
    SETTINGS_PREVIEW_NOTHING         ///< Leave the settings as they are
} SettingsPreviewAction;

/**
 * @brief Whether a preview is on, and when the page was last heard from.
 *
 * A zeroed one has no preview on, so a static one needs no setup.
 */
typedef struct
{
    bool   previewing;  ///< True from a preview until its commit, its end, or its timeout
    time_t last;        ///< When the last preview or keep-alive arrived, in seconds
} SettingsPreview;

/**
 * @brief Works out a message's kind from the keys it carries.
 *
 * A preview carries SETTINGS_FRESH as every save does, so SETTINGS_PREVIEW is checked first. A
 * preview read as a commit would save every edit the wearer tried on.
 *
 * @param preview_sent Whether the message carries SETTINGS_PREVIEW.
 * @param preview_value The value SETTINGS_PREVIEW holds, read only when it was sent.
 * @param fresh_sent Whether the message carries SETTINGS_FRESH.
 * @return The message's kind.
 */
static inline SettingsMessageKind settings_preview_kind(bool preview_sent, int32_t preview_value, bool fresh_sent)
{
    if (preview_sent)
    {
        return preview_value == 0 ? SETTINGS_MESSAGE_END : SETTINGS_MESSAGE_PREVIEW;
    }

    return fresh_sent ? SETTINGS_MESSAGE_COMMIT : SETTINGS_MESSAGE_PLAIN;
}

/**
 * @brief Takes a settings message into the preview state and says what to do with it.
 *
 * A preview or a keep-alive turns the preview on and moves its timeout out. A commit and an end both
 * turn it off. A message that is neither still lands while a preview is on, but saves nothing, since a
 * save then would write the wearer's untried edits to flash. The commit after it saves it with the rest.
 * An end or a timeout reads the saved settings back over it, so the phone sends what it carried again. An end with no preview on does nothing,
 * since the settings in memory are already the saved ones.
 *
 * @param[in,out] preview The preview state.
 * @param kind The message's kind, from settings_preview_kind.
 * @param now The current time, in seconds.
 * @return What to do with the message.
 */
static inline SettingsPreviewAction settings_preview_take(SettingsPreview *preview, SettingsMessageKind kind, time_t now)
{
    switch (kind)
    {
        case SETTINGS_MESSAGE_PREVIEW:
            preview->previewing = true;
            preview->last = now;
            return SETTINGS_PREVIEW_APPLY;

        case SETTINGS_MESSAGE_COMMIT:
            // after a preview every field already holds what the commit carries, so nothing moves and
            // a save that waited for a moved field would never come
            preview->previewing = false;
            return SETTINGS_PREVIEW_SAVE;

        case SETTINGS_MESSAGE_END:
            if (!preview->previewing)
            {
                return SETTINGS_PREVIEW_NOTHING;
            }
            preview->previewing = false;
            return SETTINGS_PREVIEW_REVERT;

        case SETTINGS_MESSAGE_PLAIN:
            break;
    }

    return preview->previewing ? SETTINGS_PREVIEW_HOLD : SETTINGS_PREVIEW_SAVE_IF_MOVED;
}

/**
 * @brief Whether a preview has gone SETTINGS_PREVIEW_TIMEOUT_S seconds with nothing from the page.
 *
 * @param preview The preview state.
 * @param now The current time, in seconds.
 * @return True when a preview is on and has run out.
 */
static inline bool settings_preview_expired(const SettingsPreview *preview, time_t now)
{
    // a clock set back puts now before the last preview, and that counts as run out. waiting for the
    // clock to catch up could keep the untried edits on the watch for hours, while ending early only
    // costs a redraw back to the saved settings until the next edit sends a preview again
    return preview->previewing && (now < preview->last || now - preview->last >= SETTINGS_PREVIEW_TIMEOUT_S);
}

/**
 * @brief Ends a preview that has run out, for the timer that goes off when the page goes quiet.
 *
 * @param[in,out] preview The preview state.
 * @param now The current time, in seconds.
 * @return SETTINGS_PREVIEW_REVERT when the preview ran out and is now off, or SETTINGS_PREVIEW_NOTHING.
 */
static inline SettingsPreviewAction settings_preview_timeout(SettingsPreview *preview, time_t now)
{
    if (!settings_preview_expired(preview, now))
    {
        return SETTINGS_PREVIEW_NOTHING;
    }

    preview->previewing = false;
    return SETTINGS_PREVIEW_REVERT;
}

/**
 * @brief Whether a store keeps a reading it holds off flash for now, since a preview is on.
 *
 * A preview that switches the temperature unit converts the weather in hand, and a reading can land
 * in the preview's unit while it is on, since the phone fetches in the unit it was last sent. Flash
 * still holds the unit from before the preview until the commit. A reading written then would sit
 * under the wrong letter after the watch app exits mid preview, and the commit sent at the next launch
 * would convert it a second time. So the store holds its write from the first preview to the commit,
 * the end, or the timeout, and flash keeps the reading from before the preview, which matches the
 * settings beside it. That costs a reading fetched during the preview, which a crash before the end
 * loses, and the phone fetches again after the commit anyway. Skipping the conversion during a preview
 * instead would show a Celsius number beside an F, and still convert a reading that landed in the new
 * unit. Putting the preview back when the app exits misses a crash or a reset, which skip the exit.
 *
 * @param preview The preview state.
 * @return True while a preview is on.
 */
static inline bool settings_preview_holds_readings(const SettingsPreview *preview)
{
    return preview->previewing;
}

/** @} */
