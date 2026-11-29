#!/usr/bin/env python3
"""D5 편지지·봉투 SVG 4장을 만든다 (디자인 캔버스와 같은 값).
사용법: python3 scripts/gen-letter.py public/letter
"""
import os, re, sys

R, O, G = "#AC145A", "#F6A700", "#7A7772"   # POSTECH Red / Orange / Gray (spec 1.1)
R_DK, R_LT = "#95114F", "#C2306E"
O_DK, O_LT = "#E89A00", "#FFC24A"
INK = "#3A3633"

GRAIN = '''<filter id="grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="1.5" numOctaves="2" seed="9" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.12  0 0 0 0 0.1  1.5 0 0 0 -0.72" result="dk"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 0.95  -1.5 0 0 0 0.78" result="lt"/>
<feComposite in="dk" in2="SourceGraphic" operator="in" result="dk2"/>
<feComposite in="lt" in2="SourceGraphic" operator="in" result="lt2"/>
<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="dk2"/><feMergeNode in="lt2"/></feMerge>
</filter>
<filter id="speck" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="3" stitchTiles="stitch" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 0.1  0 0 0 0 0.12  0 0 0 0 0.1  1.6 0 0 0 -0.78" result="dk"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -1.6 0 0 0 0.82" result="lt"/>
<feMerge><feMergeNode in="dk"/><feMergeNode in="lt"/></feMerge>
</filter>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="0" stdDeviation="2" flood-color="#FFC94D" flood-opacity=".9"/></filter>
<filter id="lift" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="1" flood-color="#23392F" flood-opacity=".25"/></filter>
<linearGradient id="pine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#244F43"/><stop offset="1" stop-color="#7A9C8A"/></linearGradient>
<linearGradient id="treeG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F5D50"/><stop offset="1" stop-color="#6E9381"/></linearGradient>
<linearGradient id="redG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>
<linearGradient id="orgG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>
<linearGradient id="shade" x1=".33" y1="0" x2=".67" y2="1"><stop offset="0" stop-color="#FFFBF0" stop-opacity=".38"/><stop offset=".45" stop-color="#FFFBF0" stop-opacity="0"/><stop offset="1" stop-color="#46001E" stop-opacity=".18"/></linearGradient>
<radialGradient id="sealG" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="%s"/><stop offset="1" stop-color="#7E0D42"/></radialGradient>
<linearGradient id="heartG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D8457F"/><stop offset="1" stop-color="%s"/></linearGradient>'''
for _c in (R_DK, R_LT, O_DK, O_LT, R_LT, R_DK):
    GRAIN = GRAIN.replace("%s", _c, 1)

STAR8 = "M0,-16 L1.6,-3.2 L6,-6 L3.2,-1.4 L11,0 L3.2,1.4 L6,6 L1.6,3.2 L0,12 L-1.6,3.2 L-6,6 L-3.2,1.4 L-11,0 L-3.2,-1.4 L-6,-6 L-1.6,-3.2 Z"
SPARK = "M0,-12 C1,-3 3,-1 12,0 C3,1 1,3 0,12 C-1,3 -3,1 -12,0 C-3,-1 -1,-3 0,-12Z"
HEART = "M0 12 C -14 2 -16 -6 -12 -11 C -8 -15 -2 -13 0 -8 C 2 -13 8 -15 12 -11 C 16 -6 14 2 0 12Z"
SEAL = "M0 -24 C 8 -26 12 -20 18 -18 C 25 -15 24 -8 25 -2 C 27 6 22 10 19 16 C 15 23 8 24 0 25 C -8 25 -15 23 -19 17 C -24 11 -26 5 -25 -2 C -25 -9 -23 -15 -17 -19 C -11 -23 -7 -23 0 -24Z"
FONT = 'font-family="Grandiflora One, serif"'

