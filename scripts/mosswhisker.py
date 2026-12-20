"""Blender 4.5. Coordinates follow the 1774 x 887 character sheet (Y down)."""
import sys
import bpy, json, math, bmesh
from mathutils import Vector, Matrix
from math import cos,sin,pi,tau
from pathlib import Path
root=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
palette=dict(coat='82722f',shade='665220',hem='a38b38',hood='887027',rim='a68a35',lining='695327',
    pants='7a652f',boot='814d2b',toe='955c32',welt='6d4022',lace='9d6635',cuff='90552e',leather='8a4b23',edge='55301b',flap='a46230',sole='694128',gold='e99d32',
    fur='dfab70',cream='ffdaab',cheek='eab579',chin='e8be90',smile='8c5232',palm='f3b278',ear='f8b576',rose='f69d72',inside='c46d48',nose='e5916d',
    facePaint='ffffff',muzzlePaint='ffffff',nosePaint='ffffff',eyePaint='ffffff',earPaint='ffffff',handPaint='ffffff',lid='865332',brow='432717',whisker='ffdfb9',tail='fda877')
mats={}
for key,h in palette.items():
    m=bpy.data.materials.new(key)
    m.diffuse_color=(*[(int(h[i:i+2],16)/255)**2.2 for i in (0,2,4)],1)
    if key.endswith('Paint'):
        m.use_nodes=True
        nodes=m.node_tree.nodes
        paint=nodes.new('ShaderNodeVertexColor')
        paint.layer_name='Color'
        shader=nodes.get('Principled BSDF')
        m.node_tree.links.new(paint.outputs['Color'],shader.inputs['Base Color'])
        shader.inputs['Roughness'].default_value=1
    if not key.endswith('Paint'):
        m.roughness=.36 if key=='gold' else .59 if key in ('boot','leather','flap','toe','cuff') else .89
        m.metallic=.48 if key=='gold' else 0
    mats[key]=m
# Transfer color from the supplied front elevation onto the curved corneas.
reference=bpy.data.images.load(str(root/'thistle-turnaround.png'))
assert tuple(reference.size)==(1774,887)
pixels=reference.pixels[:]
reference.pack()
def sample(x,y):
    x+=237-.5
    y=887-y-.5
    col,row=math.floor(x),math.floor(y)
    u,v=x-col,y-row
    return [sum(pixels[4*((row+j)*1774+col+i)+channel]*wx*wy
                for i,wx in enumerate((1-u,u)) for j,wy in enumerate((1-v,v)))
            for channel in range(3)]
