"""Run Blender with -P scripts/mosswhisker.py -- --residents. Reduce dense surfaces for crowds."""
import bpy, json
from pathlib import Path
src=Path(__file__).resolve().parents[1]/'src'

result={}
for name, surfaces in parts.items():
    for key,(coords,indices,*colors) in surfaces.items():
        if key in ('facePaint','muzzlePaint','nosePaint'):
            result.setdefault(name,{})[key]=surfaces[key]
            continue
        if len(indices)<2400 or name.startswith('tail'): continue
        mesh=bpy.data.meshes.new(key)
        mesh.from_pydata(list(zip(*[iter(coords)]*3)),[],list(zip(*[iter(indices)]*3)))
        if colors:
            attr=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
            for v,rgb in zip(attr.data,zip(*[iter(colors[0])]*3)): v.color=(*rgb,1)
        obj=bpy.data.objects.new(name,mesh)
        bpy.context.collection.objects.link(obj)
        mod=obj.modifiers.new('Crowd','DECIMATE')
        mod.ratio=min(.38,3*(650 if key=='facePaint' else 360)/len(indices))
        reduced=obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
        reduced.calc_loop_triangles()
        out=[[round(c,2) for v in reduced.vertices for c in v.co],
             [i for tri in reduced.loop_triangles for i in tri.vertices]]
        if colors:
            out.append([round(c,4) for v in reduced.color_attributes['Color'].data for c in v.color[:3]])
        result.setdefault(name,{})[key]=out
        bpy.data.objects.remove(obj,do_unlink=True)
(src/'residentMeshes.json').write_text(json.dumps(result,separators=(',',':')))