# 솔가지: (줄기 위 점 x, y, 잎 길이, 굵기, 각)
NEEDLES = [(20,98,15,3.4,55),(38,89,16,3.6,50),(56,80,16,3.6,55),(74,70,15,3.5,50),(92,60,14,3.3,55),
           (110,49,12,3,50),(128,38,10,2.8,55),(140,30,9,2.8,50),(151,22,7.5,2.6,55)]

def sprig(skip_base=False, stem_w=2.4):
    out = ['<g filter="url(#grain)">',
           f'<path d="M8 104 Q 80 70 162 14" stroke="#3E5E45" stroke-width="{stem_w}" fill="none" stroke-linecap="round"/>']
    for x, y, rx, ry, a in NEEDLES:
        if skip_base and x == 20:
            continue
        cx = rx - 1
        out.append(f'<g transform="translate({x} {y}) rotate(-30)">'
                   f'<ellipse cx="{cx}" cy="0" rx="{rx}" ry="{ry}" transform="rotate(-{a})" fill="url(#pine)"/>'
                   f'<ellipse cx="{cx}" cy="0" rx="{rx}" ry="{ry}" transform="rotate({a})" fill="url(#pine)"/></g>')
    out.append('<g transform="translate(160 16) rotate(-30)">'
               '<ellipse cx="5" cy="0" rx="6" ry="2.4" transform="rotate(-45)" fill="url(#pine)"/>'
               '<ellipse cx="5" cy="0" rx="6" ry="2.4" transform="rotate(45)" fill="url(#pine)"/>'
               '<ellipse cx="5" cy="0" rx="6.5" ry="2.4" fill="url(#pine)"/></g>')
    out.append('</g>')
    return "\n".join(out)

def place(left, top, w, h, css):
    """CSS transform(가운데 기준)을 SVG transform으로."""
    return f'translate({left} {top}) translate({w/2} {h/2}) {css} translate({-w/2} {-h/2})'

def postmark(x, y, bottom_text, center, ink=G):
    return f'''<g transform="translate({x} {y})" opacity=".85">
<defs><path id="pmTop" d="M19 55 A36 36 0 0 1 91 55"/><path id="pmBot" d="M11 55 A44 44 0 0 0 99 55"/></defs>
<g fill="none" stroke="{ink}">
<circle cx="55" cy="55" r="48" stroke-width="2"/><circle cx="55" cy="55" r="31" stroke-width="1.2"/>
<path d="M108 36 q10 -6 20 0 t20 0 t20 0 t20 0" stroke-width="1.6"/>
<path d="M108 48 q10 -6 20 0 t20 0 t20 0 t20 0" stroke-width="1.6"/>
<path d="M108 60 q10 -6 20 0 t20 0 t20 0 t20 0" stroke-width="1.6"/>
<path d="M108 72 q10 -6 20 0 t20 0 t20 0 t20 0" stroke-width="1.6"/>
</g>
<text font-size="10.5" letter-spacing="2.2" fill="{ink}" {FONT}><textPath href="#pmTop" startOffset="50%" text-anchor="middle">POSTECH TREE</textPath></text>
<text font-size="10.5" letter-spacing="2.2" fill="{ink}" {FONT}><textPath href="#pmBot" startOffset="50%" text-anchor="middle">{bottom_text}</textPath></text>
{center}
<text x="55" y="83" font-size="8.5" text-anchor="middle" fill="{ink}" {FONT} letter-spacing="1">12 · 25</text>
</g>'''

PM_TREE = f'''<g transform="translate(55 52)" fill="none" stroke="{G}" stroke-width="1.3" stroke-linejoin="round">
<path d="M0 -17 Q 5 -6 13 -1 Q 7 -1 4 1 Q 0 -2 -4 1 Q -7 -1 -13 -1 Q -5 -6 0 -17Z"/>
<path d="M0 -7 Q 7 4 17 9 Q 9 9 5 11 Q 0 8 -5 11 Q -9 9 -17 9 Q -7 4 0 -7Z"/>
<path d="M0 14 L0 18"/></g>'''
PM_HEART = f'<path transform="translate(55 52) scale(1.1)" fill="none" stroke="{G}" stroke-width="1.3" d="{HEART}"/>'

