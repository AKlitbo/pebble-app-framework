# The Crypto Store

The crypto store puts up to four crypto pairs on the watch: each pair, its last price, and the day's change in percent. Only a Pebble app plugin serves crypto, such as Stocks + Crypto, which keeps the wearer's pairs in its own settings in the Pebble app. The phone reads the plugin's `finance/crypto` item and sends one small packed strip. The watch keeps that strip, saves it to flash, and tells the phone when the face stops showing it.

The watch side lives in [`crypto_store.h`](../../src/c/pebble/io/stores/crypto_store.h) and [`crypto_store.c`](../../src/c/pebble/io/stores/crypto_store.c). Both it and [the stock store](stock-store.md) are thin wrappers round the strip of quotes in [`quote_store.c`](../../src/c/pebble/io/stores/quote_store.c), so the keeping, the saving, and the polling are written once. The phone side is [`ts/crypto/feature.ts`](../../src/ts/crypto/feature.ts), with the plugin code in [`crypto.ts`](../../src/ts/plugin-sources/crypto.ts) under `src/ts/plugin-sources/`.

## Setting It Up

On the phone, the face sets `PLUGIN_CRYPTO` in its appinfo's `defines` and lists the feature in `startPebbleApp`:

```json
"defines": {
  "PLUGIN_CRYPTO": 1
}
```

```ts
app.startPebbleApp({ clayConfig, features: [crypto] });
```

The define brings `CRYPTO_STRIP` and `CRYPTO_REQUEST`, and the build adds them to the face's message keys. A new key needs a `--clean` build. The build refuses either key without the define, since only the plugin fills them, and the watch build stops on one without the other. Crypto has no provider of its own, so the feature carries no provider code, and its `providers` list, if the face gives one, can only be `["plugin"]`.

On the watch, the face starts the store and subscribes its redraw:

```c
crypto_store_init((CryptoConfig){.live = true, .poll_min = 60, .persist_key = CRYPTO_KEY}, NULL);
crypto_store_subscribe(redraw);
```

`live`, `poll_min`, and `persist_key` mean the same as for every store, as [How the Stores Work](stores.md#the-shape-every-store-takes) covers, and a `CryptoSeed` pins a fixed strip for screenshots. The plugin sends on every change by itself, so `poll_min` is only a long fallback, and an hour is plenty.

## What the Watch Holds

The strip is the stock store's: a count and up to four `StockSlot`s, each with a label of up to 11 characters, the price, the change in hundredths of a percent, an `ok` flag, and `places`. A crypto price goes over with as many decimal places as it needs, so `price_cents` holds the price times ten to `places`. A coin under a dollar comes with 8 places, so one worth a fraction of a cent reads as more than 0.00, and one of a dollar or more comes in cents. `fmt_scaled` prints it, trimmed to the width the panel has:

```c
const StockSlot *slot = crypto_store_slot(0);
char price[16];

if (slot && slot->ok)
{
    fmt_scaled(price, sizeof(price), slot->price_cents, slot->places, 7); // 1234 at 8 places reads "0.00001"
}
```

`crypto_store_slot` returns `NULL` past the filled count, and `crypto_store_age_s` gives the seconds since the last strip arrived, or -1 for none. A panel that draws stocks can draw crypto with the same code, since both stores hand back the same slot.

**Status Words in Place of a Pair.** A failed quote carries a status word in its label with `ok` false, as a stock quote does. The phone sends `NO PLUGIN` in the first slot while nothing on the phone serves crypto, and `NO ACCESS` while the Pebble app refuses the subscription. A pair the plugin has no price for keeps its slot with the plugin's own status word, such as `RATE LIMIT`, or `NO DATA` when it sends none.

## From the Plugin to the Strip

Stocks + Crypto serves one instance per pair under `finance/crypto`, with the same properties its stock instances carry, so the phone reads them with the stocks' own mapping in [`quotes.ts`](../../src/ts/plugin-sources/quotes.ts). The strip takes the first four pairs in the plugin's order. The plugin sends the whole price as a `numericValue` beside text cut to cents, and the number wins, so a coin under a cent keeps its digits.

The phone packs the strip as the stock strip with each quote's places in it, as [The Message Formats](message-formats.md#the-watchlist) covers. The packer works the places out from the price: 2 for a dollar or more, and 8 below that, dropping places until the price fits the four bytes it rides in.

**Only While the Watch Asks.** A plugin sends on every change, so a subscription nobody reads would wake the watch for each one. The store asks with `CRYPTO_REQUEST` set to 1 shortly after a live start, even with polling off, and the phone subscribes. A reconfigure that lands before that ask goes keeps it waiting rather than cancelling it. A store started with `live` false sends it set to 0 shortly after launch, through `appmessage_release_crypto`, and a reconfigure that switches a live store off sends it at once. The phone then ends its subscription. Start the store live only while a crypto panel is on the wearer's layout. The phone keeps the watch's last answer, so after its own restart it subscribes again unless the watch last said it shows no crypto, as [The Phone and Music Stores](phone-and-music-stores.md#setting-them-up) covers for the same ask and release.

**What Reaches the Watch.** The phone sends each update through a sender that skips one the watch already holds, so an unchanged update wakes nothing. A watch ask gets the last update, or with nothing kept, the status the last error calls for. An ask before the first update while a plugin may still answer gets nothing, so the watch keeps the pairs it restored rather than blanking them for an offline phone or a slow plugin.

## On the Settings Page

Crypto has no choice to make, so the page shows notes only, at the foot of the page or under a row the face marks with `pluginSourceRows: 'crypto'`. They say where the pairs come from, or how to get a crypto plugin while the phone has none, and a face can give its own wording for them under `crypto` in `pluginTexts`. The supported plugins panel lists the crypto plugins under a Crypto heading, as [Pebble App Plugins](plugin-sources.md#the-supported-plugins-panel) covers.

## On the Watch

**Saved to Flash.** The store saves the whole strip and the time it arrived to the face's persist key, under its own tag, and a relaunch shows the last strip straight away. The restore pins a count above four to an empty list, empties a strip with a slot whose places are past `STOCK_PLACES_MAX`, and gives every label a closing zero, so a damaged copy cannot send a panel past the end of the slots or print a price off by a power of ten.

**After a Lost Connection.** When the phone comes back, a live store asks again whatever the age of its strip, as the phone store does. The ask is what the phone subscribes on, so an ask lost on the way, which a store with polling off would never send again, is made good on the next return. The phone only resends what it holds, so the ask costs no provider call.

**Seeded for Screenshots.** The dev plugin seeds the store from `stores.crypto` in `paf.dev.config.json`, each quote as `{ "symbol": "SHIB", "price": 0.00001234, "change": -1.5 }`, with the places the phone would give it, as [The Dev Plugin](dev-plugin.md) covers.
