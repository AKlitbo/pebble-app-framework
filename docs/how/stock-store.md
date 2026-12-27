# The Stock Store

The stock store puts a watchlist of up to four quotes on the watch: each ticker, its last price, and the day's change in percent. Only a Pebble app plugin serves the quotes, such as Pebble's own Stocks plugin or Stocks + Crypto, which keeps the wearer's tickers in its own settings in the Pebble app. The phone reads the plugin's `finance/stock` item and sends one small packed strip. The watch keeps that strip, saves it to flash, and tells the phone when the face stops showing it.

The watch side lives in [`stock_store.h`](../../src/c/pebble/io/stores/stock_store.h) and [`stock_store.c`](../../src/c/pebble/io/stores/stock_store.c), which hands the keeping, saving, and polling to the strip of quotes in [`quote_store.c`](../../src/c/pebble/io/stores/quote_store.c) that [the crypto store](crypto-store.md) shares, and [`stock_wire.c`](../../src/c/core/wire/stock_wire.c) unpacks the strip. The phone side is [`ts/stock/feature.ts`](../../src/ts/stock/feature.ts), with the plugin code in [`stocks.ts`](../../src/ts/plugin-sources/stocks.ts) under `src/ts/plugin-sources/`. The polling deadlines, the tag byte on the saved copy, and the save that skips an unchanged strip are shared with the other stores and covered in [How the Stores Work](stores.md).

## Setting It Up

On the phone, the face sets `PLUGIN_STOCKS` in its appinfo's `defines` and lists the feature in `startPebbleApp`:

```json
"defines": {
  "PLUGIN_STOCKS": 1
}
```

```ts
app.startPebbleApp({ clayConfig, features: [stocks] });
```

The define brings `STOCK_STRIP` and `STOCK_REQUEST`, and the build adds them to the face's message keys. A sandbox whose keys change builds clean on its own. The build refuses either key without the define, since only the plugin fills them, and the watch build stops on one without the other. The quotes come only from a plugin, so the feature carries no provider code, and its `providers` list, if the face gives one, can only be `["plugin"]`. The build refuses `STOCK_PROVIDER`, `STOCK_API_KEY`, `STOCK_SYMBOLS`, and `STOCK_PAID_PLAN`, since the framework reads none of them.

On the watch, the face starts the store and subscribes its redraw:

```c
stock_store_init((StockConfig){.live = true, .poll_min = 60, .persist_key = STOCK_KEY}, NULL);
stock_store_subscribe(redraw);
```

