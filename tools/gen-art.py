# -*- coding: utf-8 -*-
"""
Riso 双色套印插图生成器
------------------------
三色系统：纸 (#f2ece1) / 墨 (#17140f) / 赭橙 (#d2451c)
技法：半调网点、错版偏移、纸纹颗粒、制图标注
输出：assets/img/*.svg  —— 纯矢量，零外链，可无限缩放
"""
import io
import math
import os
import random

PAPER = "#f2ece1"
INK = "#17140f"
ACC = "#d2451c"
WARM = "#e3d7c3"
DEEP = "#2a1d14"

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "img")


# ---------------------------------------------------------------- 基础构件

def svg_open(w, h, uid, bg=PAPER):
    # 网点尺度跟随画布：1600 宽用 28px，缩到 700 显示时仍是 12px，不会糊成灰
    t = max(13, round(w / 56.0))
    r = round(t * 0.30, 2)
    c = round(t / 2.0, 2)
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
        f'width="{w}" height="{h}" fill="none">'
        f'<defs>'
        f'<filter id="g{uid}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">'
        f'<feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="4" seed="11" stitchTiles="stitch"/>'
        f'<feColorMatrix type="saturate" values="0"/>'
        f'</filter>'
        f'<pattern id="d{uid}" width="{t}" height="{t}" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">'
        f'<circle cx="{c}" cy="{c}" r="{r}" fill="{INK}"/></pattern>'
        f'<pattern id="da{uid}" width="{t}" height="{t}" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">'
        f'<circle cx="{c}" cy="{c}" r="{r}" fill="{ACC}"/></pattern>'
        f'</defs>'
        f'<rect width="{w}" height="{h}" fill="{bg}"/>'
    )


def svg_close(w, h, uid, grain=0.32):
    """收尾：纸纹颗粒 + 内框"""
    return (
        f'<rect width="{w}" height="{h}" filter="url(#g{uid})" opacity="{grain}" '
        f'style="mix-blend-mode:multiply"/>'
        f'<rect x=".75" y=".75" width="{w - 1.5}" height="{h - 1.5}" stroke="{INK}" '
        f'stroke-width="1.5" opacity=".22"/>'
        f'</svg>'
    )


def fade_mask(uid, w, h, x1, y1, x2, y2, stops):
    """线性淡出遮罩，用来让网点从密到疏"""
    s = "".join(f'<stop offset="{o}" stop-color="#fff" stop-opacity="{a}"/>' for o, a in stops)
    return (
        f'<linearGradient id="m{uid}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">{s}</linearGradient>'
        f'<mask id="mk{uid}"><rect width="{w}" height="{h}" fill="url(#m{uid})"/></mask>'
    )


def radial_mask(uid, w, h, cx, cy, r, inner=1, outer=0):
    return (
        f'<radialGradient id="r{uid}"><stop offset="0" stop-color="#fff" stop-opacity="{inner}"/>'
        f'<stop offset="1" stop-color="#fff" stop-opacity="{outer}"/></radialGradient>'
        f'<mask id="rk{uid}"><rect width="{w}" height="{h}" fill="url(#r{uid})"/></mask>'
    )


def grid(w, h, step, color=INK, op=.12, x0=0, y0=0):
    p = [f'<g stroke="{color}" stroke-width="1" opacity="{op}">']
    x = x0
    while x <= w:
        p.append(f'<path d="M{x} {y0}V{h}"/>')
        x += step
    y = y0
    while y <= h:
        p.append(f'<path d="M{x0} {y}H{w}"/>')
        y += step
    p.append('</g>')
    return "".join(p)


def ticks(w, h, x0, y0, length, n, step, color=INK, op=.5, vertical=False):
    p = [f'<g stroke="{color}" stroke-width="1.6" opacity="{op}">']
    for i in range(n):
        d = i * step
        if vertical:
            p.append(f'<path d="M{x0} {y0 + d}h{length if i % 5 else length * .55}"/>')
        else:
            p.append(f'<path d="M{x0 + d} {y0}v{length if i % 5 else length * .55}"/>')
    p.append('</g>')
    return "".join(p)


def cross(cx, cy, r, color=INK, op=.55, sw=1.6):
    return (f'<g stroke="{color}" stroke-width="{sw}" opacity="{op}">'
            f'<path d="M{cx - r} {cy}h{r * 2}M{cx} {cy - r}v{r * 2}"/></g>')


