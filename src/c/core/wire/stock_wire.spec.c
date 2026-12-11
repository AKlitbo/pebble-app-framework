/**
 * @file stock_wire.spec.c
 * @brief Host tests for unpacking the watchlist off the wire.
 *
 * Untrusted bytes going into fixed buffers, with every length being the phone's word rather than
 * ours. The things worth pinning: a count past the array is pinned, a symbol reaching past the
 * message is refused, an over-long symbol is cut but still stepped over whole, and a message that
 * stops halfway leaves the caller's quotes alone instead of half replacing them. The crypto strip
 * carries each quote's places too, so a strip with them has to read its extra byte, refuse places
 * past the cap, and a strip without them has to read at 2.
 */
#include "unity.h"

#include "pack_le.h"
#include "wire/stock_wire.h"

#include <string.h>

void setUp(void) {}
void tearDown(void) {}

// build one wire slot: [ok][price int32 LE][pct int16 LE][symLen][sym bytes]
static uint16_t put_slot(uint8_t *buffer, uint16_t offset, bool ok, int32_t price, int16_t pct,
                         const char *symbol)
{
    offset = put_u8(buffer, offset, ok ? 1 : 0);
    offset = put_i32_le(buffer, offset, price);
    offset = put_i16_le(buffer, offset, pct);
    return put_text(buffer, offset, symbol);
}

// build one wire slot with its places: [ok][places][price int32 LE][pct int16 LE][symLen][sym bytes]
static uint16_t put_placed_slot(uint8_t *buffer, uint16_t offset, bool ok, uint8_t places, int32_t price,
                                int16_t pct, const char *symbol)
{
    offset = put_u8(buffer, offset, ok ? 1 : 0);
    offset = put_u8(buffer, offset, places);
    offset = put_i32_le(buffer, offset, price);
    offset = put_i16_le(buffer, offset, pct);
    return put_text(buffer, offset, symbol);
}

/** @brief A clean pair of quotes must unpack fully or the watchlist shows blanks. */
void test_reads_clean_quotes(void)
{
    uint8_t buffer[64];
    uint16_t len = 0;
    buffer[len++] = 2;
    len = put_slot(buffer, len, true, 15012, -125, "AAPL");
    len = put_slot(buffer, len, true, 9800, 340, "MSFT");

    StockStrip out;
    bool result = stock_wire_decode(buffer, len, false, &out);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_UINT8(2, out.count);
    TEST_ASSERT_EQUAL_STRING("AAPL", out.slot[0].symbol);
    TEST_ASSERT_EQUAL_INT(15012, out.slot[0].price_cents);
    TEST_ASSERT_EQUAL_INT(-125, out.slot[0].change_pct);
    TEST_ASSERT_TRUE(out.slot[0].ok);
    TEST_ASSERT_EQUAL_STRING("MSFT", out.slot[1].symbol);
    TEST_ASSERT_EQUAL_INT(340, out.slot[1].change_pct);
}

/** @brief A failed quote carries its status word where the ticker goes, and must read as not ok. */
void test_reads_a_failed_quote(void)
{
    uint8_t buffer[32];
    uint16_t len = 0;
    buffer[len++] = 1;
    len = put_slot(buffer, len, false, 0, 0, "RATE LIMIT");

    StockStrip out;
    bool result = stock_wire_decode(buffer, len, false, &out);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_FALSE(out.slot[0].ok);
    TEST_ASSERT_EQUAL_STRING("RATE LIMIT", out.slot[0].symbol);
}

/**
 * @brief A count past what the strip holds must be pinned to it.
 *
 * The buffer has to carry a full strip of real quotes to catch this. Stop the bytes short and the
 * reader refuses on the bounds check whether or not the count was pinned, which looks like a pass
 * and proves nothing.
 */
void test_pins_a_count_past_the_array(void)
{
    uint8_t buffer[128];
    uint16_t len = 0;
    buffer[len++] = 200;
    for (int i = 0; i < STOCK_SLOTS_MAX; i++)
    {
        char sym[8];
        snprintf(sym, sizeof(sym), "S%d", i);
        len = put_slot(buffer, len, true, 1000 + i, (int16_t)i, sym);
    }

    StockStrip out;
    bool result = stock_wire_decode(buffer, len, false, &out);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_UINT8(STOCK_SLOTS_MAX, out.count);
    TEST_ASSERT_EQUAL_STRING("S3", out.slot[STOCK_SLOTS_MAX - 1].symbol);
}