groups={}
data={}
part='body'
def mesh(c,v,f):
    if c=='handBase':
        offset=len(hand_verts)
        hand_verts.extend(v)
        hand_faces.extend([tuple(offset+k for k in face) for face in f])
        return
    if part.startswith('ankle'):
        # Fan the feet outward from the ankle.
        side=1 if part=='ankle1' else -1
        v=[(x+side*.235*z,y,z-side*.235*(x-side*50)) for x,y,z in v]
    if part=='pack':
        v=[(x,y,z+max(0,-z-95)*.22) for x,y,z in v]
    name=part+' '+c
    if part not in groups:
        groups[part]=bpy.data.collections.new(part)
        bpy.context.scene.collection.children.link(groups[part])
    geo=bpy.data.meshes.new(name)
    geo.from_pydata([(x*.001,-z*.001,(774-y)*.001) for x,y,z in v],[],f)
    bm=bmesh.new()
    bm.from_mesh(geo)
    bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.00001)
    if c in ('facePaint','muzzlePaint','nosePaint'):
        cuts=1 if '--residents' in sys.argv else {'facePaint':12,'muzzlePaint':7,'nosePaint':3}[c]
        bmesh.ops.subdivide_edges(bm,edges=list(bm.edges),cuts=cuts,use_grid_fill=True)
    if c=='earPaint':
        bmesh.ops.subdivide_edges(bm,edges=list(bm.edges),cuts=2,use_grid_fill=True)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    if c in ('facePaint','muzzlePaint','nosePaint'):
        # The sheet's snout is seven pixels to the right of the eye midpoint.
        # Move the actual surface, feathering the offset out before the eyes.
        for vert in bm.verts:
            x=abs(vert.co.x)*1000
            y=774-vert.co.z*1000
            vert.co.x+=.007*max(0,min(1,(y-270)/20))*max(0,min(1,(78-x)/42))
    bm.to_mesh(geo)
    bm.free()
    v=[(p.co.x*1000,774-p.co.z*1000,-p.co.y*1000) for p in geo.vertices]
    geo.materials.append(mats[c])
    obj=bpy.data.objects.new(name,geo)
    groups[part].objects.link(obj)
    if c=='handPaint':
        # Fuse all four digits into the wrist. Keep the crotches and tip profiles.
        remesh=obj.modifiers.new('Unified paw','REMESH')
        remesh.mode='VOXEL'
        remesh.voxel_size=.00155
        smooth=obj.modifiers.new('Soften knuckles','SMOOTH')
        smooth.factor=.78
        smooth.iterations=4
        decimate=obj.modifiers.new('Hand planes','DECIMATE')
        decimate.ratio=.15
        result=obj.evaluated_get(bpy.context.evaluated_depsgraph_get())
        geo=bpy.data.meshes.new_from_object(result)
        obj.modifiers.clear()
        assert len(geo.polygons)>100, "Missing hand surface"
        obj.data=geo
        v=[(p.co.x*1000,774-p.co.z*1000,-p.co.y*1000) for p in geo.vertices]
    geo.calc_loop_triangles()
    if part not in ('head','eye-1','eye1','nose'):
        if c=='handPaint':
            c='palm'
            geo.materials.clear()
            geo.materials.append(mats[c])
        for poly in geo.polygons:
            poly.use_smooth=c not in ('gold','edge','welt','sole')
    out=data.setdefault(part,{}).setdefault(c,[[],[]])
    if c.endswith('Paint'):
        attr=geo.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
        colors=[]
        for i,(x,y,z) in enumerate(v):
            # Byte-backed reference pixels are sRGB. Both vertex-color
            # consumers expect scene-linear values.
            source=sample(x,y)
            if c in ('facePaint','muzzlePaint','nosePaint'):
                if abs(x)>34 and 275<y<329 and source[2]>.58:
                    # Avoid baking the fine pale whiskers onto the cheek.
                    source=min([source,sample(x,y-2),sample(x,y+2)],key=lambda rgb:rgb[2])
                # Keep bare fur under the moving eyes when Thistle blinks.
                if 236<y<284 and 27<abs(x)<63:
                    if source[0]<.55 or source[2]>.58 or 32<abs(x)<56:
                        source=sample(math.copysign(25,x),min(y,268))
                # The brow and lip edges are carried by the face itself.
                if y<180 or (abs(x)>60 and source[0]-source[1]<.08):
                    source=[.39,.24,.135]
                if abs(x)>83 and y>275 and source[2]>.77:
                    source=[.78,.52,.32]
            if c=='earPaint':
                # Sample just inside the drawn outline to exclude the background.
                u=116+(abs(x)-116)*.986
                source=sample(-14+math.copysign(u,x),175+.986*(y-175)+(4 if x>0 and y<120 else 0))
                if source[0]-source[1]<.115 or source[2]>.76:
                    source=[1,.78,.49] if y<118 else [.69,.39,.24]
                # Sunlit top fold on the portion of the ear facing the hood.
                if y<171 and u<110-.55*(y-110):
                    light=max(0,min(1,(157-y)/45))
                    source=[.72+.28*light,.48+.29*light,.27+.21*light]
            rgb=[k/12.92 if k<=.04045 else ((k+.055)/1.055)**2.4 for k in source]
            attr.data[i].color=(*rgb,1)
            colors.extend(round(k,5) for k in rgb)
        if len(out)==2: out.append([])
        out[2].extend(colors)
    n=len(out[0])//3
    out[0].extend(round(k,1) for p in v for k in p)
    out[1].extend(n+i for t in geo.loop_triangles for i in t.vertices)
def loft(c,rows,closed=True,caps=True):
    n=len(rows[0])
    faces=[]
    for j in range(len(rows)-1):
        for i in range(n if closed else n-1):
            a=j*n+i;b=j*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
    if caps:
        faces.extend([tuple(reversed(range(n))),tuple(range((len(rows)-1)*n,len(rows)*n))])
    mesh(c,[p for row in rows for p in row],faces)
def ring(x,y,z,w,d,n=12,p=1,turn=0):
    def shape(a): return math.copysign(abs(a)**p,a)
    return [(x+w*shape(sin(tau*i/n+turn)),y,z+d*shape(cos(tau*i/n+turn))) for i in range(n)]
def body(c,rows,n=12,p=1):
    loft(c,[ring(x,y,z,w,d,n,p) for x,y,z,w,d in rows])