def stamp_tree(bg, cream):
    return f'''<g transform="{place(214, 10, 70, 86, 'rotate(-6)')}" filter="url(#lift)">
<rect x="2" y="2" width="66" height="82" fill="#FFFDF7"/>
<g filter="url(#grain)">
<rect x="8" y="8" width="54" height="70" fill="{bg}"/>
<g transform="translate(35 46)" fill="url(#treeG)">
<path d="M0 -24 Q 7 -10 17 -4 Q 9 -4 6 -1 Q 0 -4 -6 -1 Q -9 -4 -17 -4 Q -7 -10 0 -24Z"/>
<path d="M0 -12 Q 9 2 21 8 Q 12 8 7 11 Q 0 7 -7 11 Q -12 8 -21 8 Q -9 2 0 -12Z"/>
<path d="M0 0 Q 11 14 25 20 Q 14 20 8 23 Q 0 19 -8 23 Q -14 20 -25 20 Q -11 14 0 0Z"/>
</g>
<path transform="translate(35 22) scale(.7)" fill="{O}" d="{STAR8}"/>
</g>
<text x="12" y="19" font-size="7" fill="#FFF8EC" {FONT}>Christmas</text>
<text x="58" y="74" font-size="9" fill="{O}" text-anchor="end" {FONT}>12·25</text>
<rect x="0" y="0" width="70" height="86" fill="none" stroke="{cream}" stroke-width="5" stroke-dasharray="0 7" stroke-linecap="round"/>
</g>'''

def stamp_star(cream):
    return f'''<g transform="{place(282, 58, 62, 78, 'rotate(8)')}" filter="url(#lift)">
<rect x="2" y="2" width="58" height="74" fill="#FFFDF7"/>
<g filter="url(#grain)">
<rect x="7" y="7" width="48" height="64" fill="{O}"/>
<circle cx="31" cy="36" r="16" fill="#FFC94D" opacity=".7"/>
<path transform="translate(31 38) scale(1.15)" fill="#FFF8EC" d="{STAR8}"/>
</g>
<text x="31" y="17" font-size="6.5" fill="#7E0D42" text-anchor="middle" {FONT} letter-spacing=".6">POSTECH</text>
<text x="31" y="66" font-size="8" fill="#7E0D42" text-anchor="middle" {FONT}>2026</text>
<rect x="0" y="0" width="62" height="78" fill="none" stroke="{cream}" stroke-width="5" stroke-dasharray="0 7" stroke-linecap="round"/>
</g>'''

def stamp_heart(cream):
    return f'''<g transform="{place(282, 58, 62, 78, 'rotate(8)')}" filter="url(#lift)">
<rect x="2" y="2" width="58" height="74" fill="#FFFDF7"/>
<g filter="url(#grain)">
<rect x="7" y="7" width="48" height="64" fill="{R}"/>
<path transform="translate(31 39) scale(1.2)" fill="{cream}" d="{HEART}"/>
</g>
<text x="31" y="17" font-size="6.5" fill="{cream}" text-anchor="middle" {FONT} letter-spacing=".6">POSTECH</text>
<text x="31" y="66" font-size="8" fill="{cream}" text-anchor="middle" {FONT}>2026</text>
<rect x="0" y="0" width="62" height="78" fill="none" stroke="{cream}" stroke-width="5" stroke-dasharray="0 7" stroke-linecap="round"/>
</g>'''

def spark(left, top, size):
    s = size / 26
    return f'<path transform="translate({left + size/2} {top + size/2}) scale({s:.3f})" fill="{O}" filter="url(#glow)" d="{SPARK}"/>'

