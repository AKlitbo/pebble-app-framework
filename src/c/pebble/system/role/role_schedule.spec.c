/**
 * @file role_schedule.spec.c
 * @brief Host tests for RoleSchedule and the settings fields ROLE_SCHEDULE_FIELDS writes for it.
 *
 * A RoleSchedule sits as three bytes in a face's saved settings, so what is worth pinning is where each
 * byte lands and which values the loader takes. A byte one place out reads a saved start time as the
 * mode, and the watch would switch at the wrong hour or never.
 * role_switch.c itself reads the SDK and stays on the device.
 */
#include "unity.h"

#include "system/role/role_switch.h"

void setUp(void) {}
void tearDown(void) {}

// the SDK fills these in on the watch. any address does here
const uint32_t MESSAGE_KEY_NIGHT_MODE = 10;
const uint32_t MESSAGE_KEY_NIGHT_START = 11;
const uint32_t MESSAGE_KEY_NIGHT_END = 12;

/** @brief A face's settings with the schedule straight after the version byte and a code behind it. */
typedef struct
{
    uint8_t      version;
    RoleSchedule schedule;
    char         night_setup[24];
} FaceRoles;

static const SettingField s_fields[] = {
    ROLE_SCHEDULE_FIELDS(FaceRoles, schedule, NIGHT_MODE, NIGHT_START, NIGHT_END, NIGHT_SCHED_SOLAR, 36, 12),
};

/** @brief The macro writes three rows, or a field table sized by hand would read past its end. */
void test_fields_are_three_rows(void)
{
    size_t result = sizeof(s_fields) / sizeof(s_fields[0]);

    TEST_ASSERT_EQUAL_size_t(3, result);
}

/** @brief The mode, the start, and the end sit on bytes 1, 2, and 3, the order a saved blob already holds. */
void test_fields_sit_on_the_three_bytes_after_the_version(void)
{
    uint16_t mode = s_fields[0].offset;
    uint16_t start = s_fields[1].offset;
    uint16_t end = s_fields[2].offset;

    TEST_ASSERT_EQUAL_UINT16(1, mode);
    TEST_ASSERT_EQUAL_UINT16(2, start);
    TEST_ASSERT_EQUAL_UINT16(3, end);
}

/** @brief The code behind the schedule stays on byte 4, so a blob keeps its size and its layout. */
void test_the_field_after_the_schedule_stays_put(void)
{
    size_t result = offsetof(FaceRoles, night_setup);

    TEST_ASSERT_EQUAL_size_t(4, result);
}

/** @brief Each row rides its own message key, or a saved start would land in the mode. */
void test_fields_ride_their_own_keys(void)
{
    const uint32_t *mode = s_fields[0].message_key;
    const uint32_t *start = s_fields[1].message_key;
    const uint32_t *end = s_fields[2].message_key;

    TEST_ASSERT_EQUAL_PTR(&MESSAGE_KEY_NIGHT_MODE, mode);
    TEST_ASSERT_EQUAL_PTR(&MESSAGE_KEY_NIGHT_START, start);
    TEST_ASSERT_EQUAL_PTR(&MESSAGE_KEY_NIGHT_END, end);
}

/**
 * @brief The loader takes only the three modes and the 48 half hours, and puts anything else back on the
 * default, so a damaged save still reads as a real schedule.
 */
void test_fields_take_only_the_modes_and_the_half_hours(void)
{
    uint8_t mode = s_fields[0].enum_count;
    uint8_t start = s_fields[1].enum_count;
    uint8_t end = s_fields[2].enum_count;

    TEST_ASSERT_EQUAL_UINT8(3, mode);
    TEST_ASSERT_EQUAL_UINT8(48, start);
    TEST_ASSERT_EQUAL_UINT8(48, end);
}

/** @brief A fresh install takes the face's own defaults, here sunset and sunrise with 18:00 to 06:00 behind them. */
void test_fields_take_the_face_defaults(void)
{
    uint32_t mode = s_fields[0].default_num;
    uint32_t start = s_fields[1].default_num;
    uint32_t end = s_fields[2].default_num;

    TEST_ASSERT_EQUAL_UINT32(1, mode);
    TEST_ASSERT_EQUAL_UINT32(36, start);
    TEST_ASSERT_EQUAL_UINT32(12, end);
}

/** @brief The rows are face-only choices, so they take no shared id and no typed read finds them. */
void test_fields_are_face_only_choices(void)
{
    for (int index = 0; index < 3; index++)
    {
        TEST_ASSERT_EQUAL_INT(SETTING_COUNT, s_fields[index].id);
        TEST_ASSERT_EQUAL_INT(SETTING_ENUM_U8, s_fields[index].type);
    }
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_fields_are_three_rows);
    RUN_TEST(test_fields_sit_on_the_three_bytes_after_the_version);
    RUN_TEST(test_the_field_after_the_schedule_stays_put);
    RUN_TEST(test_fields_ride_their_own_keys);
    RUN_TEST(test_fields_take_only_the_modes_and_the_half_hours);
    RUN_TEST(test_fields_take_the_face_defaults);
    RUN_TEST(test_fields_are_face_only_choices);
    return UNITY_END();
}
