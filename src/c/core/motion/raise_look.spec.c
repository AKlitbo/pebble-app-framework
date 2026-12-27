/**
 * @file raise_look.spec.c
 * @brief Host tests for telling when the wearer raised their wrist to read the watch.
 *
 * A raise starts a face's animation, so a detector that fires too easily plays it on every arm swing
 * while walking and every buzz, and one that fires twice plays it again while the wearer is still
 * reading. The windows and hold counts are pinned with literal readings in thousandths of a g. A
 * reset starts as already looking, so each case that wants a raise first takes the watch down for
 * RAISE_LOOK_LEAVE readings.
 */
#include "unity.h"

#include "motion/raise_look.h"

void setUp(void) {}
void tearDown(void) {}

// 12 tilted up 40°, inside the window
#define IN_X 0
#define IN_Y -643
#define IN_Z -766

// 12 tilted up 10°, past the wider window
#define DOWN_X 0
#define DOWN_Y -174
#define DOWN_Z -985

// 12 tilted up 17°, between the window and the wider one
#define EDGE_X 0
#define EDGE_Y -292
#define EDGE_Z -956

/**
 * @brief Starts a raise on Medium with the watch already taken down, ready for the next raise.
 *
 * @param look The raise to start.
 */
static void ready(RaiseLook *look)
{
    *look = (RaiseLook){0};
    raise_look_set_delay(look, RAISE_LOOK_DELAY_MEDIUM);
    raise_look_reset(look);

    for (int reading = 0; reading < RAISE_LOOK_LEAVE; reading++)
    {
        raise_look_take(look, DOWN_X, DOWN_Y, DOWN_Z, false);
    }
}

/** @brief A raise held for the Medium count fires once, on its third reading, so the wake is not late or doubled. */
void test_a_medium_raise_fires_on_its_third_reading(void)
{
    RaiseLook look;
    ready(&look);
    bool first = raise_look_take(&look, IN_X, IN_Y, IN_Z, false);
    bool second = raise_look_take(&look, IN_X, IN_Y, IN_Z, false);

    bool result = raise_look_take(&look, IN_X, IN_Y, IN_Z, false);

    TEST_ASSERT_FALSE(first);
    TEST_ASSERT_FALSE(second);
    TEST_ASSERT_TRUE(result);
}

/** @brief An arm swinging through the window for fewer readings than the hold starts nothing while walking. */
void test_a_swing_shorter_than_the_hold_fires_nothing(void)
{
    RaiseLook look;
    ready(&look);
    bool fired = false;
    const int32_t swing[][3] = {{IN_X, IN_Y, IN_Z}, {IN_X, IN_Y, IN_Z}, {DOWN_X, DOWN_Y, DOWN_Z},
                                {IN_X, IN_Y, IN_Z}, {IN_X, IN_Y, IN_Z}, {DOWN_X, DOWN_Y, DOWN_Z}};

    for (int reading = 0; reading < 6; reading++)
    {
        fired |= raise_look_take(&look, swing[reading][0], swing[reading][1], swing[reading][2], false);
    }

    TEST_ASSERT_FALSE(fired);
}

/** @brief A reading taken while buzzing breaks the run, so a notification's buzz cannot shake the watch into a raise. */
void test_a_buzz_breaks_the_run_in(void)
{
    RaiseLook look;
    ready(&look);
    raise_look_take(&look, IN_X, IN_Y, IN_Z, false);
    raise_look_take(&look, IN_X, IN_Y, IN_Z, false);
    bool buzzed = raise_look_take(&look, IN_X, IN_Y, IN_Z, true);
    raise_look_take(&look, IN_X, IN_Y, IN_Z, false);

    bool result = raise_look_take(&look, IN_X, IN_Y, IN_Z, false);

    TEST_ASSERT_FALSE(buzzed);
    TEST_ASSERT_FALSE(result);
}

/** @brief Once fired, a watch wobbling between 15° and 20° does not fire again while the wearer reads. */
void test_a_wobble_near_the_edge_does_not_fire_again(void)
{
    RaiseLook look;
    ready(&look);
    for (int reading = 0; reading < 3; reading++)
    {
        raise_look_take(&look, IN_X, IN_Y, IN_Z, false);
    }
    bool fired = false;

    for (int reading = 0; reading < 12; reading++)
    {
        bool edge = reading % 2 == 0;
        fired |= raise_look_take(&look, edge ? EDGE_X : IN_X, edge ? EDGE_Y : IN_Y, edge ? EDGE_Z : IN_Z, false);
    }

    TEST_ASSERT_FALSE(fired);
}