def heart(left, top, size, rot):
    s = size / 28
    return f'<path transform="translate({left + size/2} {top + size/2}) rotate({rot}) scale({s:.3f})" fill="url(#heartG)" d="{HEART}"/>'

def letter(confession):
    cream = "#FFF4F6" if confession else "#FFF8EC"
    if confession:
        pattern = f'''<pattern id="stripes" width="64" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
<rect width="64" height="10" fill="{cream}"/><rect width="20" height="10" fill="url(#redG)"/><rect x="32" width="20" height="10" fill="url(#orgG)"/></pattern>'''
        paper = ("#FFFBFC", "#FFF3F6", "#F7DDE6")
    else:
        pattern = f'''<pattern id="stripes" width="56" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
<rect width="56" height="10" fill="{cream}"/><rect width="28" height="10" fill="url(#redG)"/></pattern>'''
        paper = ("#FFFCF6", "#FFF8EC", "#F7E9D0")
    parts = [f'''<svg xmlns="http://www.w3.org/2000/svg" width="360" height="540" viewBox="0 0 360 540">
<title>{'고백 편지 편지지' if confession else '편지지'}</title>
<defs>
{GRAIN}
{pattern}
<radialGradient id="paperG" cx=".3" cy=".12" r="1"><stop offset="0" stop-color="{paper[0]}"/><stop offset=".55" stop-color="{paper[1]}"/><stop offset="1" stop-color="{paper[2]}"/></radialGradient>
</defs>
<g id="frame">
<rect width="360" height="540" fill="url(#stripes)"/>
<rect width="360" height="540" fill="url(#shade)"/>
<rect width="360" height="540" filter="url(#speck)" opacity=".35"/>
</g>
<g id="paper">
<rect x="22" y="24" width="316" height="496" rx="18" fill="#23392F" opacity=".12"/>
<rect x="22.75" y="22.75" width="314.5" height="494.5" rx="17.25" fill="url(#paperG)" stroke="{R}" stroke-width="1.5"/>
</g>''',
        '<g id="postmark">' + postmark(28, 28, "LOVE OFFICE" if confession else "POST OFFICE", PM_HEART if confession else PM_TREE) + '</g>']
    if confession:
        parts.append(f'''<g id="seal" transform="{place(264.5, 151.5, 54, 54, 'rotate(10)')} translate(27 27)" filter="url(#lift)">
<g filter="url(#grain)">
<path fill="url(#sealG)" d="{SEAL}"/>
<circle r="16" fill="none" stroke="#6E0B3A" stroke-width="1.4" opacity=".6"/>
<path transform="scale(.85)" fill="#F5B21E" opacity=".85" d="{HEART}"/>
</g></g>''')
    parts.append('<g id="stamps">' + stamp_tree(G if confession else R, cream) + (stamp_heart(cream) if confession else stamp_star(cream)) + '</g>')
    parts.append(f'<g id="sprig-top" transform="{place(-46, -6, 170, 110, "rotate(-58) scale(-1 1)")}">{sprig()}</g>')
    parts.append(f'<g id="sprig-bottom" transform="{place(220, 464, 170, 110, "rotate(-12) scale(-1 1)")}">{sprig(skip_base=True)}</g>')
    deco = [spark(178, 14, 26), spark(34, 426, 14), spark(326, 506, 16)]
    if confession:
        deco += [heart(8, 404, 20, -14), heart(180, 482, 24, 12)]
    else:
        deco += [spark(30, 150, 18), spark(10, 400, 22), spark(180, 482, 26)]
    parts.append('<g id="sparkles">' + "\n".join(deco) + '</g>')
    parts.append('<rect id="paper-grain" width="360" height="540" filter="url(#speck)" opacity=".1" pointer-events="none"/>')
    parts.append('</svg>')
    return "\n".join(parts)

