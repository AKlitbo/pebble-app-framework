# Words on a Curve

On a round watch, a label can follow the edge of the screen. The SDK only draws text level, so the framework draws these words itself from the font's letter outlines. A face names the font, the text, and a place on the curve, and gets smooth letters that turn with it. Each word is worked out once into a small picture and copied to the screen after that, so a label that never changes costs next to nothing on a repaint.

The drawing is in [`ring_words.h`](../../src/c/pebble/ui/ring_words.h) and [`ring_words.c`](../../src/c/pebble/ui/ring_words.c), and the placing and filling of a letter in [`ring_letter.h`](../../src/c/core/ui/ring_letter.h) and [`ring_letter.c`](../../src/c/core/ui/ring_letter.c). The outlines are packed by [`generate-ring-letters.ts`](../../src/tools/ring-letters/generate-ring-letters.ts).

## Packing a Font

A face lists each resource to pack and the font it comes from in `resources/ring-letters.json`, both as paths from `resources/`:

```json
{
  "data/ring-letters.g.bin": "fonts/MyFont-Regular.ttf"
}
```

`paf gen <face> ring-letters` writes the files, and the face adds each one to its appinfo's media as a raw resource:

```json
{ "type": "raw", "name": "RING_LETTERS", "file": "data/ring-letters.g.bin", "targetPlatforms": ["gabbro"] }
```

The files are committed, and `paf check` reports one that no longer matches its font.

**Space to Z.** A pack holds the characters from space to `Z`, which covers capitals, digits, and most punctuation. A word is written in capitals, and a character past `Z` is left out of it. A font comes to about 1.5 to 7 KB.

**TrueType Only.** The generator reads the outlines straight from the font file's `glyf` table, so it refuses an `.otf` with PostScript outlines. A variable font packs at its default weight.

## Drawing a Word

The face keeps one `RingWord` for each place that shows a word, zeroed to start with, and draws through it:

```c
static RingWord s_title;

RingPlace place = {.degrees = 270, .radius = 1200, .size = 13};
ring_word_draw(ctx, &s_title, RESOURCE_ID_RING_LETTERS, "WEATHER", place, GColorWhite);
```

**Where It Goes.** `degrees` is the middle of the word, clockwise from three o'clock, so 270 is the top of the screen. `radius` runs from the middle of the screen to the middle of the capitals, in tenths of a pixel. In the lower half of the screen the letters' feet point outward, so a word there still reads from left to right.

**Thin Strokes.** A stroke thinner than a pixel never fills one, so it comes out paler than the ink. `bold` counts a partly covered pixel for more, which brings a light font back up to full strength.

**Measuring.** `ring_word_length` gives a text's length along the curve in pixels. A face uses it to pick a `size` that fits the room it has, since the word is drawn at the size it is given and runs over past that, or to draw a block behind the word.

**Straight to the Screen.** The word is blended into the frame buffer, with its edges mixed into whatever is already there. So the face draws the background first, and the word is not cut to the layer that draws it.

## The Kept Picture

A word's picture holds four levels for each pixel, four pixels to a byte, in a box around the word. A ten letter label at size 13 takes under 1 KB of heap. It is made again only when the text, the font, or the place changes.

**When the Heap Is Short.** `ring_word_draw` leaves out a letter that finds no room, and the rest still draw. It tries the word again ten paints later, rather than on every one, since each try reads every letter from flash.

`ring_word_free` gives the picture back, for a change of layout and for closing the face.