/** @brief A buzz partway through taking the watch down starts the count over, so a held watch is not shaken out and back in. */
void test_a_buzz_while_leaving_starts_the_count_over(void)
{
    RaiseLook look;
    ready(&look);
    for (int reading = 0; reading < 3; reading++)
    {
        raise_look_take(&look, IN_X, IN_Y, IN_Z, false);
    }
    for (int reading = 0; reading < RAISE_LOOK_LEAVE - 1; reading++)
    {
        raise_look_take(&look, DOWN_X, DOWN_Y, DOWN_Z, false);
    }
    raise_look_take(&look, DOWN_X, DOWN_Y, DOWN_Z, true);
    for (int reading = 0; reading < RAISE_LOOK_LEAVE - 1; reading++)
    {
        raise_look_take(&look, DOWN_X, DOWN_Y, DOWN_Z, false);
    }
    bool fired = false;

    for (int reading = 0; reading < 3; reading++)
    {
        fired |= raise_look_take(&look, IN_X, IN_Y, IN_Z, false);
    }

    TEST_ASSERT_FALSE(fired);
}

/** @brief The readings straight after a reset count as already looking, so a watch held up as sampling starts plays nothing. */
void test_a_reset_starts_as_already_looking(void)
{
    RaiseLook look = {0};
    raise_look_reset(&look);
    bool fired = false;

    for (int reading = 0; reading < 5; reading++)
    {
        fired |= raise_look_take(&look, IN_X, IN_Y, IN_Z, false);
    }

    TEST_ASSERT_FALSE(fired);
}

/** @brief A screen facing down, or 6 raised over 12, never counts, so a watch hanging at the side starts nothing. */
void test_only_a_screen_up_with_12_raised_counts(void)
{
    RaiseLook look;
    ready(&look);
    bool fired = false;

    for (int reading = 0; reading < 3; reading++)
    {
        fired |= raise_look_take(&look, 0, -643, 766, false);
    }
    for (int reading = 0; reading < 3; reading++)
    {
        fired |= raise_look_take(&look, 0, 643, -766, false);
    }

    TEST_ASSERT_FALSE(fired);
}

/** @brief A reading taken mid-swing at 1.5 g still counts at a 40° tilt, so a quick raise is not missed. */
void test_a_reading_under_more_than_1g_still_counts(void)
{
    RaiseLook look;
    ready(&look);
    raise_look_take(&look, 0, -964, -1149, false);
    raise_look_take(&look, 0, -964, -1149, false);

    bool result = raise_look_take(&look, 0, -964, -1149, false);

    TEST_ASSERT_TRUE(result);
}

/** @brief An out of range delay takes Medium, so a damaged setting neither fires at once nor never. */
void test_an_out_of_range_delay_takes_medium(void)
{
    RaiseLook look;
    ready(&look);
    raise_look_set_delay(&look, 7);
    raise_look_take(&look, IN_X, IN_Y, IN_Z, false);
    bool second = raise_look_take(&look, IN_X, IN_Y, IN_Z, false);

    bool result = raise_look_take(&look, IN_X, IN_Y, IN_Z, false);

    TEST_ASSERT_FALSE(second);
    TEST_ASSERT_TRUE(result);
}

/** Unity needs each test naming, so a new one above is added here too. */
int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_a_medium_raise_fires_on_its_third_reading);
    RUN_TEST(test_a_swing_shorter_than_the_hold_fires_nothing);
    RUN_TEST(test_a_buzz_breaks_the_run_in);
    RUN_TEST(test_a_wobble_near_the_edge_does_not_fire_again);
    RUN_TEST(test_a_buzz_while_leaving_starts_the_count_over);
    RUN_TEST(test_a_reset_starts_as_already_looking);
    RUN_TEST(test_only_a_screen_up_with_12_raised_counts);
    RUN_TEST(test_a_reading_under_more_than_1g_still_counts);
    RUN_TEST(test_an_out_of_range_delay_takes_medium);

    return UNITY_END();
}
