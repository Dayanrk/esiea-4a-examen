"""Génère les figures SVG de la page Numerical in Python (courbes calculées, pas dessinées à la main).
Usage : python3 -I figures.py <dossier de sortie>  -> un fichier <nom>.svg par figure."""
import sys, math, os
import numpy as np

OUT = sys.argv[1]
ENCRE, GRIS, TRAIT = '#1c2333', '#5b6478', '#d9dde6'
BLEU, VERT, ORANGE, ROUGE, VIOLET, ROSE = '#2554c7', '#127a4a', '#d97706', '#b42318', '#6d28d9', '#be185d'

def fmt(v):
    s = f'{v:.1f}'
    return s[:-2] if s.endswith('.0') else s

class Plot:
    """Repère : données (x0..x1, y0..y1) -> zone (left, top, w, h) en pixels."""
    def __init__(self, x0, x1, y0, y1, left, top, w, h):
        self.x0, self.x1, self.y0, self.y1 = x0, x1, y0, y1
        self.l, self.t, self.w, self.h = left, top, w, h
        self.el = []
    def X(self, x): return self.l + (x - self.x0) / (self.x1 - self.x0) * self.w
    def Y(self, y): return self.t + (self.y1 - y) / (self.y1 - self.y0) * self.h
    def P(self, x, y): return f'{fmt(self.X(x))},{fmt(self.Y(y))}'
    def add(self, s): self.el.append(s); return self
    def axes(self, xt=(), yt=(), xl='', yl='', grid=True, xlab=None, ylab=None):
        g = []
        for t in xt:
            if grid: g.append(f'<line x1="{fmt(self.X(t))}" y1="{self.t}" x2="{fmt(self.X(t))}" y2="{self.t+self.h}" stroke="#eef0f4"/>')
            g.append(f'<text x="{fmt(self.X(t))}" y="{self.t+self.h+15}" font-size="11" fill="{GRIS}" text-anchor="middle">{(xlab or {}).get(t, fmt(t))}</text>')
        for t in yt:
            if grid: g.append(f'<line x1="{self.l}" y1="{fmt(self.Y(t))}" x2="{self.l+self.w}" y2="{fmt(self.Y(t))}" stroke="#eef0f4"/>')
            g.append(f'<text x="{self.l-6}" y="{fmt(self.Y(t)+4)}" font-size="11" fill="{GRIS}" text-anchor="end">{(ylab or {}).get(t, fmt(t))}</text>')
        # axes passant par 0 si visible, sinon bord
        ya = 0 if self.y0 <= 0 <= self.y1 else self.y0
        xa = 0 if self.x0 <= 0 <= self.x1 else self.x0
        g.append(f'<line x1="{self.l}" y1="{fmt(self.Y(ya))}" x2="{self.l+self.w+8}" y2="{fmt(self.Y(ya))}" stroke="{ENCRE}" stroke-width="1.3" marker-end="url(#fl)"/>')
        g.append(f'<line x1="{fmt(self.X(xa))}" y1="{self.t+self.h}" x2="{fmt(self.X(xa))}" y2="{self.t-8}" stroke="{ENCRE}" stroke-width="1.3" marker-end="url(#fl)"/>')
        if xl: g.append(f'<text x="{self.l+self.w+12}" y="{fmt(self.Y(ya)+4)}" font-size="13" font-style="italic" fill="{ENCRE}">{xl}</text>')
        if yl: g.append(f'<text x="{fmt(self.X(xa)+6)}" y="{self.t-10}" font-size="13" font-style="italic" fill="{ENCRE}">{yl}</text>')
        self.el = g + self.el
        return self
    def curve(self, f, a, b, n=300, color=BLEU, w=2.2, dash='', clip=True):
        pts, segs = [], []
        for x in np.linspace(a, b, n):
            y = f(x)
            if clip and (y > self.y1 + (self.y1-self.y0)*0.05 or y < self.y0 - (self.y1-self.y0)*0.05 or not np.isfinite(y)):
                if len(pts) > 1: segs.append(pts)
                pts = []; continue
            pts.append(self.P(x, y))
        if len(pts) > 1: segs.append(pts)
        for s in segs:
            self.add(f'<polyline points="{" ".join(s)}" fill="none" stroke="{color}" stroke-width="{w}"{f" stroke-dasharray={chr(34)}{dash}{chr(34)}" if dash else ""}/>')
        return self
    def line(self, x1, y1, x2, y2, color=ENCRE, w=1.6, dash='', arrow=''):
        d = f' stroke-dasharray="{dash}"' if dash else ''
        m = f' marker-end="url(#{arrow})"' if arrow else ''
        return self.add(f'<line x1="{fmt(self.X(x1))}" y1="{fmt(self.Y(y1))}" x2="{fmt(self.X(x2))}" y2="{fmt(self.Y(y2))}" stroke="{color}" stroke-width="{w}"{d}{m}/>')
    def poly(self, pts, fill, stroke='none', op=1):
        return self.add(f'<polygon points="{" ".join(self.P(*p) for p in pts)}" fill="{fill}" stroke="{stroke}" opacity="{op}"/>')
    def path(self, pts, color, w=2, dash='', arrow=''):
        d = f' stroke-dasharray="{dash}"' if dash else ''
        m = f' marker-end="url(#{arrow})"' if arrow else ''
        return self.add(f'<polyline points="{" ".join(self.P(*p) for p in pts)}" fill="none" stroke="{color}" stroke-width="{w}"{d}{m}/>')
    def dot(self, x, y, color=ENCRE, r=4.5, stroke='#fff'):
        return self.add(f'<circle cx="{fmt(self.X(x))}" cy="{fmt(self.Y(y))}" r="{r}" fill="{color}" stroke="{stroke}" stroke-width="1.5"/>')
    def text(self, x, y, s, color=ENCRE, size=12.5, anchor='start', dx=0, dy=0, weight=600, italic=False):
        it = ' font-style="italic"' if italic else ''
        return self.add(f'<text x="{fmt(self.X(x)+dx)}" y="{fmt(self.Y(y)+dy)}" font-size="{size}" fill="{color}" text-anchor="{anchor}" font-weight="{weight}"{it}>{s}</text>')
    def svg(self): return '\n'.join(self.el)