def label(x, y, text, size, color=INK, op=.62, anchor="start", ls=".16em", weight=400):
    text = (text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))
    return (f'<text x="{x}" y="{y}" font-family="ui-monospace, SFMono-Regular, Consolas, monospace" '
            f'font-size="{size}" letter-spacing="{ls}" fill="{color}" opacity="{op}" '
            f'text-anchor="{anchor}" font-weight="{weight}">{text}</text>')


def ring(cx, cy, r, color=INK, sw=2, op=1, dash=None):
    d = f' stroke-dasharray="{dash}"' if dash else ""
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" stroke="{color}" stroke-width="{sw}" '
            f'opacity="{op}"{d}/>')


def handline(d, color=INK, sw=2, op=.9):
    return (f'<path d="{d}" stroke="{color}" stroke-width="{sw}" stroke-linecap="round" '
            f'stroke-linejoin="round" opacity="{op}"/>')


def arrow(x1, y1, x2, y2, color=ACC, sw=7, head=38):
    """实心箭头：线身 + 三角头，按向量计算，不会歪"""
    ang = math.atan2(y2 - y1, x2 - x1)
    bx = x2 - math.cos(ang) * head * .8
    by = y2 - math.sin(ang) * head * .8
    a1 = ang + math.radians(148)
    a2 = ang - math.radians(148)
    p1 = (x2 + math.cos(a1) * head, y2 + math.sin(a1) * head)
    p2 = (x2 + math.cos(a2) * head, y2 + math.sin(a2) * head)
    return (f'<path d="M{x1} {y1}L{bx:.1f} {by:.1f}" stroke="{color}" stroke-width="{sw}" stroke-linecap="round"/>'
            f'<path d="M{x2} {y2}L{p1[0]:.1f} {p1[1]:.1f}L{p2[0]:.1f} {p2[1]:.1f}Z" fill="{color}"/>')


def dimension(x1, y1, x2, y2, text, size=22, color=INK, op=.55, off=0, bg=PAPER):
    """制图尺寸线：两端短竖 + 中间文字"""
    p = [f'<g stroke="{color}" stroke-width="1.2" opacity="{op}">']
    p.append(f'<path d="M{x1} {y1}L{x2} {y2}"/>')
    p.append(f'<path d="M{x1} {y1 - 7}V{y1 + 7}M{x2} {y2 - 7}V{y2 + 7}"/>')
    p.append('</g>')
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2 + off
    p.append(f'<rect x="{mx - size * 2.2}" y="{my - size * .8}" width="{size * 4.4}" '
             f'height="{size * 1.5}" fill="{bg}" opacity=".9"/>')
    p.append(label(mx, my + size * .38, text, size, color, op + .2, "middle"))
    return "".join(p)


# ---------------------------------------------------------------- 封面构图