def ball(c,x,y,z,w,h,d,n=10,k=7):
    body(c,[(x,y-h*cos(pi*i/k),z,w*sin(pi*i/k),d*sin(pi*i/k)) for i in range(k+1)],n)
def tube(c,pts,r,n=8):
    rows=[]
    pts=list(map(Vector,pts))
    axis=Vector((0,0,1))
    for i,p in enumerate(pts):
        line=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
        if abs(line.dot(axis))>.99: axis=Vector((1,0,0))
        b=line.cross(axis).normalized()
        axis=b.cross(line).normalized()
        size=r[i] if isinstance(r,list) else r
        rows.append([tuple(p+size*(axis*cos(tau*j/n)+b*sin(tau*j/n))) for j in range(n)])
    loft(c,rows)
def box(c,x,y,z,w,h,d,b=2):
    b=min(b,w*.4,h*.4,d*.4)
    body(c,[(x,y+dy,z,w/2-t,d/2-t) for dy,t in [(-h/2,b),(-h/2+b,0),(h/2-b,0),(h/2,b)]],12,.25)
def buckle(x,y,z,w,h,side=1):
    tube('gold',[(x+w*a,y+h*b,z) for a,b in [(-.5,0),(-.5,-.4),(-.4,-.5),(.4,-.5),(.5,-.4),(.5,.4),(.4,.5),(-.4,.5),(-.5,.4),(-.5,0)]],w*.072,6)
    tube('gold',[(x,y,z+side*2),(x+w*.5,y,z+side*2)],w*.05)
# A single head surface from the crown through the nose bridge to the jaw.
part='head'
def half(row):
    return [(-x,y,z) for x,y,z in row[:0:-1]]+row
face=[half(row) for row in [
[(0,147,0),(15,147,0),(32,150,0),(48,154,0),(62,158,0),(70,165,0),(74,176,0)],
[(0,180,79),(18,183,76),(34,186,73),(51,191,63),(68,200,47),(83,212,24),(89,224,0)],
[(0,217,96),(20,219,92),(35,219,87),(50,221,79),(68,228,66),(84,239,42),(97,247,0)],
[(0,250,105),(15,253,100),(34,257,92),(48,257,87),(68,260,74),(86,265,55),(104,269,0)],
[(0,270,115),(14,274,111),(30,282,100),(49,284,92),(68,279,83),(90,274,61),(111,278,0)],
[(0,291,128),(17,292,125),(35,297,111),(48,297,96),(69,297,88),(94,293,64),(114,290,0)],
[(0,310,128),(18,312,129),(37,314,111),(49,313,90),(68,313,80),(88,308,55),(106,305,0)],
[(0,324,117),(16,326,116),(29,324,103),(43,324,86),(60,325,67),(76,323,45),(92,319,0)],
[(0,333,106),(15,334,104),(28,334,98),(40,333,83),(54,333,62),(66,332,39),(77,331,0)],
[(0,346,69),(12,345,69),(23,344,64),(32,343,55),(40,342,46),(49,341,31),(56,340,0)]]]
# Keep the eye sockets and nose fixed while drawing in the temples and jaw.
def narrow(x):
    return math.copysign(abs(x)-.24*max(0,abs(x)-43),x)
face=[[(narrow(x),y,z) for x,y,z in row] for row in face]
# Round the nasal bridge with intermediate arcs rather than a single long plane.
bridge=[]
for j,row in enumerate(face[:5]):
    x,y,z=row[6]
    w,h,d=row[7]
    r=[(0,y,z)]
    for t in (.34,.68,1):
        # Use the same edge samples as the top of the muzzle.
        r.append((w*t,y+(h-y)*t*t,z+(d-z)*t*t))
    bridge.append(half(r+row[8:]))
loft('facePaint',bridge,False,False)
# Match the pale paired muzzle pads and darker cheek planes.
pads=[bridge[-1][4:13]]
for row in face[5:8]:
    x,y,z=row[6]
    w,h,d=row[7]
    pads.append(half([(0,y,z)]+[(w*t,y+(h-y)*t,z+(d-z)*t) for t in (.34,.68,1)]+[row[8]]))
loft('muzzlePaint',pads,False,False)
for halfrows in ([row[:5] for row in face[4:8]],[row[8:] for row in face[4:8]]):
    loft('muzzlePaint',halfrows[:2],False,False)
    loft('muzzlePaint',halfrows[1:],False,False)
