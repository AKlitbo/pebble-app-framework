/**
 * @file frame_show.c
 * @brief Decides what a face with served frames shows. See frame_show.h.
 */
#include "ui/frame_show.h"

FrameShowStep frame_show_decide(FrameHold *hold, uint16_t wanted, bool available, bool showing, bool phone_there)
{
    if (available)
    {
        bool had = hold->active;
        *hold = (FrameHold){0};
        return (FrameShowStep){.show = FRAME_SHOW_WANTED, .stop = had};
    }

    // with nothing on show there is nothing to keep, and with the phone away the frame cannot come
    if (!showing || !phone_there)
    {
        return (FrameShowStep){.show = FRAME_SHOW_FALLBACK};
    }

    if (!hold->active || hold->id != wanted)
    {
        *hold = (FrameHold){.active = true, .id = wanted};
        return (FrameShowStep){.show = FRAME_SHOW_KEEP, .start = true};
    }

    return (FrameShowStep){.show = hold->over ? FRAME_SHOW_FALLBACK : FRAME_SHOW_KEEP};
}

void frame_show_hold_over(FrameHold *hold)
{
    if (hold->active)
    {
        hold->over = true;
    }
}