def cover_archive(w, h, uid):
    """浮岛档案：层叠卡片 + 半调巨圆"""
    g = [svg_open(w, h, uid)]
    g.append(f'<defs>{radial_mask(uid, w, h, w * .72, h * .30, w * .46, .95, 0)}</defs>')
    g.append(grid(w, h, 80, INK, .07))
    # 巨圆（赭橙网点，右上）
    g.append(f'<g mask="url(#rk{uid})"><circle cx="{w * .755}" cy="{h * .255}" r="{w * .325}" fill="url(#da{uid})"/></g>')
    g.append(ring(w * .755, h * .255, w * .325, ACC, 2.2, .5))
    g.append(ring(w * .755, h * .255, w * .325 * .72, INK, 1.4, .28, "6 10"))
    # 层叠档案卡
    cards = [(w * .085, h * .30, 520, 356, -7), (w * .155, h * .40, 520, 356, -2.5), (w * .225, h * .50, 520, 356, 2)]
    for i, (x, y, cw, ch, rot) in enumerate(cards):
        g.append(f'<g transform="rotate({rot} {x + cw / 2} {y + ch / 2})">')
        g.append(f'<rect x="{x}" y="{y}" width="{cw}" height="{ch}" fill="{PAPER}"/>')
        g.append(f'<rect x="{x + 3}" y="{y + 3}" width="{cw}" height="{ch}" stroke="{ACC}" stroke-width="1.6" opacity=".5"/>')
        g.append(f'<rect x="{x}" y="{y}" width="{cw}" height="{ch}" stroke="{INK}" stroke-width="2.2"/>')
        if i == 2:
            # 最上层的卡：内部信息
            g.append(f'<path d="M{x + 26} {y + 30}H{x + cw - 26}" stroke="{INK}" stroke-width="3"/>')
            g.append(label(x + 26, y + 68, "ARCHIVE / 01—24", 20, INK, .55))
            for k in range(4):
                yy = y + 108 + k * 34
                g.append(f'<path d="M{x + 26} {yy}H{x + cw - 26 - k * 30}" stroke="{INK}" stroke-width="1.4" opacity=".28"/>')
            g.append(f'<rect x="{x + 26}" y="{y + ch - 86}" width="86" height="52" fill="url(#d{uid})" opacity=".8"/>')
        g.append('</g>')
    # 标注
    g.append(cross(w * .10, h * .16, 20, INK, .5))
    g.append(ticks(w * .06, h * .88, 0, 0, 16, 40, 20, INK, .35))
    g.append(label(w * .06, h * .90, "FLOATING ARCHIVE  ·  IDENTITY & DIGITAL  ·  2026", 22, INK, .55))
    g.append(dimension(w * .62, h * .79, w * .93, h * .79, "1280", 20, INK, .45, 30))
    return "".join(g) + svg_close(w, h, uid)


def cover_daylight(w, h, uid):
    """白日制所：深底 + 同心日轮 + 豆形"""
    g = [svg_open(w, h, uid, INK)]
    g.append(f'<defs>{radial_mask(uid, w, h, w * .32, h * .36, w * .36, 1, 0)}</defs>')
    g.append(grid(w, h, 78, PAPER, .07))
    # 同心日轮
    g.append(f'<g mask="url(#rk{uid})">')
    for i, r in enumerate([w * .275, w * .225, w * .175, w * .125]):
        g.append(f'<circle cx="{w * .32}" cy="{h * .36}" r="{r}" fill="url(#da{uid})" opacity="{.92 - i * .15}"/>')
    g.append('</g>')
    g.append(f'<circle cx="{w * .32}" cy="{h * .36}" r="{w * .075}" fill="{ACC}"/>')
    g.append(f'<circle cx="{w * .32}" cy="{h * .36}" r="{w * .075}" stroke="{PAPER}" stroke-width="1.8" opacity=".55"/>')
    # 倾斜豆形
    g.append(f'<g transform="rotate(-32 {w * .70} {h * .58})">')
    g.append(f'<ellipse cx="{w * .70}" cy="{h * .58}" rx="{w * .175}" ry="{w * .108}" fill="{PAPER}"/>')
    g.append(f'<path d="M{w * .70} {h * .58 - w * .10} Q {w * .665} {h * .58} {w * .70} {h * .58 + w * .10}" '
             f'stroke="{INK}" stroke-width="4" fill="none" stroke-linecap="round"/>')
    g.append('</g>')
    # 竖排标注
    g.append(f'<g transform="translate({w * .93} {h * .16}) rotate(90)">')
    g.append(label(0, 0, "DAYLIGHT ROASTERY  /  002", 22, PAPER, .6))
    g.append('</g>')
    g.append(ticks(w * .055, h * .72, 0, 0, 18, 34, 22, PAPER, .4))
    g.append(cross(w * .88, h * .84, 22, PAPER, .5))
    g.append(dimension(w * .56, h * .84, w * .84, h * .84, "Ø 96 mm", 20, PAPER, .5, 28, INK))
    return "".join(g) + svg_close(w, h, uid, .38)


