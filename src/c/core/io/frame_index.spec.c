/**
 * @file frame_index.spec.c
 * @brief Specs for the frame cache's slot table and its write rules.
 *
 * The table decides which frame the watch draws from flash, so the edges worth pinning are the ones
 * that would draw the wrong frame or half of one: a reset partway through a write, a frame changed by
 * a face update, and a new frame pushing out one the face still needs. The chunk rules decide what a
 * repeat or a gap in the phone's sends does to the write in progress.
 */
#include <string.h>

#include "io/frame_index.h"
#include "unity.h"

void setUp(void)
{
}

void tearDown(void)
{
}

/** @brief Fills every slot with a kept frame, ids 10 to 15, written in that order. */
static void fill(FrameIndex *index)
{
    frame_index_reset(index);

    for (int slot = 0; slot < FRAME_CACHE_SLOTS; slot++)
    {
        frame_index_begin(index, slot, (FrameKey){.id = (uint16_t)(10 + slot), .hash = 0x100u + (uint32_t)slot}, 700);
        frame_index_commit(index, slot);
    }
}

/** @brief A frame a face update changed reads as missing, so the watch fetches the new one. */
void test_find_counts_a_stale_hash_as_a_miss(void)
{
    FrameIndex index;
    fill(&index);

    int result = frame_index_find(&index, (FrameKey){.id = 12, .hash = 0xDEAD});

    TEST_ASSERT_EQUAL_INT(-1, result);
}

/** @brief A kept frame is found under the id and hash it was kept with. */
void test_find_finds_a_kept_frame(void)
{
    FrameIndex index;
    fill(&index);

    int result = frame_index_find(&index, (FrameKey){.id = 12, .hash = 0x102});

    TEST_ASSERT_EQUAL_INT(2, result);
}

/**
 * @brief A frame an update gave a new id is still found by its hash. An update that adds a frame
 * renumbers the ones after it, and matching on the id would fetch every one of them again.
 */
void test_find_finds_a_kept_frame_under_a_new_id(void)
{
    FrameIndex index;
    fill(&index);

    int result = frame_index_find(&index, (FrameKey){.id = 13, .hash = 0x102});

    TEST_ASSERT_EQUAL_INT(2, result);
}

/**
 * @brief A reset after the slot is marked empty and before the commit leaves no frame behind.
 *
 * The table saved before the first chunk marks the slot empty, so whatever chunks made it to flash
 * are never drawn, and the frame that was in the slot before is not drawn over its new chunks either.
 */
void test_a_reset_before_the_commit_reads_as_empty(void)
{
    FrameIndex index;
    fill(&index);
    frame_index_begin(&index, 2, (FrameKey){.id = 40, .hash = 0x400}, 900);
    uint8_t saved[FRAME_INDEX_BYTES];
    frame_index_write(&index, saved);
    FrameIndex after_reset;

    frame_index_read(&after_reset, saved, sizeof(saved));

    TEST_ASSERT_EQUAL_INT(-1, frame_index_find(&after_reset, (FrameKey){.id = 40, .hash = 0x400}));
    TEST_ASSERT_EQUAL_INT(-1, frame_index_find(&after_reset, (FrameKey){.id = 12, .hash = 0x102}));
}

/** @brief Once committed and saved, a frame reads back after a reset. */
void test_a_committed_frame_survives_a_reset(void)
{
    FrameIndex index;
    fill(&index);
    frame_index_begin(&index, 2, (FrameKey){.id = 40, .hash = 0x400}, 900);
    frame_index_commit(&index, 2);
    uint8_t saved[FRAME_INDEX_BYTES];
    frame_index_write(&index, saved);
    FrameIndex after_reset;

    frame_index_read(&after_reset, saved, sizeof(saved));

    TEST_ASSERT_EQUAL_INT(2, frame_index_find(&after_reset, (FrameKey){.id = 40, .hash = 0x400}));
}

/** @brief A table saved under another layout version is read as empty rather than trusted. */
void test_read_refuses_another_version(void)
{
    FrameIndex index;
    fill(&index);
    uint8_t saved[FRAME_INDEX_BYTES];
    frame_index_write(&index, saved);
    saved[0] = FRAME_INDEX_VERSION + 1;

    bool result = frame_index_read(&index, saved, sizeof(saved));

    TEST_ASSERT_FALSE(result);
    TEST_ASSERT_EQUAL_INT(-1, frame_index_find(&index, (FrameKey){.id = 10, .hash = 0x100}));
}

/** @brief With every slot full, the oldest frame the face does not need goes, not a needed one. */
void test_pick_never_pushes_out_a_needed_frame(void)
{
    FrameIndex index;
    fill(&index);
    FrameKey needed[] = {{.id = 10, .hash = 0x100}, {.id = 11, .hash = 0x101}};

    int result = frame_index_pick(&index, needed, 2);

    TEST_ASSERT_EQUAL_INT(2, result);
}

/** @brief An empty slot is taken before any kept frame is pushed out. */
void test_pick_takes_an_empty_slot_first(void)
{
    FrameIndex index;
    fill(&index);
    frame_index_clear(&index, 4);

    int result = frame_index_pick(&index, NULL, 0);

    TEST_ASSERT_EQUAL_INT(4, result);
}