def save(name, W, H, body, label):
    s = f'<svg viewBox="0 0 {W} {H}" width="{W}" role="img" aria-label="{label}">\n{body}\n</svg>'
    open(os.path.join(OUT, name + '.svg'), 'w').write(s)

def T(x, y, s, size=12.5, color=ENCRE, anchor='middle', weight=600, italic=False):
    it = ' font-style="italic"' if italic else ''
    return f'<text x="{fmt(x)}" y="{fmt(y)}" font-size="{size}" fill="{color}" text-anchor="{anchor}" font-weight="{weight}"{it}>{s}</text>'

# ---------- 1. cycle hamiltonien ----------
pos = {'s': (110, 240), 'A': (330, 60), 'B': (390, 230), 'C': (90, 80)}
tpos = {('s', 'A'): 0.68, ('B', 'C'): 0.72}
ar = [('s', 'A', 15), ('s', 'B', 25), ('s', 'C', 21), ('A', 'B', 18), ('A', 'C', 17), ('B', 'C', 20)]
b = []
for u, v, t in ar:
    (x1, y1), (x2, y2) = pos[u], pos[v]
    b.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#9aa3b5" stroke-width="2"/>')
    tt = tpos.get((u, v), 0.5)
    mx, my = x1 + tt*(x2-x1), y1 + tt*(y2-y1)
    b.append(f'<rect x="{mx-17}" y="{my-11}" width="34" height="20" rx="5" fill="#fff" stroke="{TRAIT}"/>')
    b.append(T(mx, my+4, f'{t} min', 11.5, GRIS))
# chemin optimal s A B C s
b.append(f'<polyline points="110,240 330,60 390,230 90,80 110,240" fill="none" stroke="{VERT}" stroke-width="3" stroke-dasharray="7 5" opacity=".75"/>')
for k, (x, y) in pos.items():
    b.append(f'<circle cx="{x}" cy="{y}" r="17" fill="{"#fde7c7" if k=="s" else "#e8eefc"}" stroke="{ENCRE}" stroke-width="2"/>')
    b.append(T(x, y+5, k, 15, ENCRE, weight=800, italic=(k == 's')))
b.append(T(240, 290, 'en vert : s → A → B → C → s = 15 + 18 + 20 + 21 = 74 min', 12.5, VERT))
save('hamilton', 480, 305, '\n'.join(b), 'Graphe des temps de trajet entre s, A, B et C')

