import random
HUES=['var(--hue-1)','var(--hue-2)','var(--hue-3)','var(--hue-4)','var(--hue-5)','var(--hue-6)']
def art(seed, w=160, h=90, cls=''):
    r=random.Random(seed); bg=r.choice(['var(--inverse)','var(--accent)']+HUES[:3]); c=[x for x in HUES+['var(--canvas)'] if x!=bg]
    s=[f'<svg viewBox="0 0 {w} {h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="{w}" height="{h}" fill="{bg}"/>']
    k=r.randint(0,3)
    for i in range(r.randint(3,5)):
        col=r.choice(c); o=r.choice([1,.9,.8])
        if k==0: s.append(f'<circle cx="{r.randint(0,w)}" cy="{r.randint(0,h)}" r="{r.randint(h//6,h//2)}" fill="{col}" opacity="{o}"/>')
        elif k==1: x=r.randint(-10,w-20); s.append(f'<rect x="{x}" y="{r.randint(-10,h-20)}" width="{r.randint(w//6,w//2)}" height="{r.randint(h//4,h)}" rx="{r.randint(0,12)}" fill="{col}" opacity="{o}"/>')
        elif k==2: cx=r.randint(0,w);cy=r.randint(h//2,h*2); rr=r.randint(h//2,h); s.append(f'<circle cx="{cx}" cy="{cy}" r="{rr}" fill="none" stroke="{col}" stroke-width="{r.randint(6,18)}" opacity="{o}"/>')
        else: s.append(f'<path d="M{r.randint(-20,w//2)} {h} L{r.randint(0,w)} {r.randint(0,h//2)} L{r.randint(w//2,w+20)} {h}Z" fill="{col}" opacity="{o}"/>')
    s.append('</svg>'); return ''.join(s)