`live`, `poll_min`, and `persist_key` mean the same as for every store, as [How the Stores Work](stores.md#the-shape-every-store-takes) covers, and a `StockSeed` pins a fixed strip for screenshots. A store started with `live` false keeps that strip, even one the face started live before. The plugin sends on every change by itself, so `poll_min` is only a long fallback, and an hour is plenty.

## What the Watch Holds

The strip is a count and up to four slots. Each slot carries a label of up to 11 characters, the price in cents, the change in hundredths of a percent, an `ok` flag, and `places`, the decimal places the price is scaled by. A stock quote's `places` is always 2, so `price_cents` holds cents. The crypto store's slots are the same `StockSlot`, with as many places as each price needs, so one panel's code can draw both, printing the price with `fmt_scaled` at the slot's places, as [Fitting Text](fitting-text.md#printing-numbers) covers. Whole numbers keep floats off the watch, and the framework's formatters turn them back into text:

```c
const StockSlot *slot = stock_store_slot(0);
char price[16];
char change[16];

if (!slot)
{
    // nothing has arrived yet, or the plugin holds no tickers
}
else if (slot->ok)
{
    fmt_hundredths(price, sizeof(price), slot->price_cents);  // 26174 reads "261.74"
    fmt_pct_signed(change, sizeof(change), slot->change_pct); // 125 reads "+1.25%"
}
else
{
    // slot->symbol holds a status word, such as "RATE LIMIT"
}
```

`stock_store_slot` returns `NULL` past the filled count, so a panel never reads a slot that holds nothing.

**Status Words in Place of a Ticker.** A failed quote carries a status word in its label with `ok` false. The phone sends `NO PLUGIN` in the first slot while nothing on the phone serves the quotes, and `NO ACCESS` while the Pebble app refuses the subscription. A ticker the plugin has no price for keeps its slot with the plugin's own status word, such as `RATE LIMIT`, or `NO DATA` when it sends none. The longest status the label holds sets its width of 11 characters.

**The Limits of the Numbers.** The change rides in 16 bits, so a move past 327.67 percent either way reads as exactly that rather than wrapping, as [The Message Formats](message-formats.md#the-watchlist) covers. Only the percent change is sent, not the change in dollars.

## From the Plugin to the Strip

A stock plugin serves one instance per ticker under `finance/stock`. The mapping is in [`quotes.ts`](../../src/ts/plugin-sources/quotes.ts), which the crypto kind shares. The plugin needs no permission, and the face asks for no stock site.

**Reading Each Quote.** Pebble's Stocks sends `ticker`, `name`, `price`, `day_change`, and `day_change_percent` as text, such as `$187.42`, `-$1.20`, `+0.52%`, or `CHF 98.10`. The phone reads the first number in each text, with a thousands comma as part of it and a minus before the currency as the sign, so the long price `$187.42  +0.52%` reads as 187.42. A plugin app built on the framework also sends a `numericValue` beside each, and its `currency`, `updated`, and `status`, and the phone reads the number first. A plugin that sends no percent has it worked out from the change and the price.

**The Plugin's Tickers.** The strip takes the first four tickers in the plugin's order. The first update with no tickers since the phone subscribed, or since an error cleared the strip, sends a strip with a count of zero. An update with no tickers after one with quotes sends nothing, since Pebble's Stocks drops every ticker it could not fetch and an offline phone answers with none, so the watch keeps its last quotes. The cost is that a wearer who takes every ticker out of the plugin keeps the old quotes on the watch until the phone code next starts. Either way the settings page shows a note saying the phone may have been offline, or the plugin may have no tickers set up.

**Labels Go Over as Plain ASCII.** The phone flattens each label to the characters the watch fonts carry, as [The Message Formats](message-formats.md#text-on-the-way-over) covers, and cuts it to 11 characters.

**A Bad Strip Changes Nothing.** `stock_wire_decode` refuses the whole of a message cut short, and the store keeps the strip it had, so it never shows half a watchlist.

**One Redraw per Strip.** A strip that reads clean replaces the whole watchlist at once, and the face redraws once for it.

**Only While the Watch Asks.** A plugin sends on every quote, so a subscription nobody reads would wake the watch for each one. The store asks with `STOCK_REQUEST` set to 1 shortly after a live start, even with polling off, and the phone subscribes. A store started with `live` false sends it set to 0 shortly after launch, through `appmessage_release_stock`, and a reconfigure that switches a live store off sends it at once. The phone then ends its subscription. It keeps the last answer under a `pf-wanted-` key in `localStorage`, so a restart of the phone code subscribes on ready unless the watch last said 0. Start the store live only while a stock panel is on the wearer's layout.

**What Reaches the Watch.** The phone sends each update through a sender that skips one the watch already holds, so an unchanged update wakes nothing. A watch ask resends the quotes the watch was last sent. An error while an update is kept leaves the watch its quotes. With no update kept, an error sends its status word, and an ask gets the status the last error calls for, or `NO PLUGIN` while nothing on the phone serves the quotes. An ask before the first update while a plugin may still answer gets nothing, so the watch keeps the quotes it restored rather than blanking them for an offline phone or a slow plugin.

## On the Settings Page

Stocks have no choice to make, so the page shows notes only, at the foot of the page or under a row the face marks with `pluginSourceRows: 'stocks'`. They say where the quotes come from, or how to get a stock plugin while the phone has none, since the Pebble app has none built in. A face can give its own wording for them under `stocks` in `pluginTexts`. The supported plugins panel lists the stock plugins under a Stocks heading, as [Pebble App Plugins](plugin-sources.md#the-supported-plugins-panel) covers.

## On the Watch

**After a Lost Connection.** When the phone comes back, a live store asks again whatever the age of its strip, as the phone store does. The ask is what the phone subscribes on, so an ask lost on the way, which a store with polling off would never send again, is made good on the next return. The phone only resends what it holds, so the ask costs no provider call.

**Saved to Flash.** The store saves the whole strip and the time it arrived to the face's persist key, and a relaunch shows the last strip straight away. The restore pins a count above four to an empty list, reads every slot at 2 places, since a strip a face saved with framework 7.3.0 or older holds 0 there, and gives every label a closing zero, so a damaged copy cannot send a panel past the end of the slots. A failed write waits for the next strip that differs, for the reason in [How the Stores Work](stores.md#skipping-unchanged-writes).

**How Old It Is.** `stock_store_age_s` gives the seconds since the last strip arrived, or -1 for none.
