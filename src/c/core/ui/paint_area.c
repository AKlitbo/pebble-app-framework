/**
 * @file paint_area.c
 * @brief Which slots a change reaches. See paint_area.h.
 *
 * @ingroup lib_core
 */
#include "ui/paint_area.h"

/** @brief The part two areas share, empty when they do not touch. */
static PaintArea shared(PaintArea first, PaintArea second)
{
    int left = first.x > second.x ? first.x : second.x;
    int top = first.y > second.y ? first.y : second.y;
    int right = first.x + first.w < second.x + second.w ? first.x + first.w : second.x + second.w;
    int bottom = first.y + first.h < second.y + second.h ? first.y + first.h : second.y + second.h;

    if (right <= left || bottom <= top)
    {
        return (PaintArea){0};
    }
    return (PaintArea){.x = (int16_t)left, .y = (int16_t)top, .w = (int16_t)(right - left), .h = (int16_t)(bottom - top)};
}

/** @brief Whether an area touches anything that is going to be wiped. */
static bool touches(PaintArea area, const PaintArea *wipe, uint8_t count)
{
    for (uint8_t i = 0; i < count; i++)
    {
        // an empty area shares nothing, so a slot that is not wiped never counts
        if (!paint_area_empty(shared(area, wipe[i])))
        {
            return true;
        }
    }
    return false;
}

bool paint_area_empty(PaintArea area)
{
    return area.w <= 0 || area.h <= 0;
}

PaintArea paint_area_around(PaintArea first, PaintArea second)
{
    if (paint_area_empty(first))
    {
        return second;
    }
    if (paint_area_empty(second))
    {
        return first;
    }

    int left = first.x < second.x ? first.x : second.x;
    int top = first.y < second.y ? first.y : second.y;
    int right = first.x + first.w > second.x + second.w ? first.x + first.w : second.x + second.w;
    int bottom = first.y + first.h > second.y + second.h ? first.y + first.h : second.y + second.h;
    return (PaintArea){.x = (int16_t)left, .y = (int16_t)top, .w = (int16_t)(right - left), .h = (int16_t)(bottom - top)};
}

PaintArea paint_area_spread(const PaintArea *frames, const PaintArea *changed, PaintArea *wipe, uint8_t count)
{
    PaintArea box = {0};
    for (uint8_t i = 0; i < count; i++)
    {
        wipe[i] = changed[i];
        box = paint_area_around(box, changed[i]);
    }

    // a slot that is drawn again is wiped first, which can reach one more slot, so this goes round
    // until a pass adds nothing. each pass but the last adds at least one slot, so it always ends
    bool added = true;
    while (added)
    {
        added = false;
        for (uint8_t i = 0; i < count; i++)
        {
            // only the part inside the box is drawn, so only that part is wiped. a backdrop the size
            // of the screen would otherwise pull in every slot there is
            PaintArea inside = shared(frames[i], box);
            if (paint_area_empty(wipe[i]) && touches(inside, wipe, count))
            {
                wipe[i] = inside;
                added = true;
            }
        }
    }
    return box;
}
