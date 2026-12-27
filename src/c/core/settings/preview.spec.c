/**
 * @file preview.spec.c
 * @brief Host tests for the live settings preview decision.
 *
 * A preview lands on the watch with every edit the wearer tries, so what matters is which messages
 * write to flash. A preview that saves keeps edits the wearer backed out of. A commit that waits for
 * a moved field never saves at all, since the previews already moved every field. A page that closes
 * or drops with nothing saved has to put the saved settings back, by its end message or by the
 * timeout, or the watch shows settings it will forget at the next launch. The face's other messages
 * still land during a preview, but their save waits, or the time zone push would write the untried
 * edits along with it.
 */
#include "unity.h"

#include "settings/preview.h"

/** A wall clock moment for the specs to start from. Any second works, so this one is a round number. */
#define NOW 1800000000

void setUp(void) {}
void tearDown(void) {}

/** @brief A preview carries SETTINGS_FRESH as a save does, and read as a commit it would save every edit tried on. */
void test_settings_preview_kind_reads_a_preview_with_fresh_as_a_preview(void)
{
    SettingsMessageKind result = settings_preview_kind(true, 1, true);

    TEST_ASSERT_EQUAL_INT(SETTINGS_MESSAGE_PREVIEW, result);
}

/** @brief SETTINGS_PREVIEW set to 0 is the end, or the page closing would leave the untried edits showing. */
void test_settings_preview_kind_reads_zero_as_the_end(void)
{
    SettingsMessageKind result = settings_preview_kind(true, 0, false);

    TEST_ASSERT_EQUAL_INT(SETTINGS_MESSAGE_END, result);
}

/** @brief A save without the preview key is a commit, or the page's save would never reach flash. */
void test_settings_preview_kind_reads_fresh_alone_as_a_commit(void)
{
    SettingsMessageKind result = settings_preview_kind(false, 0, true);

    TEST_ASSERT_EQUAL_INT(SETTINGS_MESSAGE_COMMIT, result);
}

/** @brief A preview lands without a save, or backing out of an edit still keeps it after a relaunch. */
void test_settings_preview_take_applies_a_preview_without_a_save(void)
{
    SettingsPreview preview = {0};

    SettingsPreviewAction result = settings_preview_take(&preview, SETTINGS_MESSAGE_PREVIEW, NOW);

    TEST_ASSERT_EQUAL_INT(SETTINGS_PREVIEW_APPLY, result);
    TEST_ASSERT_TRUE(preview.previewing);
}

/**
 * @brief The time zone push during a preview lands but holds its save.
 *
 * It carries a settings field, and saving it would write the untried edits to flash along with it.
 */
void test_settings_preview_take_holds_a_save_while_previewing(void)
{
    SettingsPreview preview = {0};
    settings_preview_take(&preview, SETTINGS_MESSAGE_PREVIEW, NOW);

    SettingsPreviewAction result = settings_preview_take(&preview, SETTINGS_MESSAGE_PLAIN, NOW + 5);

    TEST_ASSERT_EQUAL_INT(SETTINGS_PREVIEW_HOLD, result);
}

/**
 * @brief The commit after a preview saves even though no field moved.
 *
 * The previews already put every field on the commit's value, so a save that waited for a moved field
 * would leave the wearer's settings unsaved and gone at the next launch.
 */
void test_settings_preview_take_saves_the_commit_with_no_field_moved(void)
{
    SettingsPreview preview = {0};
    settings_preview_take(&preview, SETTINGS_MESSAGE_PREVIEW, NOW);

    SettingsPreviewAction result = settings_preview_take(&preview, SETTINGS_MESSAGE_COMMIT, NOW + 2);

    TEST_ASSERT_EQUAL_INT(SETTINGS_PREVIEW_SAVE, result);
    TEST_ASSERT_FALSE(preview.previewing);
}