# ---------- 2. enclos ----------
p = Plot(0, 5.3, 0, 7, 50, 25, 380, 200)
p.axes(xt=[0, 1, 2, 2.5, 3, 4, 5], yt=[0, 2, 4, 6, 6.25], xl='l', yl='S(l)', ylab={6.25: '6,25', 6: ''}, xlab={2.5: '2,5'})
p.curve(lambda l: (5-l)*l, 0, 5, color=BLEU, w=2.6)
p.line(2.5, 0, 2.5, 6.25, ROUGE, 1.4, '5 4'); p.line(0, 6.25, 2.5, 6.25, ROUGE, 1.4, '5 4'); p.dot(2.5, 6.25, ROUGE)
p.text(2.65, 6.55, 'S′(2,5) = 0 : maximum', ROUGE)
p.text(4.1, 2.4, 'S(l) = (5 − l) × l', BLEU)
save('enclos', 470, 255, p.svg(), 'Surface de l’enclos en fonction de la largeur')

# ---------- 3. quatre exemples de minimisation ----------
panels = []
W = 230
def mini(i, f, a, b, y0, y1, titre, note, marks=(), xt=(), yt=(), xlab=None, region=None):
    ox = (i % 4) * W
    q = Plot(a, b, y0, y1, ox + 34, 38, W - 56, 120)
    if region: q.poly([(region[0], y0), (region[1], y0), (region[1], y1), (region[0], y1)], '#e8eefc', op=.7)
    q.axes(xt=xt, yt=yt, xlab=xlab)
    q.curve(f, a, b, color=BLEU)
    for (x, y) in marks: q.dot(x, y, ROUGE)
    panels.append(T(ox + W/2, 18, titre, 12.5, ENCRE, weight=700))
    panels.append(T(ox + W/2, 192, note, 11.5, ROUGE if 'pas' in note else VERT, weight=700))
    panels.append(q.svg())
mini(0, lambda x: -x*x, -4, 1, -16, 2, 'min −x², x ≤ 0', 'pas de solution (→ −∞)', xt=[-4, -2, 0], yt=[-16, -8, 0], region=(-4, 0))
mini(1, np.exp, -5, 1.2, -0.3, 3.3, 'min eˣ, x ≤ 0', 'pas de solution (→ 0 jamais atteint)', xt=[-4, -2, 0], yt=[0, 1, 2, 3], region=(-5, 0))
mini(2, np.sin, -math.pi, 2*math.pi, -1.4, 1.4, 'min sin x, −π ≤ x ≤ 2π', 'deux minimiseurs : −π/2 et 3π/2', marks=[(-math.pi/2, -1), (3*math.pi/2, -1)],
     xt=[-math.pi, -math.pi/2, 0, math.pi, 3*math.pi/2, 2*math.pi], yt=[-1, 1],
     xlab={-math.pi: '−π', -math.pi/2: '−π/2', 0: '0', math.pi: 'π', 3*math.pi/2: '3π/2', 2*math.pi: '2π'})
mini(3, lambda x: np.log(x) if x > 0 else np.nan, 0.15, 8, -1, 2.4, 'min ln x, x ≥ e', 'un seul minimiseur : x* = e, min = 1', marks=[(math.e, 1)], xt=[1, math.e, 5, 7], yt=[0, 1, 2], xlab={math.e: 'e'}, region=(math.e, 8))
save('min4', 4*W, 205, '\n'.join(panels), 'Quatre problèmes de minimisation')

