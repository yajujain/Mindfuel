s = open('../lightbox_left_hand_short/main.js').read()
a = s.index('// ---------- the stack ----------'); b = s.index('for (const k in LAD) ladderOf')
c = s.index('const G0 = GY + 4'); d = s.index('SHOTS.sort(')
e = s.index('const CUES = []'); f = s.index('window.EV = EV.sort')
g = s.index('  // paper words: the name slip'); h = s.index('  for (const f of FL)')
P = open('parts.txt').read().split('\n=====\n')
s1 = s[b:c].replace("o.figs(e); e.restore(); } if (o.em3)", "o.figs(e); e.restore(); } if (o.em3)").replace("mid(e); e.restore(); },", "mid(e); e.restore(); if (o.em2) o.em2(e); },")
assert "o.em2" in s1
open('main.js','w').write(P[0] + s[s.index("const cv = document"):a] + P[1] + s1 + open('shots.js').read() + s[d:e] + P[2] + s[s.index('function subs('):f] + s[f:g] + P[3] + s[h:])