def envelope_closed():
    sprig_t = 'translate(94 78) translate(8 104) rotate(19) scale(.9) translate(-8 -104)'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="360" height="260" viewBox="0 0 360 260">
<title>봉투 닫힘</title>
<defs>
{GRAIN}
<radialGradient id="bodyG" cx=".35" cy=".2" r=".95"><stop offset="0" stop-color="#FFFCF6"/><stop offset=".6" stop-color="#FFF6E6"/><stop offset="1" stop-color="#F3E3C6"/></radialGradient>
<linearGradient id="flapG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBF1DE"/><stop offset="1" stop-color="#F1E2C4"/></linearGradient>
</defs>
<g id="envelope" filter="url(#grain)">
<rect x="20" y="25" width="320" height="210" rx="10" fill="url(#bodyG)"/>
<rect x="27" y="32" width="306" height="196" rx="5" fill="none" stroke="{O}" stroke-width="5" stroke-dasharray="12 12"/>
<rect x="27" y="32" width="306" height="196" rx="5" fill="none" stroke="{R}" stroke-width="5" stroke-dasharray="12 36" stroke-dashoffset="-12"/>
<path d="M22 233 L152 150 M338 233 L208 150" stroke="#E6D5B5" stroke-width="1.5" fill="none"/>
<path d="M22 27 L170 134 Q180 141 190 134 L338 27 Z" fill="url(#flapG)" stroke="#E2CFAE" stroke-width="1.2"/>
</g>
<g id="sprig" transform="{sprig_t}">{sprig(skip_base=True, stem_w=3)}</g>
<g id="seal" transform="translate(180 136)" filter="url(#grain)">
<path fill="url(#sealG)" d="{SEAL}"/>
<circle r="16" fill="none" stroke="#6E0B3A" stroke-width="1.4" opacity=".6"/>
<path fill="#F5B21E" opacity=".9" transform="translate(0 2) scale(.9)" d="{STAR8}"/>
</g>
<g id="sparkles">
{spark(14-9.6, 18-9.6, 19.2)}
{spark(346-11.7, 236-11.7, 23.4)}
{spark(330-6.5, 14-6.5, 13)}
{spark(10-6.5, 246-6.5, 13)}
</g>
</svg>'''

def envelope_open():
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="360" height="420" viewBox="0 0 360 420">
<title>봉투 열림</title>
<defs>
{GRAIN}
<pattern id="stripes" width="40" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
<rect width="40" height="10" fill="#FFF8EC"/><rect width="20" height="10" fill="url(#redG)"/></pattern>
<radialGradient id="bodyG" cx=".35" cy=".2" r=".95"><stop offset="0" stop-color="#FFFCF6"/><stop offset=".6" stop-color="#FFF6E6"/><stop offset="1" stop-color="#F3E3C6"/></radialGradient>
<linearGradient id="innerG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9D7B6"/><stop offset="1" stop-color="#D9C29B"/></linearGradient>
<radialGradient id="paperG" cx=".3" cy=".15" r="1"><stop offset="0" stop-color="#FFFCF6"/><stop offset=".55" stop-color="#FFF8EC"/><stop offset="1" stop-color="#F7E9D0"/></radialGradient>
<radialGradient id="halo"><stop offset="0" stop-color="#FFD45C" stop-opacity=".55"/><stop offset="1" stop-color="#FFD45C" stop-opacity="0"/></radialGradient>
</defs>
<ellipse id="halo-glow" cx="180" cy="150" rx="170" ry="120" fill="url(#halo)"/>
<g id="back" filter="url(#grain)">
<rect x="20" y="200" width="320" height="210" rx="10" fill="url(#innerG)"/>
<path d="M22 202 L170 92 Q180 85 190 92 L338 202 Z" fill="url(#stripes)"/>
<path d="M22 202 L170 92 Q180 85 190 92 L338 202 Z" fill="url(#shade)" stroke="#E2CFAE" stroke-width="1.2"/>
</g>
<g id="letter">
<g filter="url(#grain)">
<rect x="46" y="120" width="268" height="280" rx="10" fill="url(#stripes)"/>
<rect x="46" y="120" width="268" height="280" rx="10" fill="url(#shade)"/>
<rect x="56" y="130" width="248" height="260" rx="8" fill="url(#paperG)" stroke="{R}" stroke-width="1.2"/>
</g>
<g fill="none" stroke="{G}" opacity=".85">
<circle cx="96" cy="170" r="26" stroke-width="1.5"/><circle cx="96" cy="170" r="18" stroke-width="1"/>
<path d="M128 160 q7 -4 14 0 t14 0 t14 0" stroke-width="1.3"/>
<path d="M128 170 q7 -4 14 0 t14 0 t14 0" stroke-width="1.3"/>
<path d="M128 180 q7 -4 14 0 t14 0 t14 0" stroke-width="1.3"/>
</g>
<text x="96" y="173" text-anchor="middle" font-size="7" fill="{G}" {FONT}>12·25</text>
</g>
<g id="front" filter="url(#grain)">
<path d="M20 200 L180 312 L340 200 L340 400 Q340 410 330 410 L30 410 Q20 410 20 400 Z" fill="url(#bodyG)"/>
<path d="M22 406 L160 300 M338 406 L200 300" stroke="#E6D5B5" stroke-width="1.5" fill="none"/>
<path d="M20 200 L180 312 L340 200" stroke="#E2CFAE" stroke-width="1.2" fill="none"/>
<path d="M27 212 L27 403 L333 403 L333 212" fill="none" stroke="{O}" stroke-width="5" stroke-dasharray="12 12"/>
<path d="M27 212 L27 403 L333 403 L333 212" fill="none" stroke="{R}" stroke-width="5" stroke-dasharray="12 36" stroke-dashoffset="-12"/>
</g>
<g id="seal" transform="translate(180 98) scale(.8)" filter="url(#grain)">
<path fill="url(#sealG)" d="{SEAL}"/>
<circle r="16" fill="none" stroke="#6E0B3A" stroke-width="1.4" opacity=".6"/>
<path fill="#F5B21E" opacity=".9" transform="translate(0 2) scale(.9)" d="{STAR8}"/>
</g>
<g id="sparkles">
{spark(40-12, 96-12, 24)}
{spark(322-8.4, 70-8.4, 16.8)}
{spark(290-5.4, 30-5.4, 10.8)}
{spark(70-6, 40-6, 12)}
{spark(180-7.2, 30-7.2, 14.4)}
</g>
</svg>'''