# ---------- 4. yaourts : région réalisable et droites de niveau ----------
def yaourts(name, chemin=False):
    q = Plot(0, 520, 0, 470, 60, 25, 430, 360)
    reg = [(0, 0), (400, 0), (300, 200), (100, 300), (0, 300)]
    q.poly(reg, '#dbeafe', BLEU, .85)
    q.axes(xt=[0, 100, 200, 300, 400, 500], yt=[0, 100, 200, 300, 400], xl='x<tspan font-size="10" dy="3">A</tspan>', yl='x<tspan font-size="10" dy="3">B</tspan>')
    q.line(400, 0, 165, 470, BLEU, 1.8)                       # 2xA + xB = 800
    q.line(0, 350, 520, 350 - 260, ORANGE, 1.8)               # xA + 2xB = 700
    q.line(0, 300, 520, 300, VERT, 1.8)                       # xB = 300
    q.text(178, 445, '2x<tspan font-size="9" dy="3">A</tspan><tspan dy="-3"> + x</tspan><tspan font-size="9" dy="3">B</tspan><tspan dy="-3"> = 800 (fraises)</tspan>', BLEU, 11.5)
    q.text(20, 362, 'x<tspan font-size="9" dy="3">A</tspan><tspan dy="-3"> + 2x</tspan><tspan font-size="9" dy="3">B</tspan><tspan dy="-3"> = 700 (lait)</tspan>', ORANGE, 11.5)
    q.text(410, 310, 'x<tspan font-size="9" dy="3">B</tspan><tspan dy="-3"> = 300 (sucre)</tspan>', VERT, 11.5)
    if not chemin:
        q.line(0, 200, 250, 0, '#9aa3b5', 1.4, '6 5'); q.text(255, 12, 'z = 1000', GRIS, 11.5)
        q.line(0, 440, 520, (2200 - 4*520)/5, ROUGE, 1.8, '6 5'); q.text(470, 55, 'z = 2200', ROUGE, 12)
        q.line(150, 150, 150 + 4*14, 150 + 5*14, ENCRE, 1.8, '', 'fl'); q.text(214, 228, '(4, 5)', ENCRE, 11.5)
        for (x, y, z, dx, dy) in [(0, 0, 0, 8, -8), (400, 0, 1600, 6, -10), (300, 200, 2200, 10, -4), (100, 300, 1900, -4, -12), (0, 300, 1500, 8, 18)]:
            q.dot(x, y, ROUGE if z == 2200 else ENCRE, 5.5 if z == 2200 else 4.5)
            q.text(x, y, f'({x}, {y}) : z = {z}', ROUGE if z == 2200 else ENCRE, 11.5, dx=dx, dy=dy, weight=700)
    else:
        q.path([(0, 0), (400, 0)], VERT, 3.5, arrow='flv'); q.path([(400, 0), (300, 200)], VERT, 3.5, arrow='flv')
        for (x, y, z, dx, dy, txt) in [(0, 0, 0, 8, -10, 'départ (0, 0), z = 0'), (400, 0, 1600, -40, -12, '(400, 0), z = 1600'), (300, 200, 2200, 12, -6, '(300, 200), z = 2200 : STOP')]:
            q.dot(x, y, VERT, 6); q.text(x, y, txt, VERT, 12, dx=dx, dy=dy, weight=700)
        q.text(140, 40, '1re arête : on augmente x<tspan font-size="9" dy="3">A</tspan>', VERT, 11.5)
    save(name, 520, 420, q.svg(), 'Région réalisable du problème des yaourts')
yaourts('yaourts'); yaourts('geo', chemin=True)

# ---------- 5. quatre possibilités ----------
panels = []
W = 230
def cas(i, titre, note, ok, body):
    ox = i * W
    q = Plot(-0.5, 7.5, -0.5, 7.5, ox + 26, 34, W - 50, 160)
    body(q)
    q.axes(xt=[0, 3, 5], yt=[0, 3, 5], xl='x', yl='y', grid=False)
    panels.append(T(ox + W/2, 16, titre, 12.5, ENCRE, weight=700))
    panels.append(T(ox + W/2, 228, note, 11.5, VERT if ok else ROUGE, weight=700))
    panels.append(q.svg())
def reg_ub(q):  # x <= 5, x + y >= 3, x,y >= 0 (non bornée vers le haut)
    q.poly([(0, 3), (3, 0), (5, 0), (5, 7.5), (0, 7.5)], '#dbeafe', 'none', .9)
    q.line(0, 3, 3, 0, BLEU, 1.6); q.line(5, 0, 5, 7.5, BLEU, 1.6)
def c1(q):
    reg_ub(q)
    for z in [3, 5, 7]: q.line(0, z/2, min(z, 7.5), (z - min(z, 7.5))/2, ROUGE if z == 3 else '#c7cbd6', 1.4, '5 4')
    q.dot(3, 0, ROUGE, 5.5); q.text(3, 0, '(3, 0)', ROUGE, 11, dx=-6, dy=-8)
def c2(q):
    reg_ub(q)
    q.line(2, 3, 2, 6.5, ROUGE, 2, '', 'flr'); q.text(2, 6.2, 'z → +∞', ROUGE, 11, dx=6)
def c3(q):
    q.line(0, 3, 3, 0, BLEU, 1.6); q.line(5, 0, 5, 7.5, BLEU, 1.6)
    q.text(0.3, 6.6, 'x + y ≤ −1 :', ROUGE, 11); q.text(0.3, 5.7, 'incompatible', ROUGE, 11); q.text(0.3, 4.8, 'avec x, y ≥ 0', ROUGE, 11)
