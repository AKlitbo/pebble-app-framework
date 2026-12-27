/**
 * @file readings_wire.spec.c
 * @brief Host tests for unpacking plugin readings and their icons, and packing the watch's ask.
 *
 * The phone and the watch each lay out these bytes on their own, so the byte offsets are pinned with
 * literal messages the phone's packer spec builds the same way, and the ask with a literal number the
 * phone's spec reads back. The refusals matter most: a message
 * that stops partway is refused whole, so a half strip never reaches the panels, and a text running
 * past the message is never read past it.
 */
#include "unity.h"

#include <string.h>

#include "wire/readings_wire.h"

void setUp(void) {}
void tearDown(void) {}

// one slot: a number, gauge 74, no epoch, name PHONE, label BATTERY LEVEL, value 74, unit %, no note
static const uint8_t ONE_BATTERY[] = {
    1,
    READINGS_KIND_NUMBER, 74, 0, 0, 0, 0,
    5, 'P', 'H', 'O', 'N', 'E',
    13, 'B', 'A', 'T', 'T', 'E', 'R', 'Y', ' ', 'L', 'E', 'V', 'E', 'L',
    2, '7', '4',
    1, '%',
    0,
};

// two slots: a goal reading 8423 with the note OF 10'000|GOAL, then a text reading DOOR OPEN
static const uint8_t GOAL_THEN_DOOR[] = {
    2,
    READINGS_KIND_NUMBER, 84, 0, 0, 0, 0,
    0,
    5, 'S', 'T', 'E', 'P', 'S',
    4, '8', '4', '2', '3',
    0,
    14, 'O', 'F', ' ', '1', '0', '\'', '0', '0', '0', '|', 'G', 'O', 'A', 'L',
    READINGS_KIND_TEXT, READINGS_NO_GAUGE, 0, 0, 0, 0,
    0,
    4, 'D', 'O', 'O', 'R',
    4, 'O', 'P', 'E', 'N',
    0,
    0,
};

/** @brief Each field lands where the phone put it, so the panel shows the reading it was sent. */
void test_readings_wire_decode_reads_each_field(void)
{
    ReadingSlot slots[READINGS_COMPLICATIONS];
    uint8_t count = 0;

    bool result = readings_wire_decode(ONE_BATTERY, sizeof(ONE_BATTERY), slots, READINGS_COMPLICATIONS, &count, NULL);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_UINT8(1, count);
    TEST_ASSERT_EQUAL_UINT8(READINGS_KIND_NUMBER, slots[0].kind);
    TEST_ASSERT_EQUAL_UINT8(74, slots[0].gauge);
    TEST_ASSERT_EQUAL_STRING("PHONE", slots[0].name);
    TEST_ASSERT_EQUAL_STRING("BATTERY LEVEL", slots[0].label);
    TEST_ASSERT_EQUAL_STRING("74", slots[0].value);
    TEST_ASSERT_EQUAL_STRING("%", slots[0].unit);
}

/** @brief A timestamp's epoch reads back little-endian, or the next event would show the wrong time. */
void test_readings_wire_decode_reads_the_epoch(void)
{
    // 1764000000 is 0x69248100
    static const uint8_t STARTS[] = {1, READINGS_KIND_TIMESTAMP, READINGS_NO_GAUGE, 0x00, 0x81, 0x24, 0x69, 0, 0, 0, 0, 0};
    ReadingSlot slots[READINGS_COMPLICATIONS];
    uint8_t count = 0;

    bool result = readings_wire_decode(STARTS, sizeof(STARTS), slots, READINGS_COMPLICATIONS, &count, NULL);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_INT32(1764000000, slots[0].epoch);
}

/**
 * @brief A strip that claims more slots than it carries is refused whole, and leaves every slot as it was.
 *
 * The slots are written in place, so a decode that wrote as it walked would put the first slot of a
 * broken message over the last good reading. Refusing the lot keeps a half strip off the panels.
 */
void test_readings_wire_decode_leaves_every_slot_on_a_strip_that_stops_mid_run(void)
{
    uint8_t buf[sizeof(ONE_BATTERY)];
    memcpy(buf, ONE_BATTERY, sizeof(buf));
    buf[0] = 2;
    ReadingSlot slots[READINGS_COMPLICATIONS] = {{.kind = READINGS_KIND_TEXT, .value = "OLD"}};
    uint8_t count = 9;

    bool result = readings_wire_decode(buf, sizeof(buf), slots, READINGS_COMPLICATIONS, &count, NULL);

    TEST_ASSERT_FALSE(result);
    TEST_ASSERT_EQUAL_UINT8(9, count);
    TEST_ASSERT_EQUAL_STRING("OLD", slots[0].value);
}

