/**
 * @file wind.h
 * @brief Pure wind-speed conversions and unit labels, no SDK behind them.
 *
 * @ingroup lib_core
 */
#pragma once
#include <stdbool.h>
#include <stddef.h>

/**
 * @addtogroup lib_core
 * @{
 */

/**
 * @brief Which unit a wind speed reads out in.
 *
 * The values are the choices the settings page's wind unit row saves, so a saved
 * byte maps straight across. KMH is zero, so no unsigned range check ever compares
 * below zero. KNOWN_WIND_UNIT takes its count from WIND_UNIT_COUNT.
 */
typedef enum
{
    WIND_UNIT_KMH = 0,  ///< kilometres per hour
    WIND_UNIT_MPH = 1,  ///< miles per hour
    WIND_UNIT_KTS = 2,  ///< knots
    WIND_UNIT_MS  = 3,  ///< metres per second
    WIND_UNIT_COUNT     ///< how many units there are, not a unit itself
} WindUnit;

/**
 * @brief Convert a km/h wind speed into the chosen unit.
 *
 * Integer maths, rounded to the nearest whole number. The phone sends a plugin's wind as whole km/h,
 * so rounding brings a speed such as 10 mph back to 10 rather than 9. An unknown unit falls back to
 * km/h.
 *
 * @param kmh The wind speed in km/h.
 * @param unit The unit to convert into.
 * @return The wind speed in the chosen unit.
 */
int wind_from_kmh(int kmh, WindUnit unit);

/**
 * @brief The short label for a wind unit.
 *
 * @param unit The unit to label.
 * @return "KM/H" / "MPH" / "KTS" / "M/S", km/h for an unknown unit.
 */
const char *wind_unit_label(WindUnit unit);

/**
 * @brief Write a km/h wind speed in the chosen unit, such as "12 km/h", or "--" when negative.
 *
 * A negative speed is how the weather store says it has no reading. An unknown unit falls back to
 * km/h.
 *
 * @param out Output buffer.
 * @param n Buffer size.
 * @param kmh The wind speed in km/h, or negative for no reading.
 * @param unit The unit to write it in.
 * @param tight Leave out the space and the slash, so 12 km/h fits five characters as 12kmh.
 */
void wind_format(char *out, size_t n, int kmh, WindUnit unit, bool tight);

/** @} */