def c4(q):
    reg_ub(q)
    q.line(5, 0, 5, 7.5, ROUGE, 4); q.text(5, 4, 'x = 5', ROUGE, 11, dx=6)
cas(0, 'min x + 2y', 'une solution : (3, 0), z = 3', True, c1)
cas(1, 'max x + 2y', 'non borné : z = +∞', False, c2)
cas(2, 'max x + 2y, + x + y ≤ −1', 'aucune solution réalisable', False, c3)
cas(3, 'max x', 'infinité : x = 5, ∀ y ≥ 0', True, c4)
save('cas4', 4*W, 240, '\n'.join(panels), 'Les quatre cas possibles d’un programme linéaire')

# ---------- 6. convexité ----------
b = []
b.append('<path d="M40 150 C 30 80, 110 30, 170 60 S 220 150, 150 170 S 50 200, 40 150 Z" fill="#dbeafe" stroke="#2554c7" stroke-width="2"/>')
b.append(f'<line x1="70" y1="150" x2="175" y2="80" stroke="{VERT}" stroke-width="2.4"/><circle cx="70" cy="150" r="4.5" fill="{VERT}"/><circle cx="175" cy="80" r="4.5" fill="{VERT}"/>')
b.append(T(80, 172, 'x', 13, VERT, italic=True)); b.append(T(186, 75, 'y', 13, VERT, italic=True))
b.append(T(120, 210, 'convexe : le segment [x, y]', 12, VERT)); b.append(T(120, 228, 'reste dedans', 12, VERT))
b.append('<path d="M290 160 L 300 50 L 360 120 L 420 50 L 430 160 Z" fill="#fde7e7" stroke="#b42318" stroke-width="2"/>')
b.append(f'<line x1="310" y1="70" x2="410" y2="70" stroke="{ROUGE}" stroke-width="2.4"/><circle cx="310" cy="70" r="4.5" fill="{ROUGE}"/><circle cx="410" cy="70" r="4.5" fill="{ROUGE}"/>')
b.append(T(360, 210, 'pas convexe :', 12, ROUGE)); b.append(T(360, 228, 'le segment sort', 12, ROUGE))
b.append('<polygon points="510,170 600,170 640,110 590,50 520,80" fill="#ede9fe" stroke="#6d28d9" stroke-width="2"/>')
for (x, y) in [(510, 170), (600, 170), (640, 110), (590, 50), (520, 80)]: b.append(f'<circle cx="{x}" cy="{y}" r="5" fill="{VIOLET}"/>')
b.append(f'<circle cx="620" cy="140" r="5" fill="#fff" stroke="{VIOLET}" stroke-width="2"/>')
b.append(T(580, 210, 'polyèdre convexe : sommets (●)', 12, VIOLET)); b.append(T(580, 228, '= points extrêmes', 12, VIOLET)); b.append(T(580, 246, '○ n’en est pas un', 12, VIOLET))
save('convexe', 700, 258, '\n'.join(b), 'Ensemble convexe, non convexe et points extrêmes')

