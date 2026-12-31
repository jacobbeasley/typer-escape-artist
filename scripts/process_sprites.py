"""Chroma-key magenta background and trim/normalize Nano Banana 8-bit sprites to crisp PNGs."""
import sys
from pathlib import Path
from PIL import Image


def chroma_key_and_save(src_path: Path, dst_path: Path, target_size: int = 64):
    img = Image.open(src_path).convert("RGBA")
    px = img.load()
    w, h = img.size

    # Sample corners to detect exact background hue (usually bright magenta)
    corners = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1]]
    bg_r = sum(c[0] for c in corners) // 4
    bg_g = sum(c[1] for c in corners) // 4
    bg_b = sum(c[2] for c in corners) // 4

    def is_bg(r, g, b):
        # Match near-magenta or close to corner background
        if (r > 180 and b > 150 and g < 110) and (r - g > 70 and b - g > 50):
            return True
        dist = abs(r - bg_r) + abs(g - bg_g) + abs(b - bg_b)
        return dist < 95

    # Flood-fill from edges so interior pink/magenta clothing pixels (e.g. Rosie's leotard!) are preserved!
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

    bbox = img.getbbox()
    if bbox:
        img = img.crop(bbox)

    # Fit into square canvas preserving aspect ratio with nearest-neighbor crisp pixels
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


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python process_sprites.py <src> <dst> [size]")
        sys.exit(1)
    size = int(sys.argv[3]) if len(sys.argv) > 3 else 64
    chroma_key_and_save(Path(sys.argv[1]), Path(sys.argv[2]), size)
