"""Blender 4.5: build editable mirrored portrait surfaces and export game meshes."""
import bpy, json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
assets={}

def surface(name,rows,color,reverse=False,smooth=False):
    verts=[]
    faces=[]
    shades=[]
    n=2*len(rows[0])-1
    for j,row in enumerate(rows):
        for i in range(n):
            side=i-n//2
            x,y,z,tone=row[abs(side)]
            verts.append(((x if side>=0 else -x)*.001,-z*.001,y*.001))
            shades.append(tone)
            if i and j:
                k=len(verts)-1
                f=[k-n-1,k-n,k,k-1]
                faces.append(f[::-1] if reverse else f)
    # Push out the cheek ruff, tuck the eye sockets under the brow and
    # carry the hood's central ridge forward into a folded overhang.
    from math import exp
    for i,(x,y,z) in enumerate(verts):
        a=abs(x)
        if name=='Face':
            cheek=exp(-((z+.054)/.031)**2-((a-.128)/.052)**2)
            x *= 1+.085*cheek
            y -= .017*cheek
            if z<-.086:
                z += (z+.086)*.32
            bridge=exp(-((z+.006)/.042)**2-(x/.052)**2)
            y += .011*bridge
            if z>-.027:
                shades[i]*=.84
            elif z<-.044 and .052<a<.085:
                shades[i]*=.72
        else:
            j=i//n
            if j in (0,1,2,3):
                z -= .012*(1-min(1,a/.16))
                y -= .013
            if j==4:
                z+=.009
            if a>.14 and z<0:
                z+=.017
        verts[i]=(x,y,z)
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=(*color,1)
    mesh.materials.append(mat)
    attr=mesh.attributes.new('tone','FLOAT','POINT')
    for v,t in zip(attr.data,shades): v.value=t
    if smooth:
        mod=obj.modifiers.new('Cheek and chin smoothing','SUBSURF')
        mod.levels=1
    result=obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    result.calc_loop_triangles()
    assets[name]=dict(position=[round(c,6) for v in result.vertices for c in (v.co.x,v.co.z,-v.co.y)],
        index=[i for tri in result.loop_triangles for i in tri.vertices],
        tone=[round(v.value,3) for v in result.attributes['tone'].data])

# The center column projects into the nose. Adjacent columns form the two pads.
surface('Face',[
[(0,159,6,.4),(24,154,4,.4),(49,147,0,.4),(73,137,-4,.4),(91,124,-9,.4),(102,110,-28,.4),(99,86,-89,.4),(52,78,-133,.4),(0,74,-145,.4)],
[(0,111,112,.48),(31,107,109,.47),(57,99,105,.47),(84,90,97,.46),(109,79,81,.42),(139,66,48,.4),(148,59,-33,.4),(93,55,-112,.4),(0,53,-152,.4)],
[(0,65,148,.75),(30,64,144,.73),(54,63,137,.64),(84,57,123,.53),(116,48,103,.48),(146,38,76,.42),(164,28,-17,.4),(103,22,-115,.4),(0,22,-152,.4)],
[(0,10,157,1),(26,8,154,.98),(48,6,144,.92),(79,3,134,.85),(114,0,113,.79),(151,-7,79,.62),(169,-9,-19,.5),(110,-12,-109,.44),(0,-16,-152,.4)],
[(0,-20,175,1),(26,-21,169,1),(48,-31,151,.97),(78,-36,141,.98),(115,-35,123,.95),(150,-29,94,.78),(172,-31,14,.5),(123,-38,-92,.42),(0,-43,-131,.4)],
[(0,-43,199,1),(27,-42,194,1),(53,-47,178,1),(76,-54,158,1),(118,-54,137,1),(153,-49,107,.96),(168,-50,51,.66),(120,-59,-74,.48),(0,-67,-115,.4)],
[(0,-68,207,.98),(29,-70,208,1),(55,-73,192,1),(71,-75,157,.8),(107,-73,138,.89),(132,-69,108,.86),(154,-66,57,.68),(109,-75,-62,.5),(0,-83,-101,.4)],
[(0,-89,197,.88),(29,-94,203,.91),(54,-98,181,.85),(65,-94,154,.72),(89,-92,132,.76),(111,-89,100,.72),(129,-82,58,.64),(102,-93,-42,.5),(0,-99,-85,.4)],
[(0,-112,163,.71),(24,-115,160,.72),(45,-110,148,.72),(58,-107,133,.7),(71,-105,117,.63),(85,-102,92,.6),(97,-99,49,.51),(79,-106,-35,.44),(0,-114,-57,.4)],
[(0,-128,77,.52),(14,-128,73,.52),(25,-127,69,.52),(35,-126,62,.52),(43,-125,55,.52),(49,-124,42,.52),(51,-123,30,.5),(33,-122,1,.44),(0,-120,-10,.4)],
[(0,-128,36,.4)]*9
],(.85,.75,.55),True,True)

surface('Hood',[
[(0,138,178,.49),(51,118,169,.49),(96,86,151,.48),(127,46,128,.48),(149,4,103,.48),(156,-26,85,.44),(142,-74,68,.36)],
[(0,152,208,1.35),(54,130,195,1.33),(101,94,176,1.26),(134,53,151,1.12),(156,9,125,.95),(172,-23,103,.84),(158,-71,87,.65)],
[(0,180,174,1.48),(58,159,164,1.46),(111,122,146,1.42),(148,77,121,1.25),(170,25,97,1.1),(186,-16,73,.82),(180,-77,45,.65)],
[(0,178,164,1.04),(56,160,155,1.04),(110,121,139,1.04),(148,73,114,.98),(170,22,89,.96),(185,-17,64,.85),(184,-78,32,.62)],
[(0,224,52,1.42),(66,202,49,1.43),(124,164,35,1.26),(157,105,28,1.14),(177,44,16,1),(185,-25,5,.81),(188,-92,-3,.6)],
[(0,198,-65,1.14),(63,184,-63,1.05),(116,146,-67,1),(148,98,-75,.98),(170,35,-80,.95),(178,-26,-86,.78),(167,-99,-84,.62)],
[(0,129,-151,1),(44,120,-147,1),(75,91,-149,1),(97,65,-148,1),(118,24,-141,.86),(129,-29,-141,.76),(119,-98,-139,.68)],
[(0,24,-206,.82),(29,10,-202,.83),(51,-3,-192,.77),(66,-20,-187,.76),(76,-42,-178,.7),(81,-67,-167,.69),(74,-106,-157,.61)],
[(0,-116,-163,.55)]*7
],(.17,.18,.055))
bpy.ops.wm.save_as_mainfile(filepath=str(root/'scripts/ThistlePortrait.blend'),compress=True)
(root/'src/thistlePortrait.json').write_text(json.dumps(assets,separators=(',',':')))
