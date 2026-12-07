"""브랜드 아이콘/OG 이미지 생성 스크립트.

생성 파일:
  - src/app/favicon.ico         (16/32/48 멀티 사이즈)
  - src/app/apple-icon.png      (180x180)
  - src/app/opengraph-image.png (1200x630)

사용: python3 scripts/generate_assets.py
"""

import io
import struct
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
APP = ROOT / "src" / "app"
FONT_PATH = ROOT / "public" / "font" / "OkDanDan-Bold.ttf"

# 브랜드 컬러 (src/styles/theme.ts)
BG = (14, 15, 19, 255)  # #0e0f13
ACCENT = (250, 142, 59, 255)  # #fa8e3b
ACCENT_STRONG = (224, 114, 28, 255)  # 졸업모 밑동 #e0721c
SOFT = (255, 217, 179, 255)  # #ffd9b3
TEXT = (237, 240, 245, 255)  # #edf0f5
MUTED = (154, 160, 173, 255)  # #9aa0ad


def draw_cap(draw: ImageDraw.Draw, s: float, ox: float = 0, oy: float = 0) -> None:
    """64x64 격자 기준 졸업모 마크. ox, oy는 픽셀 오프셋."""
    # 모자 밑동 (아래만 라운드)
    draw.rounded_rectangle(
        (20 * s + ox, 32 * s + oy, 44 * s + ox, 46 * s + oy),
        radius=4 * s,
        corners=(False, False, True, True),
        fill=ACCENT_STRONG,
    )
    # 모자 갓 (마름모)
    draw.polygon(
        [
            (32 * s + ox, 14 * s + oy),
            (54 * s + ox, 26 * s + oy),
            (32 * s + ox, 38 * s + oy),
            (10 * s + ox, 26 * s + oy),
        ],
        fill=ACCENT,
    )
    # 꼭지 + 술
    draw.ellipse(
        (29.5 * s + ox, 23.5 * s + oy, 34.5 * s + ox, 28.5 * s + oy),
        fill=SOFT,
    )
    draw.line(
        [(32 * s + ox, 26 * s + oy), (46 * s + ox, 29 * s + oy), (46 * s + ox, 40 * s + oy)],
        fill=SOFT,
        width=max(1, round(2.5 * s)),
        joint="curve",
    )
    draw.ellipse(
        (43 * s + ox, 39.5 * s + oy, 49 * s + ox, 45.5 * s + oy),
        fill=SOFT,
    )


def render_icon(size: int, full_bleed: bool = False) -> Image.Image:
    """size 픽셀 정사각형 아이콘. 8배 초과샘플링 후 축소해 계단현상 제거.

    full_bleed=True면 모서리 없는 꽉 찬 배경(Apple 터치 아이콘용), False면 라운드 타일.
    """
    ss = 8
    big = size * ss
    img = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    if full_bleed:
        draw.rectangle((0, 0, big - 1, big - 1), fill=BG)
        s = big * 0.78 / 64  # 졸업모가 화면의 약 78% 차지
        draw_cap(draw, s, ox=(big - 64 * s) / 2, oy=(big - 64 * s) / 2)
    else:
        draw.rounded_rectangle((0, 0, big - 1, big - 1), radius=14 * ss, fill=BG)
        draw_cap(draw, big / 64)
    return img.resize((size, size), Image.LANCZOS)


def make_favicon() -> None:
    """ICO 컨테이너를 직접 구성해 각 크기별 PNG를 품질 저하 없이 담는다."""
    sizes = [16, 32, 48]
    pngs = []
    for s in sizes:
        buf = io.BytesIO()
        render_icon(s).save(buf, format="PNG")
        pngs.append(buf.getvalue())

    out = APP / "favicon.ico"
    with open(out, "wb") as f:
        f.write(struct.pack("<HHH", 0, 1, len(pngs)))  # ICONDIR
        offset = 6 + 16 * len(pngs)
        for size, png in zip(sizes, pngs):
            f.write(
                struct.pack(
                    "<BBBBHHII",
                    size,
                    size,
                    0,
                    0,
                    1,
                    32,
                    len(png),
                    offset,
                )
            )
            offset += len(png)
        for png in pngs:
            f.write(png)
    print(f"wrote {out}")


def make_apple_icon() -> None:
    out = APP / "apple-icon.png"
    render_icon(180, full_bleed=True).save(out, format="PNG")
    print(f"wrote {out}")


def make_og_image() -> None:
    w, h = 1200, 630
    ss = 2  # 2배 초과샘플링
    img = Image.new("RGBA", (w * ss, h * ss), BG)
    draw = ImageDraw.Draw(img)
    # 마크 (좌측 상단)
    mark = render_icon(192)
    img.paste(mark, (80 * ss, 72 * ss), mark)
    # 타이틀
    f_title = ImageFont.truetype(str(FONT_PATH), 148 * ss)
    f_title_en = ImageFont.truetype(str(FONT_PATH), 172 * ss)
    f_sub = ImageFont.truetype(str(FONT_PATH), 54 * ss)

    x = 80 * ss
    y = 320 * ss
    draw.text((x, y), "졸업까지", font=f_title, fill=TEXT)
    ko_w = draw.textlength("졸업까지", font=f_title)
    draw.text((x + ko_w + 28 * ss, y - 10 * ss), "D-", font=f_title_en, fill=ACCENT)

    # 서브 문구
    draw.text(
        (80 * ss, 510 * ss),
        "전국 학교 대항 졸업 추억 수집",
        font=f_sub,
        fill=MUTED,
    )
    # 하단 강조 바
    draw.rounded_rectangle(
        (80 * ss, 596 * ss, 240 * ss, 604 * ss),
        radius=4 * ss,
        fill=ACCENT,
    )
    out = APP / "opengraph-image.png"
    img.convert("RGB").resize((w, h), Image.LANCZOS).save(out, format="PNG")
    print(f"wrote {out}")


if __name__ == "__main__":
    APP.mkdir(parents=True, exist_ok=True)
    make_favicon()
    make_apple_icon()
    make_og_image()
