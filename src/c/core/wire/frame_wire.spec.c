/**
 * @file frame_wire.spec.c
 * @brief Specs for the frame messages and the frame hash.
 *
 * The phone packs these messages in TypeScript and the watch reads them here, and both compile on
 * their own, so only a spec notices one side moving a byte. The byte vectors below are the same ones
 * ts/pkjs/frames/wire.spec.ts checks the phone's side against. The guards matter as much as the
 * layout, since each chunk goes straight from the message into persist.
 */
#include <string.h>

#include "wire/frame_wire.h"
#include "unity.h"

void setUp(void)
{
}

void tearDown(void)
{
}

/** @brief The hash is plain FNV-1a, or the watch turns away every frame the phone hashed its way. */
void test_fnv1a_matches_the_published_value(void)
{
    const uint8_t text[] = "foobar";

    uint32_t result = frame_wire_fnv1a(FRAME_WIRE_FNV_START, text, 6);

    TEST_ASSERT_EQUAL_HEX32(0xbf9cf968, result);
}

/** @brief The cache hashes a frame a chunk at a time, which has to give the same hash as all at once. */
void test_fnv1a_carries_on_over_pieces(void)
{
    const uint8_t text[] = "foobar";
    uint32_t first = frame_wire_fnv1a(FRAME_WIRE_FNV_START, text, 3);

    uint32_t result = frame_wire_fnv1a(first, text + 3, 3);

    TEST_ASSERT_EQUAL_HEX32(0xbf9cf968, result);
}

/**
 * @brief A request lays out its header, then the wants, little-endian. The platform sits third, or a
 * round watch is sent the rectangular watch's frames.
 */
void test_write_request_lays_out_the_bytes(void)
{
    FrameKey want[] = {{.id = 7, .hash = 0x11223344}, {.id = 33, .hash = 0xAABBCCDD}};
    uint8_t out[FRAME_WIRE_REQUEST_MAX];
    const uint8_t expected[] = {1, 8, 6, 2, 7, 0, 0x44, 0x33, 0x22, 0x11, 33, 0, 0xDD, 0xCC, 0xBB, 0xAA};

    uint16_t result = frame_wire_write_request(out, 8, FRAME_PLATFORM_GABBRO, want, 2);

    TEST_ASSERT_EQUAL_UINT16(sizeof(expected), result);
    TEST_ASSERT_EQUAL_UINT8_ARRAY(expected, out, sizeof(expected));
}

/** @brief Wants past the cap are left off, so a request never outgrows the buffer it is written into. */
void test_write_request_leaves_off_wants_past_the_cap(void)
{
    FrameKey want[5] = {{.id = 1}, {.id = 2}, {.id = 3}, {.id = 4}, {.id = 5}};
    uint8_t out[FRAME_WIRE_REQUEST_MAX];

    uint16_t result = frame_wire_write_request(out, 8, FRAME_PLATFORM_EMERY, want, 5);

    TEST_ASSERT_EQUAL_UINT16(FRAME_WIRE_REQUEST_HEADER + 3 * 6, result);
    TEST_ASSERT_EQUAL_UINT8(3, out[3]);
}

/** @brief The last chunk of a frame reads with every field in its place. */
void test_read_chunk_reads_the_last_chunk(void)
{
    const uint8_t message[] = {1, 0, 0x07, 0x01, 0x44, 0x33, 0x22, 0x11, 0x03, 0x02, 0x00, 0x02, 9, 8, 7};
    FrameChunk chunk;

    bool result = frame_wire_read_chunk(message, sizeof(message), FRAME_WIRE_FRAME_MAX, &chunk);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_UINT16(263, chunk.id);
    TEST_ASSERT_EQUAL_HEX32(0x11223344, chunk.hash);
    TEST_ASSERT_EQUAL_UINT16(515, chunk.total);
    TEST_ASSERT_EQUAL_UINT16(512, chunk.offset);
    TEST_ASSERT_EQUAL_UINT16(3, chunk.length);
    TEST_ASSERT_EQUAL_UINT8(9, chunk.payload[0]);
}

/** @brief A message too short to hold the header is turned away rather than read past its end. */
void test_read_chunk_refuses_a_short_message(void)
{
    const uint8_t message[] = {1, 0, 0x07, 0x01, 0x44, 0x33, 0x22, 0x11, 0x03, 0x02, 0x00};
    FrameChunk chunk;

    bool result = frame_wire_read_chunk(message, sizeof(message), FRAME_WIRE_FRAME_MAX, &chunk);

    TEST_ASSERT_FALSE(result);
}

/** @brief A message of another version is turned away, so a phone a release ahead writes nothing. */
void test_read_chunk_refuses_another_version(void)
{
    const uint8_t message[] = {2, 0, 0x07, 0x01, 0x44, 0x33, 0x22, 0x11, 0x03, 0x00, 0x00, 0x00, 9, 8, 7};
    FrameChunk chunk;

    bool result = frame_wire_read_chunk(message, sizeof(message), FRAME_WIRE_FRAME_MAX, &chunk);

    TEST_ASSERT_FALSE(result);
}

