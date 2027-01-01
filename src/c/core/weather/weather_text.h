/**
 * @file weather_text.h
 * @brief A temperature, and the day's high and low, written as the readouts show them.
 *
 * The weather store keeps each temperature in the wearer's unit, with WEATHER_NO_TEMP for one it
 * has not got. Turning that into text needs no watch, so the no reading case and the unit letter
 * are pinned by specs on the host. Reading the store and picking the letter are the caller's job.
 *
 * @ingroup lib_core
 */
#pragma once
#include <stddef.h>

/**
 * @addtogroup lib_core
 * @{
 */

/**
 * @brief Write a temperature with its unit letter, such as "23C", or "--" for no reading.
 *
 * @param out Output buffer.
 * @param n Buffer size.
 * @param temp The temperature, or WEATHER_NO_TEMP for no reading.
 * @param unit The letter to put after it, such as 'C' or 'F', or '\0' for the number alone.
 */
void weather_temp_text(char *out, size_t n, int temp, char unit);

/**
 * @brief Write the day's high and low as "23/12", or "--" when either is missing.
 *
 * There is no unit letter, so a pair below zero such as "-3/-11" still fits a narrow slot.
 *
 * @param out Output buffer.
 * @param n Buffer size.
 * @param high The day's high, or WEATHER_NO_TEMP for no reading.
 * @param low The day's low, or WEATHER_NO_TEMP for no reading.
 */
void weather_high_low_text(char *out, size_t n, int high, int low);

/** @} */