/** @brief The end puts the saved settings back, or closing the page with nothing saved leaves the untried edits showing. */
void test_settings_preview_take_reverts_on_the_end(void)
{
    SettingsPreview preview = {0};
    settings_preview_take(&preview, SETTINGS_MESSAGE_PREVIEW, NOW);

    SettingsPreviewAction result = settings_preview_take(&preview, SETTINGS_MESSAGE_END, NOW + 2);

    TEST_ASSERT_EQUAL_INT(SETTINGS_PREVIEW_REVERT, result);
    TEST_ASSERT_FALSE(preview.previewing);
}

/**
 * @brief An end with no preview on leaves the settings alone.
 *
 * On a fresh watch the time zone push sits in memory unsaved, and a reload from flash would drop it.
 */
void test_settings_preview_take_does_nothing_on_an_end_with_no_preview(void)
{
    SettingsPreview preview = {0};

    SettingsPreviewAction result = settings_preview_take(&preview, SETTINGS_MESSAGE_END, NOW);

    TEST_ASSERT_EQUAL_INT(SETTINGS_PREVIEW_NOTHING, result);
}

/** @brief After the end a save goes back to saving when a field moved, or the next time zone push never saves. */
void test_settings_preview_take_saves_a_plain_message_after_the_end(void)
{
    SettingsPreview preview = {0};
    settings_preview_take(&preview, SETTINGS_MESSAGE_PREVIEW, NOW);
    settings_preview_take(&preview, SETTINGS_MESSAGE_END, NOW + 2);

    SettingsPreviewAction result = settings_preview_take(&preview, SETTINGS_MESSAGE_PLAIN, NOW + 4);

    TEST_ASSERT_EQUAL_INT(SETTINGS_PREVIEW_SAVE_IF_MOVED, result);
}

/** @brief A commit after the end is an ordinary save, or a save the page retried late would be lost. */
void test_settings_preview_take_saves_a_commit_after_the_end(void)
{
    SettingsPreview preview = {0};
    settings_preview_take(&preview, SETTINGS_MESSAGE_PREVIEW, NOW);
    settings_preview_take(&preview, SETTINGS_MESSAGE_END, NOW + 2);

    SettingsPreviewAction result = settings_preview_take(&preview, SETTINGS_MESSAGE_COMMIT, NOW + 4);

    TEST_ASSERT_EQUAL_INT(SETTINGS_PREVIEW_SAVE, result);
}

/** @brief With no preview on, a plain message saves only when a field moved, as every message does on a face without previews. */
void test_settings_preview_take_saves_a_plain_message_when_moved(void)
{
    SettingsPreview preview = {0};

    SettingsPreviewAction result = settings_preview_take(&preview, SETTINGS_MESSAGE_PLAIN, NOW);

    TEST_ASSERT_EQUAL_INT(SETTINGS_PREVIEW_SAVE_IF_MOVED, result);
}

/**
 * @brief A preview with nothing heard for 90 seconds puts the saved settings back.
 *
 * A phone that drops the page sends no end, and the watch would show the untried edits until the
 * next launch forgot them.
 */
void test_settings_preview_timeout_reverts_after_90_seconds(void)
{
    SettingsPreview preview = {0};
    settings_preview_take(&preview, SETTINGS_MESSAGE_PREVIEW, NOW);

    SettingsPreviewAction result = settings_preview_timeout(&preview, NOW + 90);

    TEST_ASSERT_EQUAL_INT(SETTINGS_PREVIEW_REVERT, result);
    TEST_ASSERT_FALSE(preview.previewing);
}

/** @brief At 89 seconds the preview stays, or a wearer still editing sees their change flick back. */
void test_settings_preview_timeout_keeps_the_preview_at_89_seconds(void)
{
    SettingsPreview preview = {0};
    settings_preview_take(&preview, SETTINGS_MESSAGE_PREVIEW, NOW);

    SettingsPreviewAction result = settings_preview_timeout(&preview, NOW + 89);

    TEST_ASSERT_EQUAL_INT(SETTINGS_PREVIEW_NOTHING, result);
    TEST_ASSERT_TRUE(preview.previewing);
}

