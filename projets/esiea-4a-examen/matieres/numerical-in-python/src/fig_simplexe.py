"""Figures de la page simplexe-zero.html. Usage : python3 -I fig_simplexe.py <dossier>"""
import sys
src = open(__file__.replace('fig_simplexe.py', 'figures.py')).read().split('def T(')[0]
exec(src)  # Plot, save, couleurs (OUT = sys.argv[1])

def base(q):
    reg = [(0, 0), (400, 0), (300, 200), (100, 300), (0, 300)]
    q.poly(reg, '#dbeafe', BLEU, .85)
    q.axes(xt=[0, 100, 200, 300, 400, 500], yt=[0, 100, 200, 300, 400], xl='x<tspan font-size="10" dy="3">A</tspan>', yl='x<tspan font-size="10" dy="3">B</tspan>')
    q.line(400, 0, 165, 470, BLEU, 1.6); q.line(0, 350, 520, 90, ORANGE, 1.6); q.line(0, 300, 520, 300, VERT, 1.6)
    q.text(180, 450, 'fraises', BLEU, 11.5); q.text(440, 128, 'lait', ORANGE, 11.5); q.text(440, 312, 'sucre', VERT, 11.5)

# 1. les sommets et les variables nulles
q = Plot(0, 520, 0, 470, 60, 25, 430, 360); base(q)
S = [(0, 0, 'x<tspan font-size="9" dy="3">A</tspan><tspan dy="-3"> = x</tspan><tspan font-size="9" dy="3">B</tspan><tspan dy="-3"> = 0</tspan>', 8, -10),
     (400, 0, 'x<tspan font-size="9" dy="3">B</tspan><tspan dy="-3"> = e</tspan><tspan font-size="9" dy="3">1</tspan><tspan dy="-3"> = 0</tspan>', -30, -12),
     (300, 200, 'e<tspan font-size="9" dy="3">1</tspan><tspan dy="-3"> = e</tspan><tspan font-size="9" dy="3">2</tspan><tspan dy="-3"> = 0</tspan>', 10, -6),
     (100, 300, 'e<tspan font-size="9" dy="3">2</tspan><tspan dy="-3"> = e</tspan><tspan font-size="9" dy="3">3</tspan><tspan dy="-3"> = 0</tspan>', 6, -12),
     (0, 300, 'x<tspan font-size="9" dy="3">A</tspan><tspan dy="-3"> = e</tspan><tspan font-size="9" dy="3">3</tspan><tspan dy="-3"> = 0</tspan>', 8, 18)]
for x, y, t, dx, dy in S:
    q.dot(x, y, ROUGE, 5); q.text(x, y, t, ROUGE, 12, dx=dx, dy=dy, weight=800)
save('sommets', 520, 420, q.svg(), 'Chaque sommet : deux variables valent 0')

# 2. le chemin du simplexe
q = Plot(0, 520, 0, 470, 60, 25, 430, 360); base(q)
P = [(0, 0), (0, 300), (100, 300), (300, 200)]
for a, b in zip(P, P[1:]): q.path([a, b], VIOLET, 3.5, arrow='flp')
for (x, y, t, dx, dy) in [(0, 0, '① départ : z = 0', 10, -10), (0, 300, '② z = 1500', 10, 20), (100, 300, '③ z = 1900', 8, -12), (300, 200, '④ z = 2200 : STOP', 12, -6)]:
    q.dot(x, y, VIOLET, 6); q.text(x, y, t, VIOLET, 12.5, dx=dx, dy=dy, weight=800)
save('chemin', 520, 420, q.svg(), 'Le chemin du simplexe sur les yaourts')
print('ok')