/** @brief A chunk reaching past its frame's end is turned away rather than written past the slot. */
void test_read_chunk_refuses_a_chunk_past_the_frame(void)
{
    const uint8_t message[] = {1, 0, 0x07, 0x01, 0x44, 0x33, 0x22, 0x11, 0x02, 0x02, 0x00, 0x02, 9, 8, 7};
    FrameChunk chunk;

    bool result = frame_wire_read_chunk(message, sizeof(message), FRAME_WIRE_FRAME_MAX, &chunk);

    TEST_ASSERT_FALSE(result);
}

/** @brief A chunk off a 256 byte step would land across two persist values, so it is turned away. */
void test_read_chunk_refuses_an_offset_off_a_unit(void)
{
    const uint8_t message[] = {1, 0, 0x07, 0x01, 0x44, 0x33, 0x22, 0x11, 0x03, 0x02, 0x64, 0x00, 9, 8, 7};
    FrameChunk chunk;

    bool result = frame_wire_read_chunk(message, sizeof(message), FRAME_WIRE_FRAME_MAX, &chunk);

    TEST_ASSERT_FALSE(result);
}

/** @brief A chunk that stops short of the end has to be whole units, or the next one starts off a unit. */
void test_read_chunk_refuses_a_middle_chunk_of_part_units(void)
{
    uint8_t message[FRAME_WIRE_HEADER + 300] = {1, 0, 0x07, 0x01, 0x44, 0x33, 0x22, 0x11, 0xE8, 0x03, 0x00, 0x00};
    FrameChunk chunk;

    bool result = frame_wire_read_chunk(message, sizeof(message), FRAME_WIRE_FRAME_MAX, &chunk);

    TEST_ASSERT_FALSE(result);
}

/** @brief A frame bigger than a cache slot is turned away, since the watch has nowhere to keep it. */
void test_read_chunk_refuses_a_frame_bigger_than_a_slot(void)
{
    const uint8_t message[] = {1, 0, 0x07, 0x01, 0x44, 0x33, 0x22, 0x11, 0x28, 0x23, 0x00, 0x00, 9, 8, 7};
    FrameChunk chunk;

    bool result = frame_wire_read_chunk(message, sizeof(message), FRAME_WIRE_FRAME_MAX, &chunk);

    TEST_ASSERT_FALSE(result);
}

/** @brief A not-available reply carries no payload and still reads, so the watch stops asking for it. */
void test_read_chunk_takes_a_not_available_reply(void)
{
    const uint8_t message[] = {1, 1, 0x07, 0x01, 0x44, 0x33, 0x22, 0x11, 0, 0, 0, 0};
    FrameChunk chunk;

    bool result = frame_wire_read_chunk(message, sizeof(message), FRAME_WIRE_FRAME_MAX, &chunk);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_UINT8(FRAME_WIRE_NOT_AVAILABLE, chunk.flags);
    TEST_ASSERT_EQUAL_UINT16(263, chunk.id);
}

/** @brief The 4 KB inbox asks for the 3 KB cap, which takes the largest frame in one message. */
void test_budget_caps_a_big_inbox(void)
{
    uint8_t result = frame_wire_budget(4096);

    TEST_ASSERT_EQUAL_UINT8(12, result);
}

/** @brief A phone without 8K messages leaves a 2026 byte inbox, which takes 7 units and no more. */
void test_budget_fits_the_small_inbox(void)
{
    uint8_t result = frame_wire_budget(2026);

    TEST_ASSERT_EQUAL_UINT8(7, result);
}

int main(void)
{
    UNITY_BEGIN();
    RUN_TEST(test_fnv1a_matches_the_published_value);
    RUN_TEST(test_fnv1a_carries_on_over_pieces);
    RUN_TEST(test_write_request_lays_out_the_bytes);
    RUN_TEST(test_write_request_leaves_off_wants_past_the_cap);
    RUN_TEST(test_read_chunk_reads_the_last_chunk);
    RUN_TEST(test_read_chunk_refuses_a_short_message);
    RUN_TEST(test_read_chunk_refuses_another_version);
    RUN_TEST(test_read_chunk_refuses_a_chunk_past_the_frame);
    RUN_TEST(test_read_chunk_refuses_an_offset_off_a_unit);
    RUN_TEST(test_read_chunk_refuses_a_middle_chunk_of_part_units);
    RUN_TEST(test_read_chunk_refuses_a_frame_bigger_than_a_slot);
    RUN_TEST(test_read_chunk_takes_a_not_available_reply);
    RUN_TEST(test_budget_caps_a_big_inbox);
    RUN_TEST(test_budget_fits_the_small_inbox);
    return UNITY_END();
}
