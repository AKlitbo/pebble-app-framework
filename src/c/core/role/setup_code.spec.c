/**
 * @file setup_code.spec.c
 * @brief Host tests for reading a run of numbers out of a setup code.
 *
 * A setup code is one whole look a phone sent as text, and the watch draws whatever it reads. A code
 * read halfway would draw one layout with another's panels, so what is worth pinning is every way a
 * code can be wrong and still look nearly right: cut short, one number too many, a number past its
 * limit, an empty field, and the "0" a page sends for no setup. Two shapes are pinned. A code that is
 * one run, and a code with a head of six numbers ended by a bar and then a run of panels, whose
 * length the head decides.
 */
#include "unity.h"

#include "role/setup_code.h"

void setUp(void) {}
void tearDown(void) {}

// a head of six: a layout pick under 30, a theme under 15, a side under 2, and three readouts under 172
static const int HEAD_LIMITS[6] = {30, 15, 2, 172, 172, 172};

// twelve panels, each a readout under 172
static const int PANEL_LIMITS[12] = {172, 172, 172, 172, 172, 172, 172, 172, 172, 172, 172, 172};

// one run of seven: a desktop under 6, a theme under 7, a desktop theme under 4, and four slots under 40
static const int RUN_LIMITS[7] = {6, 7, 4, 40, 40, 40, 40};

/**
 * @brief Reads a code with a head and its panels, the way a face with a bar in its codes would.
 *
 * @param code The code.
 * @param panel_count How many panels the head's layout carries.
 * @param head Receives the six head numbers.
 * @param panels Receives the panels.
 * @return True when both runs read.
 */
static bool read_head_and_panels(const char *code, int panel_count, uint8_t *head, uint8_t *panels)
{
    const char *cursor = code;

    return setup_code_numbers(&cursor, HEAD_LIMITS, 6, '|', head) &&
           setup_code_numbers(&cursor, PANEL_LIMITS, panel_count, '\0', panels);
}

/** @brief A twelve panel code reads back as the same look, or a saved Night setup would come back changed. */
void test_reads_a_head_and_twelve_panels(void)
{
    uint8_t head[6];
    uint8_t panels[12];
    const uint8_t want_head[6] = {21, 12, 0, 72, 64, 72};
    const uint8_t want_panels[12] = {84, 20, 20, 20, 23, 20, 0, 1, 85, 20, 20, 20};

    bool result = read_head_and_panels("21,12,0,72,64,72|84,20,20,20,23,20,0,1,85,20,20,20", 12, head, panels);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_UINT8_ARRAY(want_head, head, 6);
    TEST_ASSERT_EQUAL_UINT8_ARRAY(want_panels, panels, 12);
}

/** @brief A four panel layout's code with its four panels is whole. */
void test_reads_a_head_and_four_panels(void)
{
    uint8_t head[6];
    uint8_t panels[4];
    const uint8_t want_panels[4] = {23, 20, 0, 1};

    bool result = read_head_and_panels("0,0,0,72,64,72|23,20,0,1", 4, head, panels);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_UINT8_ARRAY(want_panels, panels, 4);
}

/** @brief Twelve panels behind a four panel layout would draw the wrong layout's panels, so it is refused. */
void test_refuses_more_panels_than_the_layout_carries(void)
{
    uint8_t head[6];
    uint8_t panels[12];

    bool result = read_head_and_panels("0,0,0,72,64,72|84,20,20,20,23,20,0,1,85,20,20,20", 4, head, panels);

    TEST_ASSERT_FALSE(result);
}

/** @brief A theme at its limit would load no frame, so it is refused. */
void test_refuses_a_theme_at_its_limit(void)
{
    uint8_t head[6];
    uint8_t panels[4];

    bool result = read_head_and_panels("0,15,0,72,64,72|23,20,0,1", 4, head, panels);

    TEST_ASSERT_FALSE(result);
}

/** @brief A pick at its limit would read as some other layout. */
void test_refuses_a_pick_at_its_limit(void)
{
    uint8_t head[6];
    uint8_t panels[4];

    bool result = read_head_and_panels("30,0,0,72,64,72|23,20,0,1", 4, head, panels);

    TEST_ASSERT_FALSE(result);
}

/** @brief A panel at its limit has no readout behind it and would draw as an empty labelled panel. */
void test_refuses_a_panel_at_its_limit(void)
{
    uint8_t head[6];
    uint8_t panels[4];

    bool result = read_head_and_panels("0,0,0,72,64,72|23,20,0,172", 4, head, panels);

    TEST_ASSERT_FALSE(result);
}

/** @brief A code cut short partway through a save is refused rather than read as half a look. */
void test_refuses_a_code_cut_short(void)
{
    uint8_t head[6];
    uint8_t panels[12];

    bool result = read_head_and_panels("21,12,0,72,64,72|84,20,20", 12, head, panels);

    TEST_ASSERT_FALSE(result);
}

/** @brief The step past the bar lands on the first panel, or every panel after it reads one place out. */
void test_moves_past_the_bar_after_the_head(void)
{
    const char *cursor = "7,0,0,72,64,72|20,21";
    uint8_t head[6];

    bool result = setup_code_numbers(&cursor, HEAD_LIMITS, 6, '|', head);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_STRING("20,21", cursor);
}

/** @brief A one run code reads all seven numbers in order. */
void test_reads_a_single_run(void)
{
    const char *cursor = "1,0,3,0,5,24,0";
    uint8_t out[7];
    const uint8_t want[7] = {1, 0, 3, 0, 5, 24, 0};

    bool result = setup_code_numbers(&cursor, RUN_LIMITS, 7, '\0', out);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_UINT8_ARRAY(want, out, 7);
}