# ---------- 7. voitures : primal et dual ----------
b = []
q = Plot(0, 450, 0, 650, 60, 42, 260, 300)
q.poly([(0, 0), (300, 0), (200, 200), (0, 400)], '#dbeafe', BLEU, .85)
q.axes(xt=[0, 100, 200, 300, 400], yt=[0, 200, 400, 600], xl='x', yl='y', grid=True)
q.line(0, 400, 400, 0, ORANGE, 1.8); q.line(0, 600, 300, 0, VIOLET, 1.8)
q.text(355, 70, 'x + y = 400', ORANGE, 11); q.text(110, 445, '2x + y = 600', VIOLET, 11)
q.line(0, 520, 325, 0, ROUGE, 1.5, '6 5')
q.dot(200, 200, ROUGE, 5.5); q.text(200, 200, '(200, 200)', ROUGE, 11.5, dx=10, dy=-20, weight=800)
q.text(200, 200, 'z = 5 200 000 €', ROUGE, 11.5, dx=10, dy=-6, weight=800)
b.append(T(205, 16, 'Fabricant (primal) : max 16 000x + 10 000y', 12.5, ENCRE, weight=700)); b.append(q.svg())
q = Plot(0, 18000, 0, 17000, 420, 42, 260, 300)
q.poly([(0, 17000), (0, 10000), (4000, 6000), (16000, 0), (18000, 0), (18000, 17000)], '#dcfce7', 'none', .9)
q.axes(xt=[0, 4000, 10000, 16000], yt=[0, 6000, 10000, 16000], xl='u', yl='v', grid=True, xlab={4000: '4000', 10000: '10 000', 16000: '16 000'}, ylab={6000: '6000', 10000: '10 000', 16000: '16 000'})
q.line(0, 8000, 16000, 0, VIOLET, 1.8); q.line(0, 10000, 10000, 0, ORANGE, 1.8)
q.text(9200, 4600, 'u + 2v = 16 000', VIOLET, 11); q.text(1200, 11200, 'u + v = 10 000', ORANGE, 11)
q.line(0, 5200000/600, 13000, 0, ROUGE, 1.5, '6 5')
q.dot(4000, 6000, ROUGE, 5.5); q.text(4000, 6000, '(4000, 6000)', ROUGE, 11.5, dx=10, dy=-20, weight=800)
q.text(4000, 6000, 'p = 5 200 000 €', ROUGE, 11.5, dx=10, dy=-6, weight=800)
b.append(T(550, 16, 'Concurrent (dual) : min 400u + 600v', 12.5, ENCRE, weight=700)); b.append(q.svg())
save('voitures', 720, 377, '\n'.join(b), 'Problème des voitures et problème du concurrent')

# ---------- 8. fonction de degré 4 ----------
f = lambda x: x**4 - 11*x**3 + 41*x**2 - 61*x + 30
fp = lambda x: 4*x**3 - 33*x**2 + 82*x - 61
crit = sorted(np.roots([4, -33, 82, -61]).real)
def quartic(name, steps=None, title=None, newton=False):
    q = Plot(0, 6, -10, 10, 90, 25, 430, 260)
    q.axes(xt=[0, 1, 2, 3, 4, 5, 6], yt=[-10, -5, 0, 5, 10], xl='x', yl='f(x)')
    q.curve(f, 0, 6, color=BLEU, w=2.4)
    if steps is None:
        for c, lab, col in zip(crit, ['minimum local', 'maximum local', 'minimum global'], [ORANGE, GRIS, ROUGE]):
            q.dot(c, f(c), col, 5.5); q.line(c, f(c), c, -10, col, 1, '4 4')
            q.text(c, f(c), f'{lab}', col, 11.5, anchor='middle', dy=(-12 if lab == 'maximum local' else 22), weight=800)
            q.text(c, f(c), f'x ≈ {c:.2f}'.replace('.', ','), col, 11, anchor='middle', dy=(-26 if lab == 'maximum local' else 36))
        # signe de f'
        signs = [(0.7, '−'), (1.39, '0'), (1.96, '+'), (2.53, '0'), (3.43, '−'), (4.33, '0'), (5.2, '+')]
        q.add(T(q.X(-0.05), q.Y(-10)+34, 'signe de f′ :', 11.5, ENCRE, 'end'))
        for x, s in signs:
            q.add(T(q.X(x), q.Y(-10)+34, s, 14, ROUGE if s == '−' else (VERT if s == '+' else ENCRE), weight=800))
        H = 330
    else:
        pts = []
        for x in steps:
            pts.append((x, f(x)))
        q.path(pts, ROUGE, 1.4, '3 3')
        for i, (x, y) in enumerate(pts):
            q.dot(x, y, ROUGE if i else VERT, 4 if i else 5.5)
        q.text(pts[0][0], pts[0][1], 'x₀ = 5', VERT, 11.5, dx=8, dy=0, weight=800)
        if title: q.add(T(280, 14, title, 12.5, ENCRE, weight=700))
        H = 310
    save(name, 540, H, q.svg(), 'Courbe de f(x) = (x − 1)(x − 2)(x − 3)(x − 5)')
quartic('quartique')
xs = [5.0]
for k in range(39): xs.append(xs[-1] - 0.01*fp(xs[-1]))
quartic('gd001', xs, 'α = 0,01 : 39 itérations, x* ≈ 4,33, f(x*) ≈ −6,91')
xs = [5.0]
for k in range(14): xs.append(xs[-1] - 0.1*fp(xs[-1]))
quartic('gd01', xs, 'α = 0,1 : x₁ = 2,6, …, puis oscillations entre ≈ 4,10 et ≈ 4,48')

