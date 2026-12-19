/**
 * @file store_poll.spec.c
 * @brief Host tests for the store poll deadlines.
 *
 * The stores read the wall clock themselves but hand it to these two, so the deciding is pure and
 * testable while the clock reading stays at the edge. What matters here is not the arithmetic but
 * the ways a deadline goes wrong: firing more often than the interval, which spends the user's
 * phone battery and a provider's quota, and never firing at all, which leaves the face showing
 * yesterday's weather with nothing to say it is stale. The polling state on top of them decides
 * when polling is on at all, so a store seeded with fixtures or switched off never asks. Only init
 * decides whether a store is live, so a settings save never starts one seeded for screenshots
 * fetching real readings. The reconnect check has the same two ways to go wrong, and bluetooth
 * dropping in and out is what would make it fetch too often. Each store runs that check itself when
 * the phone comes back, so it has to follow the store's own interval through a save and stay quiet
 * on a store that is seeded or switched off.
 */
#include "unity.h"

#include "io/stores/store_poll.h"

/** A middling cadence, and the interval it works out to. */
#define POLL_MIN 30
#define INTERVAL (POLL_MIN * SECONDS_PER_MINUTE)

void setUp(void) {}
void tearDown(void) {}

/**
 * @brief A second before a boundary still aims at that boundary rather than a whole interval on.
 *
 * Deadlines are counted from the epoch, not from launch, so two watches started minutes apart poll at
 * the same moments and a relaunch does not shift the phase.
 */
void test_just_before_a_boundary_aims_at_it(void)
{
    time_t result = store_poll_next(POLL_MIN, INTERVAL - 1);

    TEST_ASSERT_EQUAL_INT(INTERVAL, (int)result);
}

/** @brief Landing exactly on a boundary moves to the next one, so a poll cannot immediately redo itself. */
void test_on_a_boundary_moves_to_the_next_one(void)
{
    time_t result = store_poll_next(POLL_MIN, INTERVAL);

    TEST_ASSERT_EQUAL_INT(2 * INTERVAL, (int)result);
}

/** @brief A cadence of zero or below means polling is off, so nothing is ever due. */
void test_polling_off_is_never_due(void)
{
    time_t next = 0;

    bool zero = store_poll_due(0, &next, 999999);
    bool below = store_poll_due(-5, &next, 999999);

    TEST_ASSERT_FALSE(zero);
    TEST_ASSERT_FALSE(below);
}

/**
 * @brief A clock that jumped forward fires once and carries on rather than catching up.
 *
 * A phone that corrects a badly wrong clock can move the watch hours ahead. Every missed interval
 * firing at once would spend a day of a provider's quota in one go, so the deadline just re-bases
 * on the new now.
 */
void test_a_clock_that_jumped_forward_fires_once(void)
{
    time_t next = INTERVAL;
    time_t jumped = 100 * INTERVAL;

    bool result = store_poll_due(POLL_MIN, &next, jumped);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_INT((int)(101 * INTERVAL), (int)next);
}

/**
 * @brief A clock that jumped back pulls the deadline in instead of stranding it.
 *
 * Without this the deadline sits however far the clock moved into the future, and the store simply
 * stops polling until real time catches up. A timezone fix or a bad sync can be hours, so the face
 * would sit on stale weather for the rest of the day with no sign anything is wrong.
 */
void test_a_clock_that_jumped_back_pulls_the_deadline_in(void)
{
    time_t next = 100 * INTERVAL;

    bool result = store_poll_due(POLL_MIN, &next, 0);

    TEST_ASSERT_FALSE(result);
    TEST_ASSERT_EQUAL_INT(INTERVAL, (int)next);
}

/**
 * @brief A deadline exactly one interval ahead is normal and must be left alone.
 *
 * This is the edge the jump-back guard sits on. Pulling this one in would re-base the deadline on
 * every ordinary tick, which quietly turns the cadence into something else.
 */
void test_a_deadline_one_interval_ahead_is_left_alone(void)
{
    time_t next = 2 * INTERVAL;

    bool result = store_poll_due(POLL_MIN, &next, INTERVAL);

    TEST_ASSERT_FALSE(result);
    TEST_ASSERT_EQUAL_INT((int)(2 * INTERVAL), (int)next);
}

/** @brief An interval of zero is the setting for no polling, so no first fetch is armed. */
void test_start_is_off_for_a_zero_interval(void)
{
    StorePoll poll = {.next = 0};

    bool result = store_poll_start(&poll, 0, true, 1000);

    TEST_ASSERT_FALSE(result);
}

/**
 * @brief A settings save asking for live on a store seeded for screenshots leaves it seeded.
 *
 * A face passes `live` true on every save, so a save on the emulator would otherwise start the store
 * fetching real readings over its fixture and spend the provider's quota.
 */
void test_set_keeps_a_store_started_not_live_off(void)
{
    StorePoll poll = {.next = 0};

    bool started = store_poll_start(&poll, 30, false, 1000);
    bool saved = store_poll_set(&poll, 30, true, 1000);

    TEST_ASSERT_FALSE(started);
    TEST_ASSERT_FALSE(saved);
    TEST_ASSERT_FALSE(poll.live);
}

/** @brief A face's own store whose init calls store_poll_set is never pinned, so it still polls once live. */
void test_set_alone_still_goes_live(void)
{
    StorePoll poll = {.next = 0};
    store_poll_set(&poll, 30, false, 1000);

    bool result = store_poll_set(&poll, 30, true, 1000);

    TEST_ASSERT_TRUE(result);
}