/** @brief The "0" a page sends for no setup is refused, so it reads as no setup rather than a look of zeros. */
void test_refuses_the_no_setup_marker(void)
{
    const char *cursor = "0";
    uint8_t out[7];

    bool result = setup_code_numbers(&cursor, RUN_LIMITS, 7, '\0', out);

    TEST_ASSERT_FALSE(result);
}

/** @brief An empty code and a missing one are no setup too. */
void test_refuses_an_empty_or_missing_code(void)
{
    const char *empty = "";
    const char *missing = NULL;
    uint8_t out[7];

    bool empty_result = setup_code_numbers(&empty, RUN_LIMITS, 7, '\0', out);
    bool missing_result = setup_code_numbers(&missing, RUN_LIMITS, 7, '\0', out);

    TEST_ASSERT_FALSE(empty_result);
    TEST_ASSERT_FALSE(missing_result);
}

/** @brief One number too many is refused, since it means the code was written for some other shape. */
void test_refuses_one_number_too_many(void)
{
    const char *cursor = "1,0,3,0,5,24,0,9";
    uint8_t out[7];

    bool result = setup_code_numbers(&cursor, RUN_LIMITS, 7, '\0', out);

    TEST_ASSERT_FALSE(result);
}

/** @brief An empty field would read as a 0 the page never sent, so it is refused. */
void test_refuses_an_empty_field(void)
{
    const char *cursor = "1,,3,0,5,24,0";
    uint8_t out[7];

    bool result = setup_code_numbers(&cursor, RUN_LIMITS, 7, '\0', out);

    TEST_ASSERT_FALSE(result);
}

/** @brief A minus sign is not a digit, so a negative number is refused rather than read as 0. */
void test_refuses_a_minus_sign(void)
{
    const char *cursor = "-1,0,3,0,5,24,0";
    uint8_t out[7];

    bool result = setup_code_numbers(&cursor, RUN_LIMITS, 7, '\0', out);

    TEST_ASSERT_FALSE(result);
}

/** @brief A run of digits long enough to overflow an int is refused rather than wrapping under a limit. */
void test_refuses_a_number_too_long_to_hold(void)
{
    const char *cursor = "99999999999,0,3,0,5,24,0";
    uint8_t out[7];

    bool result = setup_code_numbers(&cursor, RUN_LIMITS, 7, '\0', out);

    TEST_ASSERT_FALSE(result);
}

/** @brief A limit past 256 still stops at 255, so 256 never wraps round to a 0 in the byte it lands in. */
void test_refuses_a_number_past_a_byte_under_a_big_limit(void)
{
    const char *cursor = "256";
    const int limits[1] = {300};
    uint8_t out[1];

    bool result = setup_code_numbers(&cursor, limits, 1, '\0', out);

    TEST_ASSERT_FALSE(result);
}

/** @brief A refused code leaves the cursor where it was, so a caller reading on never starts mid number. */
void test_refusal_leaves_the_cursor_alone(void)
{
    const char *code = "1,0,9,0,5,24,0";
    const char *cursor = code;
    uint8_t out[7];

    setup_code_numbers(&cursor, RUN_LIMITS, 7, '\0', out);

    TEST_ASSERT_EQUAL_PTR(code, cursor);
}

/** @brief A run of none on its end passes, so a layout with no panels takes its head alone. */
void test_a_run_of_none_on_its_end_passes(void)
{
    const char *code = "1,0,3|";
    const char *cursor = code;
    const int limits[3] = {6, 7, 4};
    uint8_t head[3];
    uint8_t panels[1] = {7};

    bool result = setup_code_numbers(&cursor, limits, 3, '|', head) &&
                  setup_code_numbers(&cursor, PANEL_LIMITS, 0, '\0', panels);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_PTR(code + 6, cursor);
    TEST_ASSERT_EQUAL_UINT8(7, panels[0]);
}

/** @brief A run of none still needs its end, so junk where the panels would be is refused and not read past. */
void test_a_run_of_none_refuses_junk_after_it(void)
{
    const char *cursor = "1,0,3|garbage";
    const int limits[3] = {6, 7, 4};
    uint8_t head[3];
    uint8_t panels[1];

    bool result = setup_code_numbers(&cursor, limits, 3, '|', head) &&
                  setup_code_numbers(&cursor, PANEL_LIMITS, 0, '\0', panels);

    TEST_ASSERT_FALSE(result);
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_reads_a_head_and_twelve_panels);
    RUN_TEST(test_reads_a_head_and_four_panels);
    RUN_TEST(test_refuses_more_panels_than_the_layout_carries);
    RUN_TEST(test_refuses_a_theme_at_its_limit);
    RUN_TEST(test_refuses_a_pick_at_its_limit);
    RUN_TEST(test_refuses_a_panel_at_its_limit);
    RUN_TEST(test_refuses_a_code_cut_short);
    RUN_TEST(test_moves_past_the_bar_after_the_head);
    RUN_TEST(test_reads_a_single_run);
    RUN_TEST(test_refuses_the_no_setup_marker);
    RUN_TEST(test_refuses_an_empty_or_missing_code);
    RUN_TEST(test_refuses_one_number_too_many);
    RUN_TEST(test_refuses_an_empty_field);
    RUN_TEST(test_refuses_a_minus_sign);
    RUN_TEST(test_refuses_a_number_too_long_to_hold);
    RUN_TEST(test_refuses_a_number_past_a_byte_under_a_big_limit);
    RUN_TEST(test_refusal_leaves_the_cursor_alone);
    RUN_TEST(test_a_run_of_none_on_its_end_passes);
    RUN_TEST(test_a_run_of_none_refuses_junk_after_it);
    return UNITY_END();
}
