"""Shared isometric 3x3 grid with the approved CFOP fill and separator style."""
import json

def cube_symbol(masks, style=None):
    selected = style is not None and any(any(face) for face in masks)
    faces=[((12,2),(22,7),(2,7)),((2,7),(12,12),(2,18)),((12,12),(22,7),(12,23))]
    parts=['<g stroke-width=".65" stroke-opacity=".75" stroke-linejoin="round">']
    edges={}
    for f,(origin,u,v) in enumerate(faces):
        def point(a,b):return (origin[0]+(u[0]-origin[0])*a+(v[0]-origin[0])*b,origin[1]+(u[1]-origin[1])*a+(v[1]-origin[1])*b)
        for r in range(3):
            for c in range(3):
                coords=[point(c/3,r/3),point((c+1)/3,r/3),point((c+1)/3,(r+1)/3),point(c/3,(r+1)/3)]
                d='M'+' L'.join(f'{x:.3f} {y:.3f}' for x,y in coords)+'Z'
                active=bool(masks[f][r*3+c])
                if selected:
                    fill=style['fill'] if active else 'currentColor'
                    opacity=style['fill_opacity'] if active else style['inactive_opacity']
                    parts.append(f'<path d="{d}" fill="{fill}" fill-opacity="{opacity}" stroke="none"/>')
                    points=[tuple(round(v,3) for v in point) for point in coords]
                    for i,a in enumerate(points):
                        b=points[(i+1)%4];key=tuple(sorted([a,b]))
                        edges.setdefault(key,[]).append(active)
                else:
                    opacity=(.64,.38,.5)[f] if active else .025
                    parts.append(f'<path d="{d}" fill="currentColor" fill-opacity="{opacity}"/>')
    parts.append('</g>')
    if selected:
        parts.append('<g fill="none" stroke-linecap="round" stroke-linejoin="round">')
        for (a,b),owners in edges.items():
            grid=style['solved_grid'] if len(owners)>1 and all(owners) else style['regular_grid']
            d=f'M{a[0]:.3f} {a[1]:.3f}L{b[0]:.3f} {b[1]:.3f}'
            parts.append(f'<path d="{d}" stroke="{grid["color"]}" stroke-width="{grid["width"]}" stroke-opacity="{grid["opacity"]}"/>')
        parts.append('</g><path stroke-width="1" d="M12 2 22 7v11l-10 5-10-5V7Z"/>')
    else:
        parts.append('<path stroke-width="1" d="M12 2 22 7v11l-10 5-10-5V7Z M2 7l10 5 10-5M12 12v11"/>')
    return ''.join(parts)

def add_symbols(icons,root):
    empty=[0]*9;full=[1]*9;cross=[0,1,0,1,1,1,0,1,0];lower=[0,0,0,1,1,1,1,1,1]
    corners=[1,0,1,1,1,1,1,1,1]
    cross_side=[0,1,0,0,1,0,0,0,0]
    masks={'cube':[empty,empty,empty],'cross':[cross,cross_side,cross_side],'f2l':[empty,lower,lower],'oll':[full,lower,lower],'pll':[full,full,full]}
    masks.update(json.loads((root/'design/cube-symbols.json').read_text()))
    masks.update({'cross_basics':masks['cross'],'cross_examples':masks['cross'],'oll_edges':[cross,lower,lower],'oll_corners':masks['oll'],'pll_corners':[full,corners,corners],'pll_edges':masks['pll']})
    style=json.loads((root/'design/cube-symbol-style.json').read_text())
    icons.update({name:cube_symbol(mask,style) for name,mask in masks.items()})
