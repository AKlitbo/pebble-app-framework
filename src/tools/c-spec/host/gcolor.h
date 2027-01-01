/**
 * @file gcolor.h
 * @brief The SDK's GColor and its 64 opaque colours by name, for face C built on the computer, such as a
 * printer that reads back what the watch code draws.
 *
 * A colour is one byte, two bits each of alpha, red, green, and blue, the way the SDK keeps it. The values are
 * the SDK's own, the same as the frame plugin's pebble-colors.css, and a framework spec holds the two together.
 * This is a stand-in for the colour part of pebble.h only, so a face's own stand-in includes it and adds the
 * rest it needs.
 */
#pragma once
#include <stdbool.h>
#include <stdint.h>

/** One colour, as the SDK keeps it. */
typedef union
{
    uint8_t argb;
} GColor8;
typedef GColor8 GColor;

/** Whether two colours are the same, as the SDK's own. */
static inline bool gcolor_equal(GColor8 one, GColor8 other)
{
    return one.argb == other.argb;
}

#define GColorBlack                 ((GColor8){.argb = 0xc0})
#define GColorOxfordBlue            ((GColor8){.argb = 0xc1})
#define GColorDukeBlue              ((GColor8){.argb = 0xc2})
#define GColorBlue                  ((GColor8){.argb = 0xc3})
#define GColorDarkGreen             ((GColor8){.argb = 0xc4})
#define GColorMidnightGreen         ((GColor8){.argb = 0xc5})
#define GColorCobaltBlue            ((GColor8){.argb = 0xc6})
#define GColorBlueMoon              ((GColor8){.argb = 0xc7})
#define GColorIslamicGreen          ((GColor8){.argb = 0xc8})
#define GColorJaegerGreen           ((GColor8){.argb = 0xc9})
#define GColorTiffanyBlue           ((GColor8){.argb = 0xca})
#define GColorVividCerulean         ((GColor8){.argb = 0xcb})
#define GColorGreen                 ((GColor8){.argb = 0xcc})
#define GColorMalachite             ((GColor8){.argb = 0xcd})
#define GColorMediumSpringGreen     ((GColor8){.argb = 0xce})
#define GColorCyan                  ((GColor8){.argb = 0xcf})
#define GColorBulgarianRose         ((GColor8){.argb = 0xd0})
#define GColorImperialPurple        ((GColor8){.argb = 0xd1})
#define GColorIndigo                ((GColor8){.argb = 0xd2})
#define GColorElectricUltramarine   ((GColor8){.argb = 0xd3})
#define GColorArmyGreen             ((GColor8){.argb = 0xd4})
#define GColorDarkGray              ((GColor8){.argb = 0xd5})
#define GColorLiberty               ((GColor8){.argb = 0xd6})
#define GColorVeryLightBlue         ((GColor8){.argb = 0xd7})
#define GColorKellyGreen            ((GColor8){.argb = 0xd8})
#define GColorMayGreen              ((GColor8){.argb = 0xd9})
#define GColorCadetBlue             ((GColor8){.argb = 0xda})
#define GColorPictonBlue            ((GColor8){.argb = 0xdb})
#define GColorBrightGreen           ((GColor8){.argb = 0xdc})
#define GColorScreaminGreen         ((GColor8){.argb = 0xdd})
#define GColorMediumAquamarine      ((GColor8){.argb = 0xde})
#define GColorElectricBlue          ((GColor8){.argb = 0xdf})
#define GColorDarkCandyAppleRed     ((GColor8){.argb = 0xe0})
#define GColorJazzberryJam          ((GColor8){.argb = 0xe1})
#define GColorPurple                ((GColor8){.argb = 0xe2})
#define GColorVividViolet           ((GColor8){.argb = 0xe3})
#define GColorWindsorTan            ((GColor8){.argb = 0xe4})
#define GColorRoseVale              ((GColor8){.argb = 0xe5})
#define GColorPurpureus             ((GColor8){.argb = 0xe6})
#define GColorLavenderIndigo        ((GColor8){.argb = 0xe7})
#define GColorLimerick              ((GColor8){.argb = 0xe8})
#define GColorBrass                 ((GColor8){.argb = 0xe9})
#define GColorLightGray             ((GColor8){.argb = 0xea})
#define GColorBabyBlueEyes          ((GColor8){.argb = 0xeb})
#define GColorSpringBud             ((GColor8){.argb = 0xec})
#define GColorInchworm              ((GColor8){.argb = 0xed})
#define GColorMintGreen             ((GColor8){.argb = 0xee})
#define GColorCeleste               ((GColor8){.argb = 0xef})
#define GColorRed                   ((GColor8){.argb = 0xf0})
#define GColorFolly                 ((GColor8){.argb = 0xf1})
#define GColorFashionMagenta        ((GColor8){.argb = 0xf2})
#define GColorMagenta               ((GColor8){.argb = 0xf3})
#define GColorOrange                ((GColor8){.argb = 0xf4})
#define GColorSunsetOrange          ((GColor8){.argb = 0xf5})
#define GColorBrilliantRose         ((GColor8){.argb = 0xf6})
#define GColorShockingPink          ((GColor8){.argb = 0xf7})
#define GColorChromeYellow          ((GColor8){.argb = 0xf8})
#define GColorRajah                 ((GColor8){.argb = 0xf9})
#define GColorMelon                 ((GColor8){.argb = 0xfa})
#define GColorRichBrilliantLavender ((GColor8){.argb = 0xfb})
#define GColorYellow                ((GColor8){.argb = 0xfc})
#define GColorIcterine              ((GColor8){.argb = 0xfd})
#define GColorPastelYellow          ((GColor8){.argb = 0xfe})
#define GColorWhite                 ((GColor8){.argb = 0xff})
#define GColorClear                 ((GColor8){.argb = 0x00})