def prefix_ids(svg, prefix):
    """파일마다 id 앞에 접두어를 붙인다. 두 SVG를 한 페이지에 인라인으로 넣어도
    url(#stripes) 같은 참조가 다른 파일의 정의를 가리키지 않게 한다."""
    ids = set(re.findall(r'\bid="([^"]+)"', svg))
    def ref(m):
        return m.group(1) + (prefix + m.group(2) if m.group(2) in ids else m.group(2)) + m.group(3)
    svg = re.sub(r'(\bid=")([^"]+)(")', ref, svg)
    svg = re.sub(r'(url\(#)([^)]+)(\))', ref, svg)
    return re.sub(r'(href="#)([^"]+)(")', ref, svg)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("사용법: python3 scripts/gen-letter.py public/letter", file=sys.stderr)
        sys.exit(1)
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    files = {"letter.svg": prefix_ids(letter(False), "lt-"),
             "letter-confession.svg": prefix_ids(letter(True), "lc-"),
             "envelope-closed.svg": prefix_ids(envelope_closed(), "ec-"),
             "envelope-open.svg": prefix_ids(envelope_open(), "eo-")}
    for name, svg in files.items():
        with open(os.path.join(out, name), "w", encoding="utf-8") as f:
            f.write(svg + "\n")
        print(name, len(svg))
