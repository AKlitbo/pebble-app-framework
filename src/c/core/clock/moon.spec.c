/**
 * @file moon.spec.c
 * @brief Host tests for the pure moon-phase math.
 *
 * The whole readout hangs off one mean synodic month counted from a known new moon.
 * The tricky parts are the wrap for dates before the epoch and the rounding that
 * snaps the age onto one of eight glyphs, so those are what these tests pin down. Two real moons
 * from 2026 pin the epoch and the cycle length, which every other test counts from.
 */
#include "unity.h"

#include "clock/moon.h"

// the epoch + exactly half a lunation lands on the full moon
#define MOON_HALF_SEC (MOON_SYNODIC_SEC / 2)

void setUp(void) {}
void tearDown(void) {}

/** @brief Without the wrap a date before the epoch would report a negative age and read as new forever. */
void test_moon_age_before_epoch_stays_positive(void)
{
    int32_t result = moon_age_sec(MOON_EPOCH_UTC - 100);

    TEST_ASSERT_EQUAL_INT32(MOON_SYNODIC_SEC - 100, result);
}

/** @brief One full lunation later the age must fold back to 0 or the phase would drift off the ring. */
void test_moon_age_wraps_after_full_cycle(void)
{
    int32_t result = moon_age_sec(MOON_EPOCH_UTC + MOON_SYNODIC_SEC);

    TEST_ASSERT_EQUAL_INT32(0, result);
}

/** @brief Late in the cycle the rounding can reach the glyph count, and that must wrap back to new. */
void test_moon_glyph_wraps_back_to_new_at_end_of_ring(void)
{
    int result = moon_glyph_index(MOON_EPOCH_UTC + 2500000, 8);

    TEST_ASSERT_EQUAL_INT(0, result);
}

/** @brief Half a lunation in is the full moon and must read a clean 100 percent. */
void test_moon_illumination_is_full_at_half_cycle(void)
{
    int result = moon_illumination_pct(MOON_EPOCH_UTC + MOON_HALF_SEC);

    TEST_ASSERT_EQUAL_INT(100, result);
}

/**
 * @brief Past the full moon the percent has to fall again, or every waning day reads mirrored.
 *
 * The illumination is a triangle up to full and back down, and the two readings either side of it
 * take different branches. New moon and full moon both land on the way up, so without this the
 * whole downslope goes unread and a fortnight of the moon panel could be inside out.
 *
 * The maths truncates, so the last quarter lands one short of a clean 50.
 */
void test_moon_illumination_falls_back_after_the_full_moon(void)
{
    // three quarters of the way round the cycle is the last quarter
    // so it is half lit and already on the way down
    int result = moon_illumination_pct(MOON_EPOCH_UTC + MOON_SYNODIC_SEC - MOON_HALF_SEC / 2);

    TEST_ASSERT_EQUAL_INT(49, result);
}

/** @brief The name at the epoch must be the new moon, the label that pairs with glyph 0. */
void test_moon_phase_name_at_epoch_is_new(void)
{
    const char *result = moon_phase_name(MOON_EPOCH_UTC);

    TEST_ASSERT_EQUAL_STRING("NEW", result);
}

/** @brief At half a lunation the name must be the full moon so the word matches the picture. */
void test_moon_phase_name_at_half_cycle_is_full(void)
{
    const char *result = moon_phase_name(MOON_EPOCH_UTC + MOON_HALF_SEC);

    TEST_ASSERT_EQUAL_STRING("FULL", result);
}

/** @brief At the new moon the full moon is half a cycle out, about 15 days, not 0. */
void test_moon_days_to_full_at_new_is_15(void)
{
    int result = moon_days_to_phase(MOON_EPOCH_UTC, true);

    TEST_ASSERT_EQUAL_INT(15, result);
}

/** @brief At the full moon the next new moon is the other half of the cycle away. */
void test_moon_days_to_new_at_full_is_15(void)
{
    int result = moon_days_to_phase(MOON_EPOCH_UTC + MOON_HALF_SEC, false);

    TEST_ASSERT_EQUAL_INT(15, result);
}