/** @brief With every slot holding a needed frame there is nowhere to go, and nothing is pushed out. */
void test_pick_finds_nothing_when_every_frame_is_needed(void)
{
    FrameIndex index;
    fill(&index);
    FrameKey needed[] = {{.id = 10, .hash = 0x100}, {.id = 11, .hash = 0x101}, {.id = 12, .hash = 0x102},
                         {.id = 13, .hash = 0x103}, {.id = 14, .hash = 0x104}, {.id = 15, .hash = 0x105}};

    int result = frame_index_pick(&index, needed, 6);

    TEST_ASSERT_EQUAL_INT(-1, result);
}

/** @brief The oldest frame is still the oldest once the write count wraps past 65535. */
void test_pick_finds_the_oldest_across_the_count_wrapping(void)
{
    FrameIndex index;
    fill(&index);
    index.seq = 65533;

    // written again in slot order, slot 0 at 65534 and slot 5 at 3, after the count wrapped
    for (int slot = 0; slot < FRAME_CACHE_SLOTS; slot++)
    {
        frame_index_commit(&index, slot);
    }

    int result = frame_index_pick(&index, NULL, 0);

    TEST_ASSERT_EQUAL_INT(0, result);
}

/** @brief The next chunk of the frame coming in is written. */
void test_transfer_writes_the_next_chunk(void)
{
    FrameTransfer transfer = {.active = true, .slot = 1, .id = 7, .hash = 9, .total = 3000, .next = 2048};
    FrameChunk chunk = {.id = 7, .hash = 9, .total = 3000, .offset = 2048, .length = 952};

    FrameChunkStep result = frame_transfer_step(&transfer, &chunk);

    TEST_ASSERT_EQUAL_INT(FRAME_CHUNK_WRITE, result);
}

/** @brief A chunk sent again after a lost ack is skipped, so it costs no flash write. */
void test_transfer_skips_a_chunk_sent_again(void)
{
    FrameTransfer transfer = {.active = true, .slot = 1, .id = 7, .hash = 9, .total = 3000, .next = 2048};
    FrameChunk chunk = {.id = 7, .hash = 9, .total = 3000, .offset = 0, .length = 2048};

    FrameChunkStep result = frame_transfer_step(&transfer, &chunk);

    TEST_ASSERT_EQUAL_INT(FRAME_CHUNK_SKIP, result);
}

/** @brief A gap means a chunk went missing, so the write is dropped and the watch asks again. */
void test_transfer_refuses_a_gap(void)
{
    FrameTransfer transfer = {.active = true, .slot = 1, .id = 7, .hash = 9, .total = 6000, .next = 2048};
    FrameChunk chunk = {.id = 7, .hash = 9, .total = 6000, .offset = 4096, .length = 1904};

    FrameChunkStep result = frame_transfer_step(&transfer, &chunk);

    TEST_ASSERT_EQUAL_INT(FRAME_CHUNK_REFUSE, result);
}

/** @brief A later chunk of a frame that never started is refused, since its start is not on flash. */
void test_transfer_refuses_a_chunk_with_no_start(void)
{
    FrameTransfer transfer = {0};
    FrameChunk chunk = {.id = 7, .hash = 9, .total = 3000, .offset = 2048, .length = 952};

    FrameChunkStep result = frame_transfer_step(&transfer, &chunk);

    TEST_ASSERT_EQUAL_INT(FRAME_CHUNK_REFUSE, result);
}

/** @brief Another frame's first chunk starts over, which is how a new request takes over the link. */
void test_transfer_starts_over_on_another_frame(void)
{
    FrameTransfer transfer = {.active = true, .slot = 1, .id = 7, .hash = 9, .total = 3000, .next = 2048};
    FrameChunk chunk = {.id = 8, .hash = 5, .total = 700, .offset = 0, .length = 700};

    FrameChunkStep result = frame_transfer_step(&transfer, &chunk);

    TEST_ASSERT_EQUAL_INT(FRAME_CHUNK_START, result);
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_find_counts_a_stale_hash_as_a_miss);
    RUN_TEST(test_find_finds_a_kept_frame);
    RUN_TEST(test_find_finds_a_kept_frame_under_a_new_id);
    RUN_TEST(test_a_reset_before_the_commit_reads_as_empty);
    RUN_TEST(test_a_committed_frame_survives_a_reset);
    RUN_TEST(test_read_refuses_another_version);
    RUN_TEST(test_pick_never_pushes_out_a_needed_frame);
    RUN_TEST(test_pick_takes_an_empty_slot_first);
    RUN_TEST(test_pick_finds_nothing_when_every_frame_is_needed);
    RUN_TEST(test_pick_finds_the_oldest_across_the_count_wrapping);
    RUN_TEST(test_transfer_writes_the_next_chunk);
    RUN_TEST(test_transfer_skips_a_chunk_sent_again);
    RUN_TEST(test_transfer_refuses_a_gap);
    RUN_TEST(test_transfer_refuses_a_chunk_with_no_start);
    RUN_TEST(test_transfer_starts_over_on_another_frame);
    return UNITY_END();
}