loft('muzzlePaint',face[7:],False,False)
for side in (-1,1):
    # Shingled triangular cheek planes, ahead of the lining but behind the whiskers.
    for i,(y,tip,reach) in enumerate([(285,278,99),(295,293,105),(306,309,96)]):
        rows=[]
        for u,h,z,r,d in [(34,y+5,97,13,4),(57,y+5,92,12,5),
                          (77,y+1,83,11,5),(reach-9,tip+2,76,6,3),
                          (reach,tip,74,.45,.35)]:
            rows.append([(side*u,h+r*sin(a),z+d*cos(a)-i*1.7) for a in [tau*k/6 for k in range(6)]])
        loft('muzzlePaint',rows)
ball('fur',0,249,-3,89,99,80,16,10)
for s in (-1,1):
    for j in (-1,0,1):
        tube('whisker',[(6+s*38,307+j*5,110),(4+s*71,302+j*12,112),(s*111,301+j*20,117),(s*(153-6*j*j),311+j*26,118)],[.74,.69,.5,.12],5)
    part='eye'+str(s)
    # Measured horizontal sections of the front-view eyes.  x is the
    # distance from the centerline, from the inner corner out to the temple.
    profile=[(238.5,41,46,46),(239.5,38,49,50),(242,35,52,54),
             (246,32.5,54,57),(251,30.5,55.6,59.4),(257,29.3,56.6,60.9),
             (264,29,56.8,61.4),(271,29.4,56,60.8),(277,30,54.8,59.6),
             (281,30.7,52.8,56.8),(282.5,32,50,52),(283.3,37,45,45)]
    def lens(x,y):
        return 106-.45*(x-43)-.027*(x-43)**2-.018*(y-263)**2+.11*(y-263)
    rows=[]
    for y in range(238,285):
        left,right=next(((a,b) for a,b in zip(profile,profile[1:]) if a[0]<=y<b[0]),
                        (profile[0],profile[1]) if y<239 else (profile[-2],profile[-1]))
        t=max(0,min(1,(y-left[0])/(right[0]-left[0])))
        lo=left[1]*(1-t)+right[1]*t-1.6
        hi=left[3]*(1-t)+right[3]*t+1
        xs=[lo+(hi-lo)*i/32 for i in range(33)]
        rows.append([(s*x,y,lens(x,y)+1.4) for x in xs])
    loft('eyePaint',rows,False,False)
    arc=[(s*x,y,lens(x,y)+1.1) for y,x,_,_ in profile[4::-1]]
    arc.extend((s*x,y,lens(x,y)+1.1) for y,_,_,x in profile[:7])
    tube('lid',arc,[.25,.4,.6,.7,.8,.8,.9,1,.9,.7,.5,.25],6)
    part='head'
    # Explicit outside and inside contours of the rolled pinna, in sheet units.
    edge=[(115,106),(126,108),(136,115),(146,127),(155,144),(161,162),
          (163,175),(160,194),(154,211),(145,226),(135,236),(122,242),
          (108,244),(93,241),(80,231),(69,216),(61,198),(58,181),
          (59,165),(67,151),(78,138),(90,124),(101,114),(108,109)]
    def ear_loop(radius,depth,inner=False):
        row=[]
        for i,(u,v) in enumerate(edge):
            # The rim is widest on the upper inside edge next to the hood.
            inset=max(0,1-(u-60)/55) if inner else 0
            x=113+(u-113)*radius+inset*11
            y=176+(v-176)*radius+inset*4
            z=-29-.71*(x-113)+depth+.08*(y-175)+max(0,106-x)*.53
            row.append((s*x,y,z))
        return row
    back=[ear_loop(0,-63),ear_loop(.49,-56),ear_loop(.81,-33),ear_loop(.96,-12),ear_loop(1,0)]
    loft('ear',back[::s],True,False)
    bowl=[ear_loop(1,0),ear_loop(.975,6),ear_loop(.93,13,True),ear_loop(.83,9,True),
          ear_loop(.64,-2,True),ear_loop(.48,-12,True),ear_loop(.31,-18,True),
          ear_loop(.16,-22,True),ear_loop(0,-23,True)]
    loft('earPaint',bowl[::s],True,False)