def cover_ascend(w, h, uid):
    """上行：斜切阶梯 + 贯穿箭头"""
    g = [svg_open(w, h, uid)]
    g.append(f'<defs>{fade_mask(uid, w, h, 0, 0, 0, 1, [(0, 1), (1, 0)])}</defs>')
    g.append(grid(w, h, 64, INK, .08))
    base = h * .92
    # 三级斜块，高度递增
    steps = [(w * .04, h * .70, w * .30), (w * .34, h * .52, w * .30), (w * .64, h * .32, w * .32)]
    for i, (x, y, sw) in enumerate(steps):
        top = y + 46
        fill = ACC if i == 1 else f"url(#d{uid})"
        op = 1 if i == 1 else .85
        g.append(f'<path d="M{x:.1f} {base:.1f} L{x:.1f} {top:.1f} L{x + sw:.1f} {y:.1f} L{x + sw:.1f} {base:.1f} Z" '
                 f'fill="{fill}" opacity="{op}"/>')
        g.append(f'<path d="M{x:.1f} {base:.1f} L{x:.1f} {top:.1f} L{x + sw:.1f} {y:.1f} L{x + sw:.1f} {base:.1f}" '
                 f'stroke="{INK}" stroke-width="2.6" opacity=".6"/>')
    g.append(f'<path d="M{w * .04:.1f} {base:.1f}H{w * .96:.1f}" stroke="{INK}" stroke-width="3" opacity=".8"/>')
    # 贯穿箭头（从低处射向高处）
    g.append(arrow(w * .11, h * .875, w * .865, h * .125, INK, 5.5, 38))
    # 刻度与标注
    g.append(ticks(w * .04, h * .05, 0, 0, 14, 46, (w * .92) / 46, INK, .35))
    g.append(label(w * .04, h * .135, "ASCEND  —  ROUTE SYSTEM  /  2025", 24, INK, .62))
    g.append(label(w * .04, h * .175, "STEP 01 → 03", 20, INK, .4, "start", ".24em"))
    g.append(dimension(w * .04, h * .965, w * .96, h * .965, "2 480 px", 20, INK, .45, -34))
    return "".join(g) + svg_close(w, h, uid)


def cover_paper(w, h, uid):
    """Paper Plan：折页多边形 + 栅格"""
    g = [svg_open(w, h, uid)]
    g.append(f'<defs>{fade_mask(uid, w, h, 1, 0, 0, 1, [(0, .9), (1, .05)])}</defs>')
    g.append(grid(w, h, 64, INK, .14))
    # 折页
    a = (w * .18, h * .30)
    b = (w * .52, h * .14)
    c = (w * .86, h * .40)
    d = (w * .50, h * .74)
    g.append(f'<path d="M{a[0]} {a[1]} L{b[0]} {b[1]} L{d[0]} {d[1]} Z" fill="url(#d{uid})" opacity=".55"/>')
    g.append(f'<path d="M{b[0]} {b[1]} L{c[0]} {c[1]} L{d[0]} {d[1]} Z" fill="{ACC}" opacity=".92"/>')
    g.append(f'<path d="M{a[0]} {a[1]} L{b[0]} {b[1]} L{c[0]} {c[1]} L{d[0]} {d[1]} Z" '
             f'stroke="{INK}" stroke-width="2.6" opacity=".8"/>')
    g.append(f'<path d="M{b[0]} {b[1]} L{d[0]} {d[1]}" stroke="{INK}" stroke-width="1.6" opacity=".45"/>')
    # 折角标记
    for p in (a, b, c, d):
        g.append(cross(p[0], p[1], 13, INK, .7, 2))
    # 书脊竖排
    g.append(f'<g transform="translate({w * .075} {h * .16})">')
    g.append(label(0, 0, "PAPER PLAN", 30, INK, .85, "start", ".22em", 600))
    g.append(label(0, 38, "ISSUE 04 / EDITORIAL SYSTEM", 19, INK, .5, "start", ".14em"))
    g.append('</g>')
    g.append(ticks(w * .93, h * .78, 0, 0, 16, 26, 18, INK, .4))
    return "".join(g) + svg_close(w, h, uid)


def cover_sound(w, h, uid):
    """Soundfield：同心声波弧"""
    g = [svg_open(w, h, uid, INK)]
    g.append(f'<defs>{radial_mask(uid, w, h, w * .5, h * .52, w * .55, 1, 0)}</defs>')
    g.append(grid(w, h, 70, PAPER, .06))
    # 声波同心弧
    for i in range(9):
        r = 70 + i * 62
        g.append(ring(w * .5, h * .52, r, ACC if i % 3 == 0 else PAPER, 2.4 if i % 3 == 0 else 1.2,
                      .95 if i % 3 == 0 else .28, None if i % 3 == 0 else "4 14"))
    g.append(f'<circle cx="{w * .5}" cy="{h * .52}" r="42" fill="{ACC}"/>')
    g.append(f'<circle cx="{w * .5}" cy="{h * .52}" r="42" stroke="{PAPER}" stroke-width="1.6" opacity=".6"/>')
    # 频谱柱
    rnd = random.Random(4)
    for i in range(34):
        x = w * .08 + i * (w * .84 / 34)
        bh = rnd.uniform(10, 62)
        g.append(f'<rect x="{x}" y="{h * .90 - bh}" width="6" height="{bh}" fill="{PAPER}" opacity=".45"/>')
    g.append(label(w * .08, h * .115, "SOUNDFIELD  /  FESTIVAL IDENTITY  /  2025", 22, PAPER, .6))
    g.append(cross(w * .90, h * .13, 20, PAPER, .5))
    return "".join(g) + svg_close(w, h, uid, .36)