# ---------- 9. Newton : tangente à f′ ----------
q = Plot(3.9, 5.3, -12, 30, 50, 20, 460, 250)
q.axes(xt=[4, 4.5, 5], yt=[-10, 0, 10, 20, 30], xl='x', yl='f′(x)', xlab={4: '4', 4.5: '4,5', 5: '5'})
q.curve(fp, 3.9, 5.3, color=BLEU, w=2.4)
fpp = lambda x: 12*x*x - 66*x + 82
x0 = 5.0; x1 = x0 - fp(x0)/fpp(x0)
q.curve(lambda x: fp(x0) + fpp(x0)*(x - x0), 4.4, 5.25, color=ORANGE, w=1.8, dash='6 4')
q.dot(x0, fp(x0), ENCRE); q.line(x0, fp(x0), x0, 0, GRIS, 1, '3 3')
q.dot(x1, 0, ROUGE, 5.5); q.dot(crit[2], 0, VERT, 5.5)
q.text(x0, fp(x0), 'f′(5) = 24, f″(5) = 52', ENCRE, 11.5, dx=-150, dy=-4)
q.text(x1, 0, 'x₁ = 5 − 24/52 ≈ 4,538', ROUGE, 11.5, dx=6, dy=20, anchor='start', weight=800)
q.text(crit[2], 0, 'x* ≈ 4,326', VERT, 11.5, dy=18, anchor='middle', weight=800)
q.text(4.62, 22, 'tangente à f′ en x₀', ORANGE, 11.5)
save('newton', 540, 300, q.svg(), 'Méthode de Newton : la tangente à f′ coupe l’axe en x₁')

# ---------- 10. lignes de niveau + pas optimal (exemples 1 et 2) ----------
def contours(name, Q, title, iters):
    Q = np.array(Q, float); bvec = np.array([3., 3.])
    fx = lambda X: 0.5*X@Q@X - bvec@X
    xs_ = np.linalg.solve(Q, bvec); fs = fx(xs_)
    q = Plot(-4, 6, -8, 6, 40, 40, 300, 300*14/10*0.93)
    q.axes(xt=[-4, -2, 0, 2, 4, 6], yt=[-8, -6, -4, -2, 0, 2, 4, 6], xl='x₁', yl='x₂', grid=False)
    lam = np.diag(Q)
    for lev in [0.5, 2, 5, 10, 18, 30, 45, 62, 80]:
        # ellipse 0.5*(l1 (x-x*)^2 + l2 (y-y*)^2) = lev
        t = np.linspace(0, 2*np.pi, 160)
        X = xs_[0] + np.sqrt(2*lev/lam[0])*np.cos(t); Y = xs_[1] + np.sqrt(2*lev/lam[1])*np.sin(t)
        pts = [(a, c) for a, c in zip(X, Y)]
        inside = [(a, c) for a, c in pts]
        q.add(f'<polyline points="{" ".join(q.P(a, max(min(c, 6.3), -8.3)) if -4.3 <= a <= 6.3 else q.P(max(min(a, 6.3), -4.3), max(min(c, 6.3), -8.3)) for a, c in pts)}" fill="none" stroke="#c7d2fe" stroke-width="1.2"/>')
    X = np.array([-2., -7.]); path = [tuple(X)]
    for k in range(iters):
        g = Q@X - bvec; a = (g@g)/(g@Q@g); X = X - a*g; path.append(tuple(X))
    q.path(path, ROUGE, 1.8)
    for i, P_ in enumerate(path): q.dot(*P_, VERT if i == 0 else ROUGE, 5 if i == 0 else 3.2)
    q.dot(*xs_, ENCRE, 4.5)
    q.text(-2, -7, 'X₀ = (−2, −7)', VERT, 11.5, dx=8, dy=4, weight=800)
    q.text(*xs_, f'x* = ({fmt(xs_[0]).replace(".", ",")} ; {fmt(xs_[1])})', ENCRE, 11.5, dx=8, dy=-8, weight=800)
    q.add(T(190, 16, title, 12.5, ENCRE, weight=700))
    return q.svg()
s1 = contours('ex1', [[2, 0], [0, 1]], 'Exemple 1 : x₁² + x₂²/2 − 3(x₁ + x₂)', 4)
s2 = contours('ex2', [[10, 0], [0, 1]], 'Exemple 2 : 5x₁² + x₂²/2 − 3(x₁ + x₂)', 15)
save('pasoptimal', 760, 452, s1 + '\n<g transform="translate(380,0)">' + s2 + '</g>', 'Gradient à pas optimal sur les exemples 1 et 2')

