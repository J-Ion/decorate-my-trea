"""제목 글꼴(학교안심 별빛하늘 Bold)을 웹용으로 줄인다 (spec.md 6장 결정됨 "글꼴").

KS X 1001 완성형 한글 2,350자 + 영문·숫자·기호만 남겨 WOFF2로 만든다. 원본 2.3MB → 약 73KB.
트리 이름에 이 범위 밖 글자가 있으면 그 글자만 다음 글꼴(Grandiflora One)로 보인다.

  pip install fonttools brotli
  python3 scripts/subset-font.py "Hakgyoansim Byeolbichhaneul TTF B.ttf" public/fonts/hakgyoansim-byeolbichhaneul-b.woff2

원본 TTF는 레포에 넣지 않는다 (용량). 라이선스: public/fonts/LICENSE-hakgyoansim-byeolbichhaneul.txt
"""
import sys
from fontTools import subset


def chars() -> str:
    s = {chr(c) for c in range(0x20, 0x7F)}  # 영문·숫자·기호
    for hi in range(0xB0, 0xC9):  # KS X 1001 완성형 한글 2,350자
        for lo in range(0xA1, 0xFF):
            try:
                s.add(bytes([hi, lo]).decode("euc-kr"))
            except UnicodeDecodeError:
                pass
    s |= set("·…“”‘’「」『』《》〈〉※★☆♥♡♪→←↑↓○●◎◇◆□■△▲▽▼～！？，．：；（）")
    return "".join(sorted(s))


def main(src: str, out: str) -> None:
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    font = subset.load_font(src, opts)
    sub = subset.Subsetter(opts)
    sub.populate(text=chars())
    sub.subset(font)
    subset.save_font(font, out, opts)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