def cover_meridian(w, h, uid):
    """Meridian：数据折线 + 面积 + 读数"""
    g = [svg_open(w, h, uid)]
    x0, x1 = w * .11, w * .89
    yTop, yBot = h * .28, h * .76
    g.append(grid(w, h, 52, INK, .07))
    # 横向虚线基准
    for i in range(5):
        y = yTop + (yBot - yTop) * i / 4
        g.append(f'<path d="M{x0} {y}H{x1}" stroke="{INK}" stroke-width="1.2" opacity=".18" stroke-dasharray="2 9"/>')
    vals = [.12, .30, .24, .54, .47, .78, .94]
    n = len(vals) - 1
    px = lambda i: x0 + (x1 - x0) * i / n
    py = lambda v: yBot - (yBot - yTop) * v
    d = " ".join(f'{"M" if i == 0 else "L"}{px(i):.1f} {py(v):.1f}' for i, v in enumerate(vals))
    # 面积：下半橙、上半网点
    g.append(f'<path d="{d} L{px(n):.1f} {yBot:.1f} L{x0:.1f} {yBot:.1f} Z" fill="{ACC}" opacity=".16"/>')
    g.append(f'<path d="{d} L{px(n):.1f} {yTop:.1f} L{x0:.1f} {yTop:.1f} Z" fill="url(#d{uid})" opacity=".26"/>')
    # 折线 + 节点
    g.append(f'<path d="{d}" stroke="{INK}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>')
    for i, v in enumerate(vals):
        g.append(f'<circle cx="{px(i):.1f}" cy="{py(v):.1f}" r="{9 if i in (0, n) else 6.5}" '
                 f'fill="{PAPER}" stroke="{INK}" stroke-width="2.6"/>')
    g.append(f'<circle cx="{px(n):.1f}" cy="{py(vals[-1]):.1f}" r="21" fill="{ACC}"/>')
    g.append(f'<circle cx="{px(n):.1f}" cy="{py(vals[-1]):.1f}" r="21" stroke="{PAPER}" stroke-width="2"/>')
    # 轴
    g.append(f'<path d="M{x0:.1f} {yTop:.1f}V{yBot:.1f}H{x1:.1f}" stroke="{INK}" stroke-width="2.4" opacity=".55"/>')
    # 读数
    g.append(label(x1, h * .175, "+24.8%", 68, ACC, .95, "end", "-.02em", 700))
    g.append(label(x1, h * .215, "YOY GROWTH  /  FY2026", 19, INK, .45, "end", ".16em"))
    g.append(label(x0, h * .135, "MERIDIAN  —  FINTECH  /  2024", 24, INK, .6))
    for i, q in enumerate(["Q1", "Q2", "Q3", "Q4", "Q1", "Q2", "Q3"]):
        g.append(label(px(i), yBot + 34, q, 17, INK, .38, "middle", ".1em"))
    return "".join(g) + svg_close(w, h, uid)


# ---------------------------------------------------------------- 首屏主视觉