# ---------- 11. fonction convexe : corde au-dessus ----------
q = Plot(-1, 4, -0.5, 9, 40, 20, 300, 200)
q.axes(xt=[], yt=[], xl='', yl='', grid=False)
g = lambda x: (x - 1.3)**2 + 0.5
q.curve(g, -1, 4, color=BLEU, w=2.4)
q.line(-0.4, g(-0.4), 3.6, g(3.6), VERT, 2)
q.dot(-0.4, g(-0.4), VERT); q.dot(3.6, g(3.6), VERT)
q.text(-0.4, 0, 'x', VERT, 12, anchor='middle', dy=16, italic=True); q.text(3.6, 0, 'y', VERT, 12, anchor='middle', dy=16, italic=True)
q.line(-0.4, g(-0.4), -0.4, 0, GRIS, 1, '3 3'); q.line(3.6, g(3.6), 3.6, 0, GRIS, 1, '3 3')
q.text(1.6, 6.6, 'la corde reste au-dessus', VERT, 11.5, anchor='middle')
b1 = q.svg()
q = Plot(-1, 6, -2, 9, 400, 20, 300, 200)
q.axes(xt=[], yt=[], grid=False)
h = lambda x: 0.35*(x-1)**2*(x-4)**2/3 + 0.2*x
q.curve(h, -0.9, 5.9, color=BLEU, w=2.4)
q.line(1, h(1), 4, h(4), ROUGE, 2); q.dot(1, h(1), ROUGE); q.dot(4, h(4), ROUGE)
q.text(2.5, 3.9, 'ici la courbe passe au-dessus', ROUGE, 11.5, anchor='middle')
q.text(2.5, 3.0, 'de la corde : pas convexe', ROUGE, 11.5, anchor='middle')
save('fconvexe', 730, 250, b1 + '\n' + q.svg(), 'Fonction convexe et fonction non convexe')

# ---------- 12. min / col : lignes de niveau ----------
b = []
for k, (titre, typ) in enumerate([('minimum : x² + y²', 'min'), ('col : x² − y²', 'col')]):
    q = Plot(-2, 2, -2, 2, 30 + k*270, 44, 200, 200)
    q.axes(xt=[], yt=[], xl='x', yl='y', grid=False)
    if typ == 'min':
        for r in [0.4, 0.8, 1.2, 1.6, 2.0]:
            t = np.linspace(0, 2*np.pi, 100); q.add(f'<polyline points="{" ".join(q.P(r*math.cos(a), r*math.sin(a)) for a in t)}" fill="none" stroke="#93c5fd" stroke-width="1.4"/>')
        for (x, y) in [(1.2, 0.9), (-1.3, 0.6), (0.4, -1.4)]:
            q.line(x, y, x*0.6, y*0.6, ROUGE, 1.8, arrow='flr')
    else:
        for c in [0.3, 1, 2]:
            for sg in (1, -1):
                yy = np.linspace(-2, 2, 80)
                q.add(f'<polyline points="{" ".join(q.P(sg*math.sqrt(c + v*v), v) for v in yy if abs(math.sqrt(c+v*v)) <= 2.05)}" fill="none" stroke="#fca5a5" stroke-width="1.4"/>')
                xx = np.linspace(-2, 2, 80)
                q.add(f'<polyline points="{" ".join(q.P(v, sg*math.sqrt(c + v*v)) for v in xx if abs(math.sqrt(c+v*v)) <= 2.05)}" fill="none" stroke="#93c5fd" stroke-width="1.4"/>')
        q.line(1.5, 0, 0.7, 0, ROUGE, 1.8, arrow='flr'); q.line(0, 0.6, 0, 1.5, ROUGE, 1.8, arrow='flr')
        q.text(1.3, -0.5, 'monte', ROUGE, 11); q.text(0.1, 1.7, 'descend', BLEU, 11)
    q.dot(0, 0, ENCRE, 4.5)
    b.append(T(130 + k*270, 18, titre, 12.5, ENCRE, weight=700)); b.append(q.svg())
save('col', 520, 264, '\n'.join(b), 'Lignes de niveau autour d’un minimum et d’un col')
print('ok')