part='nose'
body('nosePaint',[(0,291,131,7,3),(0,292,132,13,5),(0,295,132,17,7),(0,300,133,14,7),(0,307,132,7,4),(0,311,132,2,3)],14)
part='hood'
hood=[half(row) for row in [
[(0,180,88),(31,193,86),(59,214,77),(82,250,67),(103,290,54),(81,317,58),(45,338,62),(0,348,58)],
[(0,178,119),(32,191,110),(60,213,98),(88,250,85),(117,289,67),(93,319,75),(51,341,79),(0,351,69)],
[(0,154,81),(38,170,76),(71,192,66),(103,235,57),(130,285,30),(105,324,54),(56,345,38),(0,354,36)],
[(0,125,-8),(41,142,-9),(78,168,-15),(105,218,-26),(128,284,-37),(102,322,-42),(61,345,-41),(0,356,-43)],
[(0,145,-78),(39,155,-81),(75,177,-85),(95,219,-94),(115,291,-101),(89,325,-98),(55,346,-94),(0,351,-88)],
[(0,182,-114),(31,196,-115),(62,215,-120),(76,250,-126),(79,291,-131),(60,315,-123),(32,329,-116),(0,335,-110)],
[(0,210,-149),(28,222,-146),(46,245,-144),(51,263,-145),(41,278,-146),(26,287,-144),(12,294,-141),(0,298,-139)],
[(0,259,-170)]*8]]
# A tucked return inside the hood closes the gaps along the cheeks.
inside=[(x*(.76 if y>=280 else .91),y+(273-y)*.055,z-48) for x,y,z in hood[0]]
# The hem stands away from the cheek, showing the inside of the fold.
for side in (-1,1):
    tube('rim',[(side*x,y,z) for x,y,z in hood[1][10:14]],1.45,6)
loft('lining',[inside,hood[0],hood[1]],False,False)
def fold(a,b,t,lift):
    return [(x+(u-x)*t,y+(v-y)*t,z+(w-z)*t+lift) for (x,y,z),(u,v,w) in zip(a,b)]
lip=fold(hood[1],hood[2],.11,2)
seam=fold(hood[2],hood[3],.06,-2)
loft('hood',[hood[1],lip],False,False)
loft('rim',[lip,hood[2]],False,False)
loft('hood',[hood[2],seam]+hood[3:6],False,False)
loft('shade',hood[5:],False,False)
part='body'
body('coat',[(0,335,0,47,45),(0,365,0,72,65),(0,415,0,70,68),(0,470,0,65,67),(0,493,0,70,69)],16)
body('pants',[(0,481,0,68,64),(0,536,0,85,69),(0,593,0,72,60)],14)
# Open, split skirt with folded wool edging.
for s in (-1,1):
    rows=[]
    for y,w,d,gap in [(478,67,68,0),(512,83,76,2),(551,102,86,9),(578,112,95,13)]:
        row=[]
        for i in range(13):
            a=pi*i/12
            fold=1+.032*cos(8*a)
            row.append((s*(w*sin(a)*fold+gap*max(0,1-i)),y+5*sin(3*a),d*cos(a)*fold))
        rows.append(row)
    loft('coat',rows[:3],False,False)
    loft('hem',rows[2:],False,False)
    # Collar, crossed chest straps, shoulder straps.
    for c,path,width in [
        ('leather',[(55,486,53),(45,460,60),(25,436,70),(0,411,75),(-34,389,68),(-60,373,47)],8),
        ('leather',[(63,468,37),(55,413,51),(52,370,55),(63,350,12),(65,368,-56)],8),
        ('flap',[(53,386,59),(54,361,47),(61,346,10),(62,358,-32)],11)]:
        loft(c,[[(s*(x+side*width),y-side*(6 if len(path)==6 else 0),z-side*5*x/60) for side in (-1,1)] for x,y,z in path],False,False)
    buckle(s*53,401,56,16,16)
    for y,z in [(420,52),(438,47),(451,44)]:ball('gold',s*57,y,z,1.8,1.8,1.7,6,4)
    loft('hood',[[ (s*x,y,z) for x,y,z in row] for row in [
        [(0,341,64),(27,337,57),(58,339,33),(76,355,-4),(61,350,-59)],
        [(0,373,73),(24,352,68),(61,351,45),(77,363,2),(64,364,-60)],
        [(0,397,77),(28,380,72),(56,367,55),(89,385,1),(75,398,-65)]]],False,False)
    tube('hem',[(0,385,74),(s*14,370,74),(s*25,355,64),(s*33,348,55)],[4,8,9,5])
    box('flap',s*56,478,46,18,35,15,3)
    tube('edge',[(s*52,464,51),(s*64,490,53),(s*72,517,57)],9,5)
    tube('leather',[(s*51,466,56),(s*62,490,58),(s*69,514,62)],8,5)
    for y in (463,492):
        tube('edge',[(s*69*sin(t),y,74*cos(t)) for t in [i*pi/24 for i in range(13)]],1.4,5)
    # Shoulder cape and folded edge.
    loft('hood', [[(s*x,y,z) for x,y,z in row] for row in [
        [(55,347,45),(66,342,8),(57,349,-53)],
        [(70,359,46),(79,354,4),(73,367,-52)],
        [(90,384,38),(93,368,0),(87,393,-51)]]],False,False)
    tube('hem',[(s*90,384,38),(s*93,368,0),(s*87,393,-51)],3,6)
