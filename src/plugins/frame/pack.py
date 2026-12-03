# packs frame PNGs the way the SDK packs a bitmap resource, so the bytes the phone serves are the same
# bytes the watch would hold in its resource pack. run it with the pebble-tool python in WSL
#
#   python3 pack.py <sdk common tools folder> <jobs.json>
#
# generate-served.ts runs it. a source with more than 16 colours is left unpacked, which the generator
# reports, since past 4 bits a frame packs at 8 and doubles what the watch holds once it is decoded
#
# jobs.json is a list of [source png, packed png] pairs. each source is packed at the smallest palette
# that holds its colours, as the SDK's bitmap generator does for a "bitmap" resource with no memory
# format. that generator stores a png as convert_png_to_pebble_png_bytes leaves it, and only its "png"
# type runs the optimizer on top, so this leaves the optimizer out too
import json
import sys


def main():
    tools, jobs_file = sys.argv[1], sys.argv[2]
    sys.path.insert(0, tools)

    import png2pblpng

    palette = png2pblpng.get_ideal_palette(is_color=True)

    with open(jobs_file) as handle:
        jobs = json.load(handle)

    for source, packed in jobs:
        _, _, bitdepth, _ = png2pblpng.get_palette_for_png(source, palette, png2pblpng.DEFAULT_COLOR_REDUCTION)

        # past 4 bits a frame packs at 8, which doubles what the watch holds once it is decoded
        if bitdepth > 4:
            continue

        data = png2pblpng.convert_png_to_pebble_png_bytes(source, palette, bitdepth=bitdepth)

        with open(packed, "wb") as handle:
            handle.write(bytes(data))


if __name__ == "__main__":
    main()
