/**
 * @file role_schedule.spec.c
 * @brief Host tests for where ROLE_SCHEDULE_FIELDS puts a RoleSchedule in a face's saved settings.
 *
 * A RoleSchedule sits as three bytes in a face's saved settings, so what is worth pinning is the byte
 * each field reads and the key each one rides. A byte one place out reads a saved start time as the
 * mode, and the watch would switch at the wrong hour or never. role_switch.c itself reads the SDK and
 * stays on the device.
 */
#define SETTINGS_COUNT_NIGHT_MODE 3
#define SETTINGS_DEFAULT_NIGHT_MODE 1
#define SETTINGS_COUNT_NIGHT_START 48
#define SETTINGS_DEFAULT_NIGHT_START 36
#define SETTINGS_COUNT_NIGHT_END 48
#define SETTINGS_DEFAULT_NIGHT_END 12

#include "unity.h"

#include "system/role/role_switch.h"

// the SDK fills these in on the watch. any address does here
uint32_t MESSAGE_KEY_NIGHT_MODE = 10;
uint32_t MESSAGE_KEY_NIGHT_START = 11;
uint32_t MESSAGE_KEY_NIGHT_END = 12;

/** @brief A face's settings with the schedule straight after the version byte and a code behind it. */
typedef struct
{
    uint8_t      version;
    RoleSchedule schedule;
    char         night_setup[24];
} FaceRoles;

static const SettingField s_fields[] = {
    ROLE_SCHEDULE_FIELDS(FaceRoles, schedule, NIGHT_MODE, NIGHT_START, NIGHT_END),
};

void setUp(void) {}
void tearDown(void) {}

/**
 * @brief The mode, the start, and the end read bytes 1, 2, and 3, the order a saved blob holds them in,
 * and the field behind the schedule stays on byte 4. Any of them moving scrambles a saved schedule.
 */
void test_fields_sit_on_the_three_bytes_after_the_version(void)
{
    uint16_t mode = s_fields[0].offset;
    uint16_t start = s_fields[1].offset;
    uint16_t end = s_fields[2].offset;
    size_t after = offsetof(FaceRoles, night_setup);

    TEST_ASSERT_EQUAL_UINT16(1, mode);
    TEST_ASSERT_EQUAL_UINT16(2, start);
    TEST_ASSERT_EQUAL_UINT16(3, end);
    TEST_ASSERT_EQUAL_size_t(4, after);
}

/** @brief Each field rides its own message key, or a start saved on the page would land in the mode. */
void test_fields_ride_their_own_keys(void)
{
    const uint32_t *mode = s_fields[0].message_key;
    const uint32_t *start = s_fields[1].message_key;
    const uint32_t *end = s_fields[2].message_key;

    TEST_ASSERT_EQUAL_PTR(&MESSAGE_KEY_NIGHT_MODE, mode);
    TEST_ASSERT_EQUAL_PTR(&MESSAGE_KEY_NIGHT_START, start);
    TEST_ASSERT_EQUAL_PTR(&MESSAGE_KEY_NIGHT_END, end);
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_fields_sit_on_the_three_bytes_after_the_version);
    RUN_TEST(test_fields_ride_their_own_keys);
    return UNITY_END();
}