body('leather',[(0,464,0,71,71),(0,478,0,74,74),(0,492,0,76,74)],24)
box('edge',0,479,76,36,30,6)
buckle(0,479,82,34,29)
for i in range(6):
    ball('gold',10*sin(i*pi/3),411+10*cos(i*pi/3),79,7,7,4,7,5)
ball('gold',0,411,80,11,11,5)
ball('leather',0,411,85,5,5,2)
for s in (-1,1):
    part='arm'+str(s)
    body('coat',[(s*68,369,0,14,19),(s*72,389,1,25,29),(s*84,427,4,24,27),(s*91,450,6,23,25)])
    part='elbow'+str(s)
    body('coat',[(s*85,424,4,20,21),(s*91,447,6,24,25),(s*102,476,11,25,26)])
    def cuff(x,y,z,r):
        return [(s*(x+r*sin(a)),y-.33*r*sin(a)+4*cos(a),z+r*cos(a)) for a in [tau*i/12 for i in range(12)]]
    loft('hem',[cuff(94,450,8,27),cuff(95,452,8,30),cuff(103,485,11,32),
                 cuff(103,488,11,31),cuff(103,488,11,27)],True,False)
    loft('shade',[cuff(103,488,11,27),cuff(102,477,11,25)])
    # Joined silhouette at the knuckles. Each finger bends toward the palm.
    hand_verts,hand_faces=[],[]
    def hand(rows,n=12,p=.82):
        body('handBase',[(s*x,y,z,w,d) for x,y,z,w,d in rows],n,p)
    hand([(104,475,12,16,17),(105,488,14,18,20),(106,498,16,19,22),
          (108,509,19,21,24),(110,518,20,20,25),(111,524,20,18,24),
          (112,531,20,14,20)])
    for x,z,end,w in [(121,4,548,9.3),(116,20,554,10.1),(107,36,552,9.5)]:
        hand([(x-1,513,z,w-2,7.5),(x,521,z,w,8.8),(x-1,530,z,w,7.8),
              (x-3,end-12,z,w-.2,7.7),(x-5,end-7,z,w-1,7.4),
              (x-7,end-3,z,w-2.6,6.4),(x-8,end-1,z,4.6,4),
              (x-8,end,z,1.2,1.3)],12,.73)
    hand([(99,496,29,7,7),(96,502,34,9,10),(92,509,38,9.2,9.4),
          (88,518,40,7,8),(88,527,41,6.4,7.2),(89,532,41,5,5.5),
          (89,535,41,2,2)],12)
    mesh('handPaint',hand_verts,hand_faces)
    part='leg'+str(s)
    body('pants',[(s*40,514,0,40,50),(s*44,578,0,42,50),(s*47,616,1,34,40),(s*48,634,0,31,35)])
    part='knee'+str(s)
    x=s*50
    body('pants',[(x,603,0,31,39),(x,644,0,33,35)])
    # Leather shaft and a turned-over cuff with a tapered open slit.
    body('boot',[(x,634,0,34,39),(x,675,0,33,39),(x,696,0,32,38),
                 (x,706,0,34,40),(x,717,0,32,39),(x,726,0,32,38)],16)
    def cuff_loop(y,w,d,gap):
        pts=[]
        for i in range(25):
            a=gap+(tau-2*gap)*i/24
            pts.append((x+w*sin(a),y+2*cos(a),d*cos(a)))
        return pts
    cuffrows=[cuff_loop(636,34,39,.016),cuff_loop(627,38,43,.012),
              cuff_loop(629,41,46,.016),cuff_loop(637,41,46,.035),
              cuff_loop(665,43,48,.118),cuff_loop(668,42,47,.13),
              cuff_loop(668,37,42,.13)]
    loft('cuff',cuffrows,False,False)
    for edge in (0,-1):
        loft('welt',[[r[edge],(r[edge][0],r[edge][1],r[edge][2]-5)] for r in cuffrows[2:6]],False,False)
    tube('welt',cuffrows[-2],1.1,6)
    # Recessed tongue, eyelet strips and the crossed rawhide laces.
    box('edge',x,689,38,26,43,4,2)
    for sign in (-1,1):
        tube('leather',[(x+sign*17,669,34),(x+sign*15,696,36),(x+sign*19,710,38)],4,8)
        for y,z in [(677,38),(694,39),(707,42)]:
            ball('welt',x+sign*16,y,z,3.6,3.6,2.5,8,5)
    for j,(y,z) in enumerate([(677,39),(694,41)]):
        for sign in (-1,1):
            tube('lace',[(x+sign*16,y,z),(x,y+8,z+3+sign*1.3),
                         (x-sign*16,y+16,z+2)],1.85,7)
    part='ankle'+str(s)
    # The toe and heel share their perimeter with the welt.
    def shoe(y,w,back,front):
        return ring(x,y,(front+back)/2,w,(front-back)/2,24,.72)
    # Cross sections from heel to toe. Fit the lower edge to the sole.
    def section(z,y,w):
        h=756-y
        return [(x+w*u,y+h*v,z) for u,v in [
            (-1,1),(-.99,.69),(-.92,.42),(-.76,.19),(-.5,.055),(-.23,.01),
            (0,0),(.23,.01),(.5,.055),(.76,.19),(.92,.42),(.99,.69),(1,1)]]
    bootrows=[section(*r) for r in [
        (-43,743,9),(-40,723,20),(-34,709,26),(-19,699,31),(0,695,33),
        (26,699,34),(42,705,35),(52,710,36),(62,716,37),(70,720,37),
        (80,723,35),(91,728,31),(99,736,24),(103,747,13),(103,756,9)]]
    loft('boot',bootrows[:10],False,False)
    loft('toe',bootrows[9:],False,False)
    tube('welt',bootrows[9],1.15,6)
    for j in (6,7,8):
        tube('lace',[(u,v-1,z) for u,v,z in bootrows[j][3:-3]],1.65,6)
    for sign in (-1,1):
        tube('welt',[(x+sign*17,701,36),(x+sign*24,710,43),(x+sign*29,719,52),
                     (x+sign*35,741,60)],1.2,6)
    loft('welt',[shoe(754,39,-44,104),shoe(757,40,-45,105),shoe(760,40,-45,105)])
    loft('sole',[shoe(759,40,-45,105),shoe(764,40,-45,105)])
    box('sole',x,767,-22,68,14,46,2)
    loft('sole',[shoe(763,40,13,104),shoe(772,40,13,104),shoe(774,38,15,102)])
