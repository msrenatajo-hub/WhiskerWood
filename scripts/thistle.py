"""Run with Blender -b -P scripts/thistle.py to rebuild the player cloth."""
import bpy, json, math
from pathlib import Path
from math import sin, cos, tau
cloth = {}
def garment(name, rows):
    verts, faces = [], []
    n = 48
    for j, (height, radius, fold) in enumerate(rows):
        for i in range(n):
            a = tau*i/n
            r = radius + fold*(cos(8*a + height*5)+.35*sin(13*a))
            verts.append((r*sin(a), -r*cos(a)*.95, height+fold*.42*sin(5*a)))
            if j:
                k, l = j*n+i, j*n+(i+1)%n
                faces.append((k-n,l-n,l,k))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    mod = obj.modifiers.new('Soft folds','SUBSURF')
    mod.levels = 1
    result = obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    result.calc_loop_triangles()
    cloth[name] = dict(position=[round(c,5) for v in result.vertices for c in (v.co.x,v.co.z,-v.co.y)],
                       index=[i for t in result.loop_triangles for i in t.vertices])
garment('coat',[(.193,.187,.013),(.23,.18,.012),(.29,.15,.006),(.33,.139,.001),(.36,.155,.006),(.38,.162,.006),(.41,.148,.005),(.49,.153,.002),(.53,.105,0)])
garment('border',[(.194,.184,.013),(.19,.194,.013),(.197,.194,.013),(.218,.189,.013),(.221,.182,.012)])
garment('mantle',[(.408,.19,.008),(.419,.196,.008),(.49,.177,.005),(.533,.152,.002),(.555,.106,0)])
Path(__file__).resolve().parents[1].joinpath('src/thistleCloth.json').write_text(json.dumps(cloth,separators=(',',':')))