def hero_plate(w, h, uid):
    """首屏竖幅：构成主义海报 + 半调 + 制图"""
    g = [svg_open(w, h, uid)]
    g.append(f'<defs>'
             f'{radial_mask(uid, w, h, w * .48, h * .34, w * .62, 1, 0)}'
             f'{fade_mask(uid, w, h, 0, 1, 0, 0, [(0, 1), (.55, .35), (1, 0)])}'
             f'</defs>')
    # 底部网格
    g.append(grid(w, h, 56, INK, .10))
    # 巨圆（半调）
    g.append(f'<g mask="url(#rk{uid})"><circle cx="{w * .50}" cy="{h * .335}" r="{w * .405}" fill="url(#d{uid})"/></g>')
    g.append(ring(w * .50, h * .335, w * .405, INK, 2.6, .8))
    # 赭橙实心小圆（偏移，制造错版感）
    g.append(f'<circle cx="{w * .655}" cy="{h * .245}" r="{w * .105}" fill="{ACC}"/>')
    g.append(f'<circle cx="{w * .655 + 5}" cy="{h * .245 + 5}" r="{w * .105}" stroke="{INK}" stroke-width="1.6" opacity=".28"/>')
    # 手绘弧
    g.append(handline(f'M{w * .12} {h * .62} C {w * .30} {h * .50}, {w * .62} {h * .74}, {w * .88} {h * .56}', ACC, 3.2, .85))
    # 横向分割 + 分段
    g.append(f'<path d="M{w * .10} {h * .745}H{w * .90}" stroke="{INK}" stroke-width="2.4" opacity=".8"/>')
    g.append(ticks(w * .10, h * .745, 0, 0, 16, 33, (w * .80) / 33, INK, .45))
    # 底部三栏注记
    cols = [("FIELD", "网格 / 23 × 31"), ("INK", "墨 + 赭橙 双色"), ("SCALE", "1 : 2.4")]
    for i, (k, v) in enumerate(cols):
        x = w * .10 + i * (w * .80 / 3)
        g.append(label(x, h * .815, k, 17, INK, .42, "start", ".2em", 600))
        g.append(label(x, h * .855, v, 21, INK, .8))
    # 顶部署名
    g.append(label(w * .10, h * .095, "PLATE 01", 20, INK, .45, "start", ".22em"))
    g.append(label(w * .90, h * .095, "2026", 20, INK, .45, "end", ".22em"))
    return "".join(g) + svg_close(w, h, uid, .3)


def about_plate(w, h, uid):
    """关于区竖幅（深色）：半调 + 正交构成"""
    g = [svg_open(w, h, uid, INK)]
    g.append(f'<defs>{radial_mask(uid, w, h, w * .5, h * .44, w * .58, 1, 0)}</defs>')
    g.append(grid(w, h, 60, PAPER, .07))
    # 双圆交错
    g.append(f'<g mask="url(#rk{uid})"><circle cx="{w * .40}" cy="{h * .42}" r="{w * .34}" fill="url(#da{uid})"/></g>')
    g.append(ring(w * .40, h * .42, w * .34, PAPER, 1.8, .55))
    g.append(ring(w * .68, h * .58, w * .26, ACC, 2.4, .9))
    g.append(f'<circle cx="{w * .68}" cy="{h * .58}" r="{w * .26}" stroke="{PAPER}" stroke-width="1.2" opacity=".25" stroke-dasharray="3 9"/>')
    # 竖向文字条
    g.append(f'<rect x="{w * .855}" y="{h * .10}" width="1.6" height="{h * .34}" fill="{ACC}"/>')
    g.append(f'<g transform="translate({w * .93} {h * .10}) rotate(90)">')
    g.append(label(0, 0, "DETAIL / DISCIPLINE / DESIGN", 22, PAPER, .6, "start", ".2em"))
    g.append('</g>')
    # 底部刻度
    g.append(ticks(w * .08, h * .84, 0, 0, 18, 30, (w * .84) / 30, PAPER, .38))
    g.append(label(w * .08, h * .90, "ON METHOD  —  SINCE 2018", 20, PAPER, .55))
    g.append(f'<circle cx="{w * .10}" cy="{h * .14}" r="9" fill="{ACC}"/>')
    return "".join(g) + svg_close(w, h, uid, .4)


# ---------------------------------------------------------------- 笔记配图