/** @brief A text whose length reaches past the message is refused rather than read out of bounds. */
void test_readings_wire_decode_refuses_a_text_past_the_message(void)
{
    static const uint8_t LONG_NAME[] = {1, READINGS_KIND_TEXT, READINGS_NO_GAUGE, 0, 0, 0, 0, 40, 'A', 'B'};
    ReadingSlot slots[READINGS_COMPLICATIONS];
    uint8_t count = 0;

    bool result = readings_wire_decode(LONG_NAME, sizeof(LONG_NAME), slots, READINGS_COMPLICATIONS, &count, NULL);

    TEST_ASSERT_FALSE(result);
}

/** @brief A kind from a newer phone reads as unreadable, so the panel draws "--" rather than a wrong layout. */
void test_readings_wire_decode_reads_an_unknown_kind_as_unavailable(void)
{
    static const uint8_t ODD_KIND[] = {1, 200, READINGS_NO_GAUGE, 0, 0, 0, 0, 0, 0, 0, 0, 0};
    ReadingSlot slots[READINGS_COMPLICATIONS];
    uint8_t count = 0;

    readings_wire_decode(ODD_KIND, sizeof(ODD_KIND), slots, READINGS_COMPLICATIONS, &count, NULL);

    TEST_ASSERT_EQUAL_UINT8(READINGS_KIND_UNAVAILABLE, slots[0].kind);
}

/** @brief A gauge past 100 reads as full, so a bar is never drawn past its own end. */
void test_readings_wire_decode_holds_a_gauge_to_100(void)
{
    static const uint8_t OVER[] = {1, READINGS_KIND_NUMBER, 140, 0, 0, 0, 0, 0, 0, 0, 0, 0};
    ReadingSlot slots[READINGS_COMPLICATIONS];
    uint8_t count = 0;

    readings_wire_decode(OVER, sizeof(OVER), slots, READINGS_COMPLICATIONS, &count, NULL);

    TEST_ASSERT_EQUAL_UINT8(100, slots[0].gauge);
}

/**
 * @brief A strip longer than the face's slots is cut to them, so the fill never walks off a face's array.
 *
 * A face without Plugin panels keeps five slots, and the phone can send up to sixteen.
 */
void test_readings_wire_decode_cuts_a_strip_to_the_cap_it_is_given(void)
{
    uint8_t buf[1 + 11 * (READINGS_COMPLICATIONS + 1)];
    memset(buf, 0, sizeof(buf));
    buf[0] = READINGS_COMPLICATIONS + 1;
    ReadingSlot slots[READINGS_COMPLICATIONS + 1] = {[READINGS_COMPLICATIONS] = {.value = "PAST"}};
    uint8_t count = 0;

    bool result = readings_wire_decode(buf, sizeof(buf), slots, READINGS_COMPLICATIONS, &count, NULL);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_UINT8(READINGS_COMPLICATIONS, count);
    TEST_ASSERT_EQUAL_STRING("PAST", slots[READINGS_COMPLICATIONS].value);
}

/**
 * @brief A slot's note lands in the caller's notes, and the slot after it still reads whole.
 *
 * The note is the goal caption a Plugin panel draws under its number. A decode that lost its place in
 * it would read the next slot's kind out of the caption's text.
 */
void test_readings_wire_decode_keeps_a_note_and_the_slot_after_it(void)
{
    ReadingSlot slots[READINGS_COMPLICATIONS];
    char notes[READINGS_COMPLICATIONS][READINGS_NOTE_LEN];
    uint8_t count = 0;

    bool result = readings_wire_decode(GOAL_THEN_DOOR, sizeof(GOAL_THEN_DOOR), slots, READINGS_COMPLICATIONS, &count, notes);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_STRING("OF 10'000|GOAL", notes[0]);
    TEST_ASSERT_EQUAL_STRING("", notes[1]);
    TEST_ASSERT_EQUAL_STRING("OPEN", slots[1].value);
}

/**
 * @brief A face that keeps no notes steps past each one, and the slot after it still reads whole.
 *
 * A face without Plugin panels passes no notes, and the phone sends the note's length byte on every
 * face, so a decode that skipped only the note's text would shift every slot after it.
 */
