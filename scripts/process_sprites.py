"""Chroma-key magenta background and normalize single sprites or 3x4 directional RPG sprite sheets."""
import sys
from pathlib import Path
from PIL import Image


def remove_bg(img: Image.Image) -> Image.Image:
    img = img.convert("RGBA")
    px = img.load()
    w, h = img.size

    corners = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1]]
    bg_r = sum(c[0] for c in corners) // 4
    bg_g = sum(c[1] for c in corners) // 4
    bg_b = sum(c[2] for c in corners) // 4

    def is_bg(r, g, b):
        if (r > 180 and b > 150 and g < 110) and (r - g > 70 and b - g > 50):
            return True
        dist = abs(r - bg_r) + abs(g - bg_g) + abs(b - bg_b)
        return dist < 95

    visited = [[False] * w for _ in range(h)]
    stack = []
    for x in range(w):
        stack.append((x, 0))
        stack.append((x, h - 1))
    for y in range(h):
        stack.append((0, y))
        stack.append((w - 1, y))

    while stack:
        x, y = stack.pop()
        if x < 0 or y < 0 or x >= w or y >= h or visited[y][x]:
            continue
        r, g, b, a = px[x, y]
        if is_bg(r, g, b):
            visited[y][x] = True
            px[x, y] = (0, 0, 0, 0)
            stack.append((x + 1, y))
            stack.append((x - 1, y))
            stack.append((x, y + 1))
            stack.append((x, y - 1))

    # Defringe 1px magenta halo adjacent to transparent pixels
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a > 0 and r > 150 and b > 120 and g < 115 and (r - g > 50):
                if (
                    px[x - 1, y][3] == 0
                    or px[x + 1, y][3] == 0
                    or px[x, y - 1][3] == 0
                    or px[x, y + 1][3] == 0
                ):
                    px[x, y] = (0, 0, 0, 0)
    return img


def chroma_key_and_save(src_path: Path, dst_path: Path, target_size: int = 64):
    img = remove_bg(Image.open(src_path))
    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)
    cw, ch = img.size
    scale = min((target_size - 4) / max(cw, 1), (target_size - 4) / max(ch, 1))
    nw = max(1, int(round(cw * scale)))
    nh = max(1, int(round(ch * scale)))
    resized = img.resize((nw, nh), Image.Resampling.NEAREST)
    canvas = Image.new("RGBA", (target_size, target_size), (0, 0, 0, 0))
    ox = (target_size - nw) // 2
    oy = target_size - nh - 2
    canvas.paste(resized, (ox, oy), resized)
    dst_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(dst_path, "PNG")
    print(f"Processed {src_path.name} -> {dst_path} ({target_size}x{target_size})")


def process_3x4_sheet(src_path: Path, sheet_dst: Path, portrait_dst: Path = None, cell_size: int = 64):
    """Slices a 3-col x 4-row sprite sheet into an evenly aligned (3*cell_size x 4*cell_size) PNG."""
    img = remove_bg(Image.open(src_path))
    w, h = img.size
    cols, rows = 3, 4
    cell_w = w / cols
    cell_h = h / rows

    crops = []
    max_cw = 1
    max_ch = 1
    for r in range(rows):
        for c in range(cols):
            x0 = int(round(c * cell_w))
            y0 = int(round(r * cell_h))
            x1 = int(round((c + 1) * cell_w))
            y1 = int(round((r + 1) * cell_h))
            sub = img.crop((x0, y0, x1, y1))
            bbox = sub.getbbox()
            if bbox:
                sub = sub.crop(bbox)
                max_cw = max(max_cw, sub.size[0])
                max_ch = max(max_ch, sub.size[1])
            crops.append((r, c, sub))

    # Uniform scale across all 12 frames so character height never jumps between frames!
    scale = min((cell_size - 4) / max_cw, (cell_size - 4) / max_ch)
    out = Image.new("RGBA", (cols * cell_size, rows * cell_size), (0, 0, 0, 0))

    portrait_frame = None
    for r, c, sub in crops:
        nw = max(1, int(round(sub.size[0] * scale)))
        nh = max(1, int(round(sub.size[1] * scale)))
        resized = sub.resize((nw, nh), Image.Resampling.NEAREST)
        frame = Image.new("RGBA", (cell_size, cell_size), (0, 0, 0, 0))
        ox = (cell_size - nw) // 2
        oy = cell_size - nh - 2
        frame.paste(resized, (ox, oy), resized)
        out.paste(frame, (c * cell_size, r * cell_size), frame)
        if r == 0 and c == 1:
            portrait_frame = frame

    sheet_dst.parent.mkdir(parents=True, exist_ok=True)
    out.save(sheet_dst, "PNG")
    if portrait_dst and portrait_frame:
        portrait_dst.parent.mkdir(parents=True, exist_ok=True)
        portrait_frame.save(portrait_dst, "PNG")
    print(f"Sliced 3x4 sheet {src_path.name} -> {sheet_dst} ({out.size[0]}x{out.size[1]})")


def process_2x2_tileset(src_path: Path, dst_path: Path, tile_size: int = 64):
    """Normalizes a 2x2 Nano Banana tileset into a crisp (2*tile_size x 2*tile_size) PNG."""
    img = Image.open(src_path).convert("RGBA")
    w, h = img.size
    out = Image.new("RGBA", (tile_size * 2, tile_size * 2), (0, 0, 0, 255))
    hw, hh = w // 2, h // 2
    for r in range(2):
        for c in range(2):
            # Inset 2% inside each quadrant to trim any faint seam lines
            ix = max(1, int(hw * 0.02))
            iy = max(1, int(hh * 0.02))
            sub = img.crop((c * hw + ix, r * hh + iy, (c + 1) * hw - ix, (r + 1) * hh - iy))
            tile = sub.resize((tile_size, tile_size), Image.Resampling.NEAREST)
            out.paste(tile, (c * tile_size, r * tile_size))
    dst_path.parent.mkdir(parents=True, exist_ok=True)
    out.save(dst_path, "PNG")
    print(f"Processed 2x2 tileset {src_path.name} -> {dst_path} ({out.size[0]}x{out.size[1]})")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python process_sprites.py [--sheet|--tileset] <src> <dst> [portrait_dst|size]")
        sys.exit(1)
    if sys.argv[1] == "--sheet":
        src = Path(sys.argv[2])
        dst = Path(sys.argv[3])
        portrait = Path(sys.argv[4]) if len(sys.argv) > 4 else None
        process_3x4_sheet(src, dst, portrait, 64)
    elif sys.argv[1] == "--tileset":
        src = Path(sys.argv[2])
        dst = Path(sys.argv[3])
        size = int(sys.argv[4]) if len(sys.argv) > 4 else 64
        process_2x2_tileset(src, dst, size)
    else:
        size = int(sys.argv[3]) if len(sys.argv) > 3 else 64
        chroma_key_and_save(Path(sys.argv[1]), Path(sys.argv[2]), size)