/**
 * @brief A message claiming more quotes than it carries is refused whole.
 *
 * This is the watch side of the sparse-round bug: the phone wrote a count of four and then only
 * managed two, so the walk runs out of bytes partway. Refusing the lot is what keeps a half strip
 * off the screen.
 */
void test_refuses_a_message_that_stops_mid_run(void)
{
    uint8_t buffer[64];
    uint16_t len = 0;
    buffer[len++] = 4;  // says four
    len = put_slot(buffer, len, true, 15012, -125, "AAPL");
    len = put_slot(buffer, len, true, 9800, 340, "MSFT");  // sends two

    StockStrip out;
    bool result = stock_wire_decode(buffer, len, false, &out);

    TEST_ASSERT_FALSE(result);
}

/** @brief A symbol reaching past the message is refused rather than read out of bounds. */
void test_refuses_a_symbol_past_the_message(void)
{
    uint8_t buffer[32];
    uint16_t len = 0;
    buffer[len++] = 1;
    buffer[len++] = 1;                        // ok
    for (int i = 0; i < 6; i++) { buffer[len++] = 0; }  // price + pct
    buffer[len++] = 40;                       // symLen lies: 40 bytes claimed
    buffer[len++] = 'A';
    buffer[len++] = 'B';

    StockStrip out;
    bool result = stock_wire_decode(buffer, len, false, &out);

    TEST_ASSERT_FALSE(result);
}

/**
 * @brief An over-long symbol is cut to fit but the walk still steps past all of it.
 *
 * Cutting the copy and the walk together is the trap: the walk has to move by what the phone said
 * the symbol was, not by what fit. Step short and the reader lands inside the tail of the symbol
 * it just read and takes the rest of it for the next quote.
 */
void test_cuts_an_overlong_symbol_but_steps_past_all_of_it(void)
{
    uint8_t buffer[64];
    uint16_t len = 0;
    buffer[len++] = 2;
    len = put_slot(buffer, len, true, 100, 0, "WAYTOOLONGTICKER");
    len = put_slot(buffer, len, true, 200, 0, "OK");

    StockStrip out;
    bool result = stock_wire_decode(buffer, len, false, &out);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_UINT(STOCK_SYMBOL_LEN - 1, strlen(out.slot[0].symbol));
    // the second quote only reads right if the walk stepped past the whole first symbol
    TEST_ASSERT_EQUAL_STRING("OK", out.slot[1].symbol);
    TEST_ASSERT_EQUAL_INT(200, out.slot[1].price_cents);
}

/** @brief A refused message must leave the caller's quotes untouched. */
void test_leaves_the_quotes_alone_when_it_refuses(void)
{
    StockStrip out = {0};
    out.count = 2;
    strcpy(out.slot[0].symbol, "KEEP");

    uint8_t buffer[4] = { 3, 0x01, 0x02, 0x03 };
    bool result = stock_wire_decode(buffer, sizeof(buffer), false, &out);

    TEST_ASSERT_FALSE(result);
    TEST_ASSERT_EQUAL_UINT8(2, out.count);
    TEST_ASSERT_EQUAL_STRING("KEEP", out.slot[0].symbol);
}

/** @brief A negative price must survive the trip, since a change can be negative too. */
void test_reads_a_negative_change(void)
{
    uint8_t buffer[32];
    uint16_t len = 0;
    buffer[len++] = 1;
    len = put_slot(buffer, len, true, 50, -4700, "X");

    StockStrip out;
    bool result = stock_wire_decode(buffer, len, false, &out);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_INT(-4700, out.slot[0].change_pct);
}

/** @brief An empty watchlist is a real reading: the phone saying nothing is configured. */
void test_reads_an_empty_watchlist(void)
{
    uint8_t buffer[1] = { 0 };

    StockStrip out;
    bool result = stock_wire_decode(buffer, sizeof(buffer), false, &out);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_UINT8(0, out.count);
}

