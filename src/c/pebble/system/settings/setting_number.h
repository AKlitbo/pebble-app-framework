/**
 * @file setting_number.h
 * @brief What a toggle or a choice stores for the number the phone sent.
 *
 * The phone's number can be anything, such as a choice a newer settings page offers and this build
 * does not. The rules for one the field cannot take live here, off the SDK, so the host specs can
 * check them.
 *
 * @ingroup lib_settings
 */
#pragma once
#include "system/settings/settings.h"

/**
 * @addtogroup lib_settings
 * @{
 */

/// What the reader hands over when the phone's value was not a number at all, such as an empty select or a word
#define SETTING_NUMBER_NONE (-1)

/**
 * @brief The byte a SETTING_BOOL or a SETTING_ENUM_U8 field stores for a number off the phone.
 *
 * Text that is not a number keeps what the field held rather than taking the first choice. A choice
 * out of range, negative ones included, goes back to the field's default. Digits too big for an
 * int32_t read as INT32_MAX and land there too. A toggle is on for 1 alone and keeps what it held for
 * anything negative.
 *
 * @param field The field the number is for.
 * @param number The number the phone sent, or SETTING_NUMBER_NONE.
 * @param held The byte the field holds now.
 * @return The byte to store, which is @p held when the number is not one the field can take.
 */
static inline uint8_t setting_number_byte(const SettingField *field, int32_t number, uint8_t held)
{
    if (field->type == SETTING_BOOL)
    {
        return number < 0 ? held : number == 1;
    }

    if (number == SETTING_NUMBER_NONE)
    {
        return held;
    }

    bool offered = number >= 0 && number < field->enum_count;
    return (uint8_t)(offered ? (uint32_t)number : field->default_num);
}

/** @} */
