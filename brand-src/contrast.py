# WCAG contrast checker for Hiretide text colours (light + dark themes).
# Usage: python brand-src/contrast.py '<json of theme colours>'
# Normal text needs 4.5:1, large text (24px+, or 19px+ bold) needs 3:1.
def hex2rgb(h): h=h.lstrip('#'); return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def mix(a,b,t):  # t = share of a (like color-mix(in srgb, a t%, b))
    A,B=hex2rgb(a),hex2rgb(b); return '#'+''.join(f'{round((x*t+y*(1-t))*255):02x}' for x,y in zip(A,B))
def lum(h):
    def c(v): return v/12.92 if v<=0.03928 else ((v+0.055)/1.055)**2.4
    r,g,b=[c(v) for v in hex2rgb(h)]; return 0.2126*r+0.7152*g+0.0722*b
def ratio(a,b):
    la,lb=sorted([lum(a),lum(b)],reverse=True); return (la+0.05)/(lb+0.05)
import sys, json
themes=json.loads(sys.argv[1])
for name,t in themes.items():
    print(f'--- {name}')
    rows=[]
    bg=[('paper',t['paper']),('surface',t['surface']),('sunk',t['sunk'])]
    for txt in ['ink','soft','muted','route','teal','coral']:
        for bn,bv in bg: rows.append((f'{txt} on {bn}', ratio(t[txt],bv)))
    rows.append(('placeholder on surface', ratio(mix(t['muted'],t['surface'],.75),t['surface'])))
    for st in ['wishlist','applied','online_test','interview','offer','rejected']:
        col=t['st'][st]; textcol=t.get('sttext',{}).get(st,col)
        rows.append((f'badge {st}', ratio(textcol, mix(col,t['surface'],.12))))
    rows.append(('offer count (st-offer) on surface', ratio(t['st'].get('offer_text',t['st']['offer']),t['surface'])))
    for k,v in rows:
        flag='OK ' if v>=4.5 else ('big' if v>=3 else 'FAIL')
        if v<4.5: print(f'  {flag} {v:4.2f}  {k}')
    print('  (everything else >= 4.5)')