/** @brief A store started again live after a seeded start polls, since each init decides afresh. */
void test_start_again_live_lets_a_seeded_store_poll(void)
{
    StorePoll poll = {.next = 0};
    store_poll_start(&poll, 30, false, 1000);

    bool result = store_poll_start(&poll, 30, true, 1000);

    TEST_ASSERT_TRUE(result);
}

/** @brief A store switched off by a reconfigure must stop polling on its next turn. */
void test_turn_is_never_due_once_the_store_is_off(void)
{
    StorePoll poll = {.next = 0};
    store_poll_start(&poll, 30, true, 1000);
    store_poll_set(&poll, 30, false, 1000);

    bool result = store_poll_turn(&poll, 5000);

    TEST_ASSERT_FALSE(result);
}

/**
 * @brief A live store asks for nothing before the next boundary, then once when it comes round.
 *
 * Turning polling on aims at that boundary, or every settings save would fetch straight away.
 */
void test_turn_fires_once_when_the_deadline_comes_round(void)
{
    StorePoll poll = {.next = 0};
    store_poll_start(&poll, 30, true, 1000);

    bool early = store_poll_turn(&poll, 1799);
    bool first = store_poll_turn(&poll, 1800);
    bool second = store_poll_turn(&poll, 1801);

    TEST_ASSERT_FALSE(early);
    TEST_ASSERT_TRUE(first);
    TEST_ASSERT_FALSE(second);
}

/** @brief A reading that never arrived is asked for as soon as the phone is back, or the face waits a whole interval. */
void test_reconnect_asks_for_a_reading_that_never_arrived(void)
{
    bool result = store_poll_reconnect_due(-1, POLL_MIN);

    TEST_ASSERT_TRUE(result);
}

/** @brief A live store whose reading went stale while the phone was away asks once it is back. */
void test_store_reconnect_asks_for_a_stale_reading(void)
{
    StorePoll poll = {.next = 0};
    store_poll_start(&poll, POLL_MIN, true, 1000);

    bool result = store_poll_reconnect(&poll, INTERVAL);

    TEST_ASSERT_TRUE(result);
}

/**
 * @brief A live store holding a fresh reading leaves it alone on reconnect.
 *
 * Bluetooth dropping in and out every few seconds is a reconnect each time, so asking here would
 * fetch far faster than the interval and spend a metered provider's quota.
 */
void test_store_reconnect_leaves_a_fresh_reading_alone(void)
{
    StorePoll poll = {.next = 0};
    store_poll_start(&poll, POLL_MIN, true, 1000);

    bool result = store_poll_reconnect(&poll, INTERVAL - 1);

    TEST_ASSERT_FALSE(result);
}

/** @brief A seeded store stays seeded through a settings save that asks for live, reconnect included. */
void test_store_reconnect_never_asks_for_a_seeded_store_after_a_save(void)
{
    StorePoll poll = {.next = 0};
    store_poll_start(&poll, POLL_MIN, false, 1000);
    store_poll_set(&poll, POLL_MIN, true, 1000);

    bool result = store_poll_reconnect(&poll, -1);

    TEST_ASSERT_FALSE(result);
}

/** @brief A live store with polling set to none asks for nothing on reconnect, even with no reading. */
void test_store_reconnect_never_asks_with_polling_off(void)
{
    StorePoll poll = {.next = 0};
    store_poll_start(&poll, 0, true, 1000);

    bool result = store_poll_reconnect(&poll, -1);

    TEST_ASSERT_FALSE(result);
}

/**
 * @brief A save that lengthens the interval lengthens the reconnect gate with it.
 *
 * The stock interval is a setting. A gate still on the old, shorter interval would ask for a 45
 * minute old quote on an hourly watchlist, which is a fetch the polling would not have spent.
 */
void test_store_reconnect_follows_a_longer_interval_from_a_save(void)
{
    StorePoll poll = {.next = 0};
    store_poll_start(&poll, 30, true, 1000);
    store_poll_set(&poll, 60, true, 1000);

    bool result = store_poll_reconnect(&poll, 45 * SECONDS_PER_MINUTE);

    TEST_ASSERT_FALSE(result);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_just_before_a_boundary_aims_at_it);
    RUN_TEST(test_on_a_boundary_moves_to_the_next_one);
    RUN_TEST(test_polling_off_is_never_due);
    RUN_TEST(test_a_clock_that_jumped_forward_fires_once);
    RUN_TEST(test_a_clock_that_jumped_back_pulls_the_deadline_in);
    RUN_TEST(test_a_deadline_one_interval_ahead_is_left_alone);
    RUN_TEST(test_start_is_off_for_a_zero_interval);
    RUN_TEST(test_set_keeps_a_store_started_not_live_off);
    RUN_TEST(test_set_alone_still_goes_live);
    RUN_TEST(test_start_again_live_lets_a_seeded_store_poll);
    RUN_TEST(test_turn_is_never_due_once_the_store_is_off);
    RUN_TEST(test_turn_fires_once_when_the_deadline_comes_round);
    RUN_TEST(test_reconnect_asks_for_a_reading_that_never_arrived);
    RUN_TEST(test_store_reconnect_asks_for_a_stale_reading);
    RUN_TEST(test_store_reconnect_leaves_a_fresh_reading_alone);
    RUN_TEST(test_store_reconnect_never_asks_for_a_seeded_store_after_a_save);
    RUN_TEST(test_store_reconnect_never_asks_with_polling_off);
    RUN_TEST(test_store_reconnect_follows_a_longer_interval_from_a_save);

    return UNITY_END();
}