/**
 * @brief A keep-alive pushes the timeout out.
 *
 * A wearer who sits on an edit sends no preview, and the page's keep-alive every 30 seconds is all
 * that stops the watch putting the saved settings back under them.
 */
void test_settings_preview_timeout_waits_for_90_seconds_after_a_keep_alive(void)
{
    SettingsPreview preview = {0};
    settings_preview_take(&preview, SETTINGS_MESSAGE_PREVIEW, NOW);
    settings_preview_take(&preview, SETTINGS_MESSAGE_PREVIEW, NOW + 60);

    SettingsPreviewAction result = settings_preview_timeout(&preview, NOW + 120);

    TEST_ASSERT_EQUAL_INT(SETTINGS_PREVIEW_NOTHING, result);
}

/** @brief A clock set back ends the preview rather than keep the untried edits until the clock catches up. */
void test_settings_preview_timeout_reverts_when_the_clock_went_back(void)
{
    SettingsPreview preview = {0};
    settings_preview_take(&preview, SETTINGS_MESSAGE_PREVIEW, NOW);

    SettingsPreviewAction result = settings_preview_timeout(&preview, NOW - 3600);

    TEST_ASSERT_EQUAL_INT(SETTINGS_PREVIEW_REVERT, result);
}

/** @brief The timeout with no preview on does nothing, or a stray timer would reload flash over unsaved settings. */
void test_settings_preview_timeout_does_nothing_with_no_preview(void)
{
    SettingsPreview preview = {0};

    SettingsPreviewAction result = settings_preview_timeout(&preview, NOW + 1000);

    TEST_ASSERT_EQUAL_INT(SETTINGS_PREVIEW_NOTHING, result);
}

/**
 * @brief A reading that lands during a preview stays off flash.
 *
 * A preview to Fahrenheit converts the weather in hand while flash still says Celsius. Written then, an
 * exit before the commit left a Fahrenheit number under a C, and the commit at the next launch
 * converted it again.
 */
void test_settings_preview_holds_readings_through_a_message_during_the_preview(void)
{
    SettingsPreview preview = {0};
    settings_preview_take(&preview, SETTINGS_MESSAGE_PREVIEW, NOW);
    settings_preview_take(&preview, SETTINGS_MESSAGE_PLAIN, NOW + 5);

    bool result = settings_preview_holds_readings(&preview);

    TEST_ASSERT_TRUE(result);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_settings_preview_kind_reads_a_preview_with_fresh_as_a_preview);
    RUN_TEST(test_settings_preview_kind_reads_zero_as_the_end);
    RUN_TEST(test_settings_preview_kind_reads_fresh_alone_as_a_commit);
    RUN_TEST(test_settings_preview_take_applies_a_preview_without_a_save);
    RUN_TEST(test_settings_preview_take_holds_a_save_while_previewing);
    RUN_TEST(test_settings_preview_take_saves_the_commit_with_no_field_moved);
    RUN_TEST(test_settings_preview_take_reverts_on_the_end);
    RUN_TEST(test_settings_preview_take_does_nothing_on_an_end_with_no_preview);
    RUN_TEST(test_settings_preview_take_saves_a_plain_message_after_the_end);
    RUN_TEST(test_settings_preview_take_saves_a_commit_after_the_end);
    RUN_TEST(test_settings_preview_take_saves_a_plain_message_when_moved);
    RUN_TEST(test_settings_preview_timeout_reverts_after_90_seconds);
    RUN_TEST(test_settings_preview_timeout_keeps_the_preview_at_89_seconds);
    RUN_TEST(test_settings_preview_timeout_waits_for_90_seconds_after_a_keep_alive);
    RUN_TEST(test_settings_preview_timeout_reverts_when_the_clock_went_back);
    RUN_TEST(test_settings_preview_timeout_does_nothing_with_no_preview);
    RUN_TEST(test_settings_preview_holds_readings_through_a_message_during_the_preview);

    return UNITY_END();
}