void test_readings_wire_decode_steps_past_a_note_it_keeps_nowhere(void)
{
    ReadingSlot slots[READINGS_COMPLICATIONS];
    uint8_t count = 0;

    bool result = readings_wire_decode(GOAL_THEN_DOOR, sizeof(GOAL_THEN_DOOR), slots, READINGS_COMPLICATIONS, &count, NULL);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_UINT8(READINGS_KIND_TEXT, slots[1].kind);
    TEST_ASSERT_EQUAL_STRING("OPEN", slots[1].value);
}

/** @brief An icon reads with its slot and the flag that says to tint it. */
void test_readings_icon_read_reads_an_icon_to_tint(void)
{
    static const uint8_t ICON[] = {2, 1, 2, 2, 2, 0x00, 0xFF, 0x01, 0x10};
    ReadingIcon icon;

    bool result = readings_icon_read(ICON, sizeof(ICON), &icon);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_UINT8(2, icon.slot);
    TEST_ASSERT_TRUE(icon.tint);
    TEST_ASSERT_FALSE(icon.clear);
    TEST_ASSERT_EQUAL_UINT8(2, icon.bitmap.width);
}

/** @brief A width and height of 0 clears the slot, which is how a pick that changed to one with no icon loses the old one. */
void test_readings_icon_read_reads_a_clear(void)
{
    static const uint8_t NONE[] = {3, 0, 0, 0, 0};
    ReadingIcon icon;

    bool result = readings_icon_read(NONE, sizeof(NONE), &icon);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_UINT8(3, icon.slot);
    TEST_ASSERT_TRUE(icon.clear);
}

/** @brief An icon for a slot past the strip is refused, so it never lands outside the store's slots. */
void test_readings_icon_read_refuses_a_slot_past_the_strip(void)
{
    static const uint8_t PAST[] = {READINGS_SLOTS_MAX, 1, 2, 2, 2, 0x00, 0xFF, 0x01, 0x10};
    ReadingIcon icon;

    bool result = readings_icon_read(PAST, sizeof(PAST), &icon);

    TEST_ASSERT_FALSE(result);
}

/** @brief An icon wider than the icon cap is refused, so it never outgrows what a slot holds. */
void test_readings_icon_read_refuses_a_bitmap_past_the_cap(void)
{
    // sized to match its header exactly, so only the side cap can refuse it
    uint8_t buf[2 + 3 + 1 + ((READINGS_ICON_SIDE_MAX + 2) / 2) * (READINGS_ICON_SIDE_MAX + 1)];
    memset(buf, 0, sizeof(buf));
    buf[0] = 0;
    buf[1] = 1;
    buf[2] = READINGS_ICON_SIDE_MAX + 1;
    buf[3] = READINGS_ICON_SIDE_MAX + 1;
    buf[4] = 1;
    ReadingIcon icon;

    bool result = readings_icon_read(buf, sizeof(buf), &icon);

    TEST_ASSERT_FALSE(result);
}

/**
 * @brief A slot waiting on a permission shows a dash with no unit, not the reading it last had.
 *
 * A waiting slot can still carry text, and showing it would show a reading nothing keeps up to date.
 */
void test_readings_slot_shows_a_dash_while_waiting(void)
{
    ReadingSlot slot = {.kind = READINGS_KIND_WAITING, .value = "74", .unit = "%"};
    bool with_unit = true;

    ReadingShows result = readings_slot_shows(&slot, &with_unit);

    TEST_ASSERT_EQUAL_INT(READING_SHOWS_DASH, result);
    TEST_ASSERT_FALSE(with_unit);
}

/** @brief A number shows its value with its unit beside it. */
void test_readings_slot_shows_a_number_with_its_unit(void)
{
    ReadingSlot slot = {.kind = READINGS_KIND_NUMBER, .value = "74", .unit = "%"};
    bool with_unit = false;

    ReadingShows result = readings_slot_shows(&slot, &with_unit);

    TEST_ASSERT_EQUAL_INT(READING_SHOWS_VALUE, result);
    TEST_ASSERT_TRUE(with_unit);
}