/** @brief A stock strip carries no places, so every quote has to read at 2 or the price prints a hundred times off. */
void test_reads_a_strip_without_places_at_two(void)
{
    uint8_t buffer[32];
    uint16_t len = 0;
    buffer[len++] = 1;
    len = put_slot(buffer, len, true, 26174, 47, "AAPL");

    StockStrip out;
    bool result = stock_wire_decode(buffer, len, false, &out);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_UINT8(2, out.slot[0].places);
    TEST_ASSERT_EQUAL_INT(26174, out.slot[0].price_cents);
}

/**
 * @brief A strip with places reads each quote's own, and every field after it lands where it should.
 *
 * A coin worth a fraction of a cent rides at 8 places beside one in cents. Reading the places byte as
 * part of the price would shift the price, the change, and the symbol, and the walk would fall apart.
 */
void test_reads_a_strip_with_places(void)
{
    uint8_t buffer[64];
    uint16_t len = 0;
    buffer[len++] = 2;
    len = put_placed_slot(buffer, len, true, 8, 1234, -150, "SHIB");
    len = put_placed_slot(buffer, len, true, 2, 9812345, 210, "BTC");

    StockStrip out;
    bool result = stock_wire_decode(buffer, len, true, &out);

    TEST_ASSERT_TRUE(result);
    TEST_ASSERT_EQUAL_UINT8(2, out.count);
    TEST_ASSERT_EQUAL_UINT8(8, out.slot[0].places);
    TEST_ASSERT_EQUAL_INT(1234, out.slot[0].price_cents);
    TEST_ASSERT_EQUAL_INT(-150, out.slot[0].change_pct);
    TEST_ASSERT_EQUAL_STRING("SHIB", out.slot[0].symbol);
    TEST_ASSERT_EQUAL_UINT8(2, out.slot[1].places);
    TEST_ASSERT_EQUAL_INT(9812345, out.slot[1].price_cents);
    TEST_ASSERT_EQUAL_STRING("BTC", out.slot[1].symbol);
}

/** @brief Places past the cap would print a price no int can hold the scale of, so the whole strip is refused. */
void test_refuses_places_past_the_cap(void)
{
    uint8_t buffer[32];
    uint16_t len = 0;
    buffer[len++] = 1;
    len = put_placed_slot(buffer, len, true, STOCK_PLACES_MAX + 1, 1234, 0, "SHIB");

    StockStrip out = {0};
    bool result = stock_wire_decode(buffer, len, true, &out);

    TEST_ASSERT_FALSE(result);
    TEST_ASSERT_EQUAL_UINT8(0, out.count);
}

/** @brief A strip with places that stops after the places byte is refused rather than read past the end. */
void test_refuses_a_placed_slot_cut_short(void)
{
    uint8_t buffer[8] = { 1, 1, 8, 0xd2, 0x04, 0x00, 0x00, 0x00 };

    StockStrip out = {0};
    bool result = stock_wire_decode(buffer, sizeof(buffer), true, &out);

    TEST_ASSERT_FALSE(result);
}

int main(void)
{
    UNITY_BEGIN();

    RUN_TEST(test_reads_clean_quotes);
    RUN_TEST(test_reads_a_failed_quote);
    RUN_TEST(test_pins_a_count_past_the_array);
    RUN_TEST(test_refuses_a_message_that_stops_mid_run);
    RUN_TEST(test_refuses_a_symbol_past_the_message);
    RUN_TEST(test_cuts_an_overlong_symbol_but_steps_past_all_of_it);
    RUN_TEST(test_leaves_the_quotes_alone_when_it_refuses);
    RUN_TEST(test_reads_a_negative_change);
    RUN_TEST(test_reads_an_empty_watchlist);
    RUN_TEST(test_reads_a_strip_without_places_at_two);
    RUN_TEST(test_reads_a_strip_with_places);
    RUN_TEST(test_refuses_places_past_the_cap);
    RUN_TEST(test_refuses_a_placed_slot_cut_short);

    return UNITY_END();
}
