"""
Generates a globe icon (1024x1024 PNG) for the PLANET Electron app.
Uses only Pillow — no external deps.
Run: python3 make_icon.py
"""
from PIL import Image, ImageDraw, ImageFilter
import math, os, subprocess, shutil

SIZE = 1024

def lerp(a, b, t):
    return int(a + (b - a) * t)

def lerp_color(c1, c2, t):
    return tuple(lerp(a, b, t) for a, b in zip(c1, c2))

def make_globe(size=SIZE):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d   = ImageDraw.Draw(img)

    cx = cy = size // 2
    R  = int(size * 0.46)

    # ── Ocean: radial gradient (edge dark → center lighter) ──────────────
    deep  = (8,  45, 120)
    mid   = (18, 95, 200)
    for i in range(R, 0, -1):
        t = i / R
        col = lerp_color(mid, deep, t)
        d.ellipse([cx-i, cy-i, cx+i, cy+i], fill=col + (255,))

    # ── Clipping mask for the sphere ──────────────────────────────────────
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse([cx-R, cy-R, cx+R, cy+R], fill=255)

    # ── Grid lines ────────────────────────────────────────────────────────
    grid = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    gd   = ImageDraw.Draw(grid)

    # Parallels (horizontal arcs approximated as flattened ellipses)
    for lat_deg in range(-60, 61, 30):
        lat = math.radians(lat_deg)
        ry  = int(R * math.cos(lat))
        y   = cy - int(R * math.sin(lat))
        if ry > 4:
            gd.arc([cx-ry, y-ry//9, cx+ry, y+ry//9],
                   start=0, end=360, fill=(255, 255, 255, 50), width=max(1, size//512))

    # Meridians (vertical great-circle arcs, orthographic, 0°-lon centred)
    for lon_deg in range(0, 180, 30):
        pts = []
        for lat_deg in range(-90, 91, 2):
            lat = math.radians(lat_deg)
            lon = math.radians(lon_deg)
            xp = math.cos(lat) * math.sin(lon)
            yp = math.sin(lat)
            vis = math.cos(lat) * math.cos(lon) >= 0
            if vis:
                pts.append((cx + int(R * xp), cy - int(R * yp)))
        if len(pts) > 1:
            gd.line(pts, fill=(255, 255, 255, 50), width=max(1, size//512))
        # opposite meridian (offset 180°)
        pts2 = []
        for lat_deg in range(-90, 91, 2):
            lat = math.radians(lat_deg)
            lon = math.radians(lon_deg + 180)
            xp = math.cos(lat) * math.sin(lon)
            yp = math.sin(lat)
            vis = math.cos(lat) * math.cos(lon) >= 0
            if vis:
                pts2.append((cx + int(R * xp), cy - int(R * yp)))
        if len(pts2) > 1:
            gd.line(pts2, fill=(255, 255, 255, 50), width=max(1, size//512))

    img.paste(grid, mask=grid)

    # ── Continents (orthographic projection centred on Europe/Africa) ─────
    # Centre: lat=15°N lon=15°E — classic "Earth from space" view
    lat0 = math.radians(15)
    lon0 = math.radians(15)

    def proj(lat_d, lon_d):
        lat = math.radians(lat_d)
        lon = math.radians(lon_d)
        xp = math.cos(lat) * math.sin(lon - lon0)
        yp = (math.cos(lat0) * math.sin(lat)
              - math.sin(lat0) * math.cos(lat) * math.cos(lon - lon0))
        dot = (math.sin(lat0) * math.sin(lat)
               + math.cos(lat0) * math.cos(lat) * math.cos(lon - lon0))
        return (cx + int(R * xp), cy - int(R * yp)), dot >= 0

    def draw_land(coords, color=(45, 140, 50, 255)):
        pts = [(p, v) for p, v in (proj(la, lo) for la, lo in coords)]
        visible = [p for p, v in pts if v]
        if len(visible) >= 3:
            d.polygon(visible, fill=color)

    # Europe
    draw_land([
        (36,-9),(38,0),(43,5),(44,8),(46,13),(48,17),(54,18),(55,8),(58,5),
        (62,5),(65,14),(70,25),(68,30),(60,30),(55,22),(50,37),(44,35),(37,24),
        (36,10),(36,-9)
    ])
    # Iberia
    draw_land([(36,-9),(44,-9),(44,3),(36,0),(36,-9)])
    # UK
    draw_land([(50,-5),(58,-5),(59,0),(55,2),(51,2),(50,-5)])
    # Scandinavia
    draw_land([(58,5),(62,5),(65,14),(70,25),(70,30),(65,28),(60,20),(55,8),(58,5)])

    # Africa
    draw_land([
        (37,-6),(37,10),(30,32),(22,37),(12,44),(4,42),(0,42),
        (-5,40),(-12,40),(-18,35),(-26,33),(-34,26),(- 34,18),
        (-22,14),(-5,8),(5,2),(5,-8),(15,-17),(28,-13),(35,-5),(37,-6)
    ])
    # Madagascar
    draw_land([(-12,44),(-16,44),(-24,46),(-26,46),(-20,43),(-12,44)])

    # Greenland
    draw_land([
        (75,-70),(82,-60),(83,-40),(80,-20),(76,-18),(72,-25),(66,-44),(75,-70)
    ])

    # North America (eastern part visible)
    draw_land([
        (72,-80),(58,-62),(52,-55),(46,-53),(42,-70),(36,-75),(28,-80),
        (24,-80),(24,-88),(30,-90),(30,-97),(42,-82),(48,-84),(52,-80),
        (60,-65),(70,-68),(72,-80)
    ])

    # South America (partial)
    draw_land([
        (12,-72),(10,-62),(0,-50),(-5,-35),(-23,-43),(-34,-58),
        (-52,-68),(-54,-68),(-42,-65),(-22,-42),(-10,-38),
        (0,-50),(6,-60),(12,-72)
    ])

    # ── Ice caps ─────────────────────────────────────────────────────────
    ice = (230, 240, 255, 200)
    # Arctic
    pts = []
    for lon_deg in range(0, 360, 5):
        p, v = proj(80, lon_deg)
        if v: pts.append(p)
    if len(pts) >= 3:
        d.polygon(pts, fill=ice)
    # Antarctica
    pts = []
    for lon_deg in range(0, 360, 5):
        p, v = proj(-75, lon_deg)
        if v: pts.append(p)
    if len(pts) >= 3:
        d.polygon(pts, fill=ice)

    # ── Atmosphere rim glow ───────────────────────────────────────────────
    for glow in range(1, 14):
        alpha = max(0, 110 - glow * 9)
        d.ellipse([cx-R-glow, cy-R-glow, cx+R+glow, cy+R+glow],
                  outline=(100, 160, 255, alpha), width=1)

    # ── Specular highlight (top-left) ─────────────────────────────────────
    hi = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    hd = ImageDraw.Draw(hi)
    hx = cx - int(R * 0.32)
    hy = cy - int(R * 0.32)
    hr = int(R * 0.38)
    for rr in range(hr, 0, -1):
        t = rr / hr
        a = int(55 * (1 - t))
        hd.ellipse([hx-rr, hy-rr, hx+rr, hy+rr], fill=(255, 255, 255, a))
    hi_blur = hi.filter(ImageFilter.GaussianBlur(radius=size // 30))
    img = Image.alpha_composite(img, hi_blur)

    # Final circular crop
    final = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    final.paste(img, mask=mask)
    return final


# ── Generate PNG then ICNS ────────────────────────────────────────────────
HERE = os.path.dirname(os.path.abspath(__file__))

sizes = [16, 32, 64, 128, 256, 512, 1024]
base  = make_globe(1024)

# Save master PNG
base.save(os.path.join(HERE, "icon.png"))
print("icon.png saved")

# Build iconset
iconset = os.path.join(HERE, "icon.iconset")
os.makedirs(iconset, exist_ok=True)

for s in sizes:
    img_s = base.resize((s, s), Image.LANCZOS)
    img_s.save(os.path.join(iconset, f"icon_{s}x{s}.png"))
    if s <= 512:
        img_2x = base.resize((s * 2, s * 2), Image.LANCZOS)
        img_2x.save(os.path.join(iconset, f"icon_{s}x{s}@2x.png"))

print(f"iconset created ({len(os.listdir(iconset))} files)")

# Convert to ICNS
icns_path = os.path.join(HERE, "icon.icns")
result = subprocess.run(
    ["iconutil", "-c", "icns", iconset, "-o", icns_path],
    capture_output=True, text=True
)
if result.returncode == 0:
    print(f"icon.icns created ({os.path.getsize(icns_path):,} bytes)")
else:
    print("iconutil error:", result.stderr)

# Cleanup iconset folder
shutil.rmtree(iconset)
print("done.")
