/**
 * @file frame_show.h
 * @brief Decides what a face with served frames shows when the frame it wants is not on the watch.
 *
 * While the phone is there to send the frame, the face already on show stays up for a few seconds, so
 * a new pick replaces it in one step rather than flashing the fallback first. A frame usually lands
 * within a second or two. With the phone away, with nothing on show yet, or once the hold for that
 * frame runs out, the face shows its fallback until the frame comes.
 *
 * This keeps the hold and gives the answer. The caller owns the timer that runs the hold out, and the
 * face owns what its fallback is.
 *
 * @ingroup lib_core
 */
#pragma once
#include <stdbool.h>
#include <stdint.h>

/**
 * @addtogroup lib_core
 * @{
 */

/** What the face shows. */
typedef enum
{
    FRAME_SHOW_WANTED,   ///< the frame it wants, which the watch has
    FRAME_SHOW_KEEP,     ///< what is already on show, while the wanted frame is on its way
    FRAME_SHOW_FALLBACK, ///< the face's fallback, until the wanted frame comes
} FrameShow;

/** The hold on the face already on show, for one wanted frame. Zero is no hold. */
typedef struct
{
    bool active;  ///< whether a hold has started for id
    bool over;    ///< whether its time ran out without the frame
    uint16_t id;  ///< the frame it waits for
} FrameHold;

/** The answer, and what it does to the hold's timer. */
typedef struct
{
    FrameShow show;  ///< what to show
    bool start;      ///< a new hold started, so its timer starts over
    bool stop;       ///< no hold is needed now, so a running timer can go
} FrameShowStep;

/**
 * @brief Works out what to show.
 *
 * A wanted frame the watch has ends any hold. A missing one starts a hold for that frame the first
 * time it is asked for, and the hold keeps the current face until frame_show_hold_over marks it run
 * out. Asking for a different frame starts a new hold.
 *
 * @param hold The hold, which this updates.
 * @param wanted The frame the face wants.
 * @param available Whether the watch has it, bundled or saved.
 * @param showing Whether a face is already on show to keep.
 * @param phone_there Whether the phone is connected to send the frame.
 * @return What to show, and what to do with the timer.
 */
FrameShowStep frame_show_decide(FrameHold *hold, uint16_t wanted, bool available, bool showing, bool phone_there);

/**
 * @brief Marks the hold run out, so the next decide for its frame shows the fallback.
 *
 * @param hold The hold.
 */
void frame_show_hold_over(FrameHold *hold);

/** @} */