part='pack'
box('edge',0,449,-102,150,153,100,18)
box('leather',0,451,-106,146,145,99,16)
box('flap',0,427,-153,125,71,17,8)
for s in (-1,1):
    tube('edge',[(s*51,383,-143),(s*51,407,-149),(s*51,425,-164)],7)
    box('edge',s*51,438,-164,13,72,7,3)
    box('leather',s*51,438,-168,10,65,7,2)
    ball('gold',s*51,459,-172,2,2,2)
    tube('edge',[(s*35,448,-178),(s*40,459,-177),(s*39,500,-176),(s*30,511,-175),(0,512,-175)],2,6)
box('leather',0,476,-158,91,84,36,13)
box('flap',0,460,-178,87,37,12,6)
box('leather',0,456,-186,15,51,5)
ball('gold',0,473,-190,3,3,2)
tube('leather',[(-101,383,-108),(-94,383,-108),(94,383,-108),(101,383,-108)],[29,34,34,29],14)
for s in (-1,1):
    x=s*50
    tube('edge',[(x-6,383,-108),(x+6,383,-108)],36,14)
    tube('flap',[(x-5,383,-108),(x+5,383,-108)],37,14)
    tube('edge',[(s*102,383+.98*i*cos(i*.5),-108+.98*i*sin(i*.5)) for i in range(2,30)],2,6)
    box('leather',s*82,468,-110,41,82,65,10)
    box('flap',s*101,448,-109,12,38,61,5)
    box('edge',s*109,470,-109,6,52,14)
    tube('gold',[(s*113,y,z) for y,z in [(465,-118),(485,-118),(485,-101),(465,-101),(465,-118)]],2.4)
    box('flap',s*82,475,-144,13,36,7)
    buckle(s*82,476,-149,15,20,-1)