/** @brief A timestamp is written on the watch, so it shows as a moment and never as its empty value. */
void test_readings_slot_shows_a_timestamp_as_a_moment(void)
{
    ReadingSlot slot = {.kind = READINGS_KIND_TIMESTAMP, .epoch = 1766450400};

    ReadingShows result = readings_slot_shows(&slot, NULL);

    TEST_ASSERT_EQUAL_INT(READING_SHOWS_MOMENT, result);
}

/** @brief A time with no epoch shows a dash, since writing it would read as 1 January 1970. */
void test_readings_slot_shows_a_dash_for_a_time_with_no_epoch(void)
{
    ReadingSlot slot = {.kind = READINGS_KIND_TIMESTAMP, .epoch = 0};

    ReadingShows result = readings_slot_shows(&slot, NULL);

    TEST_ASSERT_EQUAL_INT(READING_SHOWS_DASH, result);
}

/** @brief A slot the strip does not hold shows a dash rather than reading past the strip. */
void test_readings_slot_shows_a_dash_for_a_missing_slot(void)
{
    ReadingShows result = readings_slot_shows(NULL, NULL);

    TEST_ASSERT_EQUAL_INT(READING_SHOWS_DASH, result);
}

/** @brief The ask carries the mask, then the width, then the height, so the phone reads each where the watch put it. */
void test_readings_wire_ask_packs_the_mask_and_the_icon_size(void)
{
    uint32_t result = readings_wire_ask(0x8003, 14, 19, false);

    TEST_ASSERT_EQUAL_HEX32(0x130E8003, result);
}

/**
 * @brief A side past the icon cap is held to it and a negative one reads as 0, and every slot's bit stays.
 *
 * A side over 255 would spill into the next byte, so the phone would read a height as a width, and a
 * mask cut to eight bits would leave a Plugin panel in slot 15 never asked for.
 */
void test_readings_wire_ask_holds_each_part_to_its_byte(void)
{
    uint32_t result = readings_wire_ask(0xFFFF, 300, -3, false);

    TEST_ASSERT_EQUAL_HEX32(0x0020FFFF, result);
}

/**
 * @brief A fresh ask sets the width's top bit and leaves the width itself alone, the number the phone's
 * spec reads back.
 *
 * Read as part of the width, the phone would take the ask as one with no icon size. A flag the phone
 * never sees leaves a watch that holds nothing waiting on icons the phone thinks it already has.
 */
void test_readings_wire_ask_sets_the_fresh_bit_beside_the_width(void)
{
    uint32_t result = readings_wire_ask(0x8003, 14, 19, true);

    TEST_ASSERT_EQUAL_HEX32(0x138E8003, result);
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_readings_wire_decode_reads_each_field);
    RUN_TEST(test_readings_wire_decode_reads_the_epoch);
    RUN_TEST(test_readings_wire_decode_leaves_every_slot_on_a_strip_that_stops_mid_run);
    RUN_TEST(test_readings_wire_decode_refuses_a_text_past_the_message);
    RUN_TEST(test_readings_wire_decode_reads_an_unknown_kind_as_unavailable);
    RUN_TEST(test_readings_wire_decode_holds_a_gauge_to_100);
    RUN_TEST(test_readings_wire_decode_cuts_a_strip_to_the_cap_it_is_given);
    RUN_TEST(test_readings_wire_decode_keeps_a_note_and_the_slot_after_it);
    RUN_TEST(test_readings_wire_decode_steps_past_a_note_it_keeps_nowhere);
    RUN_TEST(test_readings_icon_read_reads_an_icon_to_tint);
    RUN_TEST(test_readings_icon_read_reads_a_clear);
    RUN_TEST(test_readings_icon_read_refuses_a_slot_past_the_strip);
    RUN_TEST(test_readings_icon_read_refuses_a_bitmap_past_the_cap);
    RUN_TEST(test_readings_slot_shows_a_dash_while_waiting);
    RUN_TEST(test_readings_slot_shows_a_number_with_its_unit);
    RUN_TEST(test_readings_slot_shows_a_timestamp_as_a_moment);
    RUN_TEST(test_readings_slot_shows_a_dash_for_a_time_with_no_epoch);
    RUN_TEST(test_readings_slot_shows_a_dash_for_a_missing_slot);
    RUN_TEST(test_readings_wire_ask_packs_the_mask_and_the_icon_size);
    RUN_TEST(test_readings_wire_ask_holds_each_part_to_its_byte);
    RUN_TEST(test_readings_wire_ask_sets_the_fresh_bit_beside_the_width);
    return UNITY_END();
}