/**
 * @brief Right on the new moon the wait reads 0, not a whole cycle.
 *
 * The age is 0 there, which put the next new moon 29.53 days out and rounded to 30.
 */
void test_moon_days_to_new_at_new_is_zero(void)
{
    int result = moon_days_to_phase(MOON_EPOCH_UTC, false);

    TEST_ASSERT_EQUAL_INT(0, result);
}

/** @brief A full moon six hours ago is still tonight's, so it reads now rather than 29 days. */
void test_moon_days_to_full_just_after_full_is_zero(void)
{
    int result = moon_days_to_phase(MOON_EPOCH_UTC + MOON_HALF_SEC + 6 * 3600, true);

    TEST_ASSERT_EQUAL_INT(0, result);
}

/** @brief Past the half day after the full moon, the wait moves on to the next one and reads 29. */
void test_moon_days_to_full_past_the_half_day_is_the_next_moon(void)
{
    int result = moon_days_to_phase(MOON_EPOCH_UTC + MOON_HALF_SEC + 13 * 3600, true);

    TEST_ASSERT_EQUAL_INT(29, result);
}

/**
 * @brief A count of 0 or below returns 0, rather than a divide by zero or a negative index.
 *
 * Half a cycle in, a count of -8 rounds to -3, and a caller indexing its glyph table with that
 * reads before the start of the table.
 */
void test_moon_glyph_without_a_real_count_is_zero(void)
{
    int negative = moon_glyph_index(MOON_EPOCH_UTC + MOON_HALF_SEC, -8);
    int zero = moon_glyph_index(MOON_EPOCH_UTC + MOON_HALF_SEC, 0);

    TEST_ASSERT_EQUAL_INT(0, negative);
    TEST_ASSERT_EQUAL_INT(0, zero);
}

/** @brief A minute before the new moon the wait reads 0, not a whole cycle away. */
void test_moon_days_to_new_just_before_new_is_zero(void)
{
    int result = moon_days_to_phase(MOON_EPOCH_UTC + MOON_SYNODIC_SEC - 60, false);

    TEST_ASSERT_EQUAL_INT(0, result);
}

/**
 * @brief A real new moon, the one of 2026-08-12 at 17:37 UTC, reads as new.
 *
 * Every other test counts from the epoch, so a mistyped epoch or cycle length would pass them all
 * and put the moon panel out on every day of the year.
 */
void test_moon_phase_name_on_a_real_new_moon_is_new(void)
{
    const char *result = moon_phase_name(1786556220);

    TEST_ASSERT_EQUAL_STRING("NEW", result);
}

/** @brief A real full moon, the one of 2026-12-24 at 01:28 UTC, reads as full. */
void test_moon_phase_name_on_a_real_full_moon_is_full(void)
{
    const char *result = moon_phase_name(1798075680);

    TEST_ASSERT_EQUAL_STRING("FULL", result);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_moon_age_before_epoch_stays_positive);
    RUN_TEST(test_moon_age_wraps_after_full_cycle);
    RUN_TEST(test_moon_glyph_without_a_real_count_is_zero);
    RUN_TEST(test_moon_glyph_wraps_back_to_new_at_end_of_ring);
    RUN_TEST(test_moon_illumination_is_full_at_half_cycle);
    RUN_TEST(test_moon_illumination_falls_back_after_the_full_moon);
    RUN_TEST(test_moon_phase_name_at_epoch_is_new);
    RUN_TEST(test_moon_phase_name_at_half_cycle_is_full);
    RUN_TEST(test_moon_phase_name_on_a_real_new_moon_is_new);
    RUN_TEST(test_moon_phase_name_on_a_real_full_moon_is_full);
    RUN_TEST(test_moon_days_to_full_at_new_is_15);
    RUN_TEST(test_moon_days_to_new_at_full_is_15);
    RUN_TEST(test_moon_days_to_new_just_before_new_is_zero);
    RUN_TEST(test_moon_days_to_new_at_new_is_zero);
    RUN_TEST(test_moon_days_to_full_just_after_full_is_zero);
    RUN_TEST(test_moon_days_to_full_past_the_half_day_is_the_next_moon);

    return UNITY_END();
}