box('flap',0,414,-170,21,47,12)
for s in (-1,1):
    for z in (-129,-90):
        ball('gold',s*107,458,z,2,2,2)
    for x in range(5,40,8):
        tube('hem',[(s*x,474,-185),(s*(x+3),474,-185)],.6,4)
buckle(0,424,-181,23,24,-1)
part='tail'
tailpath=[(0,534,-68),(-3,580,-82),(-14,615,-99),(-34,638,-123),(-60,653,-144),(-90,665,-155),(-117,670,-158),(-142,663,-153),(-155,644,-144),(-154,625,-132),(-141,610,-119),(-126,606,-112)]
poses={'tail':tailpath,
'tailSide':[(0,534,-68),(0,580,-80),(-8,610,-90),(-13,629,-106),(-20,646,-135),(-24,661,-149),(-25,685,-157),(-20,709,-151),(-10,724,-141),(0,731,-132),(5,735,-118),(8,735,-109)],
'tailRear':[(0,534,-68),(0,580,-81),(0,610,-99),(-9,630,-122),(-19,655,-142),(-25,680,-155),(-27,705,-163),(-21,724,-160),(-12,738,-148),(-4,747,-131),(0,750,-116),(2,750,-104)],
'tailBack':[(0,534,-68),(0,580,-82),(-7,607,-105),(-10,640,-117),(-4,668,-126),(-12,693,-137),(-15,718,-140),(-13,743,-135),(-6,760,-124),(4,771,-110),(14,777,-99),(24,781,-92)]}
for part,path in poses.items():
    path=[Vector(p) for p in path]
    smooth=[]
    for a,b in zip(path,path[1:]):
        smooth.extend([a.lerp(b,.25),a.lerp(b,.75)])
    tube('tail',smooth,[15-12*i/(len(smooth)-1) for i in range(len(smooth))],10)
    if part!='tail':
        groups[part].hide_render=True
        groups[part].hide_viewport=True
if '--residents' in sys.argv:
    # Keep the original muzzle profile. Decimation can collapse its overlapping pads.
    from runpy import run_path
    run_path(str(root/'scripts/residents.py'),init_globals={'parts':data})
    sys.exit(0)
# Compose a lit orthographic scene in Blender. Keep a neutral studio outside the GLB.
from mathutils import Euler
scene=bpy.context.scene
scene.world=bpy.data.worlds.new('Parchment')
scene.world.color=(.6,.51,.37)
scene.render.resolution_x=680
scene.render.resolution_y=960
scene.render.resolution_percentage=100
for name,loc,power in [['Key',(2,-3,4),230],['Fill',(-3,-1,2),140],['Edge',(1,2,3),190]]:
    lamp=bpy.data.lights.new(name,'AREA')
    lamp.energy=power
    lamp.size=2.5
    obj=bpy.data.objects.new(name,lamp)
    scene.collection.objects.link(obj)
    obj.location=loc
    obj.rotation_euler=(Vector((0,0,.33))-obj.location).to_track_quat('-Z','Y').to_euler()
for name,angle in [('Front',0),('Three quarter',29),('Profile',90),('Rear quarter',-143),('Back',180)]:
    cam=bpy.data.cameras.new(name)
    cam.type='ORTHO'
    cam.ortho_scale=.79
    obj=bpy.data.objects.new(name,cam)
    scene.collection.objects.link(obj)
    a=angle*pi/180
    obj.location=(-3*sin(a),-3*cos(a),.42)
    obj.rotation_euler=(Vector((0,0,.333))-obj.location).to_track_quat('-Z','Y').to_euler()
    if name=="Three quarter": scene.camera=obj
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_perspective='CAMERA'
        area.spaces.active.overlay.show_overlays=False
        area.spaces.active.shading.color_type='MATERIAL'
bpy.ops.wm.save_as_mainfile(filepath=str(root/'scripts/Mosswhisker.blend'),compress=True)
(root/'src/mosswhisker.json').write_text(json.dumps(dict(palette=palette,parts=data),separators=(',',':')))

bpy.ops.export_scene.gltf(filepath=str(root/'scripts/Mosswhisker.glb'),export_format='GLB',use_visible=True,
    export_cameras=False,export_lights=False,export_animations=False)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(root/'scripts/Mosswhisker.glb'))
print('Verified GLB meshes:',sum(o.type=='MESH' for o in bpy.context.scene.objects))