def detail_a(w, h, uid):
    g = [svg_open(w, h, uid)]
    g.append(f'<defs>{fade_mask(uid, w, h, 1, 1, 0, 0, [(0, .9), (1, .1)])}</defs>')
    g.append(grid(w, h, 52, INK, .12))
    # 文字基线示意
    for i in range(7):
        y = h * .22 + i * 46
        g.append(f'<path d="M{w * .12} {y}H{w * .88}" stroke="{INK}" stroke-width="{2.4 if i % 2 == 0 else 1}" '
                 f'opacity="{.82 if i % 2 == 0 else .3}"/>')
    g.append(f'<rect x="{w * .12}" y="{h * .22 - 40}" width="{w * .76}" height="40" fill="{ACC}" opacity=".22"/>')
    g.append(f'<rect x="{w * .12}" y="{h * .22 + 46 * 2 - 20}" width="{w * .76}" height="{52}" '
             f'fill="url(#d{uid})" mask="url(#m{uid})" opacity=".55"/>')
    g.append(dimension(w * .12, h * .22, w * .12, h * .22 + 46, "line", 17, INK, .6, 0))
    g.append(label(w * .12, h * .90, "LEADING  /  1.62", 19, INK, .5))
    return "".join(g) + svg_close(w, h, uid)


def detail_b(w, h, uid):
    g = [svg_open(w, h, uid, INK)]
    g.append(handline(f'M{w * .10} {h * .70} C {w * .30} {h * .70}, {w * .34} {h * .26}, {w * .54} {h * .26} '
                      f'C {w * .74} {h * .26}, {w * .74} {h * .62}, {w * .92} {h * .62}', ACC, 4.5, 1))
    for p in [(w * .10, h * .70), (w * .54, h * .26), (w * .92, h * .62)]:
        g.append(f'<circle cx="{p[0]}" cy="{p[1]}" r="9" fill="{PAPER}"/>')
    g.append(grid(w, h, 60, PAPER, .08))
    g.append(label(w * .10, h * .90, "EASING  /  OUT-EXPO  /  CUBIC", 19, PAPER, .55))
    g.append(label(w * .10, h * .14, "CURVE", 19, PAPER, .4, "start", ".2em"))
    return "".join(g) + svg_close(w, h, uid, .36)


def detail_c(w, h, uid):
    g = [svg_open(w, h, uid)]
    g.append(f'<defs>{radial_mask(uid, w, h, w * .5, h * .5, w * .48, 1, 0)}</defs>')
    # 两版方案的对照：左右两块
    g.append(f'<rect x="{w * .08}" y="{h * .16}" width="{w * .38}" height="{h * .68}" fill="{PAPER}" stroke="{INK}" stroke-width="2.2"/>')
    g.append(f'<rect x="{w * .54}" y="{h * .16}" width="{w * .38}" height="{h * .68}" fill="{ACC}"/>')
    g.append(f'<rect x="{w * .54}" y="{h * .16}" width="{w * .38}" height="{h * .68}" stroke="{INK}" stroke-width="2.2"/>')
    g.append(f'<g mask="url(#rk{uid})"><rect x="{w * .08}" y="{h * .16}" width="{w * .38}" height="{h * .68}" fill="url(#d{uid})"/></g>')
    g.append(label(w * .11, h * .23, "A", 34, INK, .9, "start", "0", 600))
    g.append(label(w * .57, h * .23, "B", 34, PAPER, .95, "start", "0", 600))
    g.append(label(w * .08, h * .90, "TWO DIRECTIONS  /  PICK ONE", 19, INK, .5))
    return "".join(g) + svg_close(w, h, uid)


# ---------------------------------------------------------------- 输出

JOBS = {
    "cover-01.svg": (1600, 1000, cover_archive, "01"),
    "cover-02.svg": (1600, 1000, cover_daylight, "02"),
    "cover-03.svg": (1600, 1000, cover_ascend, "03"),
    "cover-04.svg": (1600, 1000, cover_paper, "04"),
    "cover-05.svg": (1600, 1000, cover_sound, "05"),
    "cover-06.svg": (1600, 1000, cover_meridian, "06"),
    "hero-plate.svg": (900, 1200, hero_plate, "hp"),
    "about-plate.svg": (900, 1200, about_plate, "ap"),
    "detail-01.svg": (1200, 900, detail_a, "d1"),
    "detail-02.svg": (1200, 900, detail_b, "d2"),
    "detail-03.svg": (1200, 900, detail_c, "d3"),
}


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, (w, h, fn, uid) in JOBS.items():
        body = fn(w, h, uid)
        path = os.path.join(OUT, name)
        io.open(path, "w", encoding="utf-8").write(body)
        print("%-16s %6d B" % (name, os.path.getsize(path)))


if __name__ == "__main__":
    main()
