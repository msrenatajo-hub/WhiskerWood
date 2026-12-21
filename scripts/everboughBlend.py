import bpy, os, mathutils
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath('Everbough.glb'))
scene=bpy.context.scene
meshes=[o for o in scene.objects if o.type=='MESH']
assert len(meshes)>=12
for o in meshes:
    for p in o.data.polygons:p.use_smooth=False
    assert o.data.color_attributes
bpy.ops.object.camera_add(location=(-2,-145,85))
cam=bpy.context.object
cam.rotation_euler=(mathutils.Vector((-2,-9,6))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO'
cam.data.ortho_scale=108
cam.data.clip_end=500
scene.camera=cam
scene.render.resolution_x=1500
scene.render.resolution_y=1040
scene.render.engine='BLENDER_WORKBENCH'
def style(sh):
    sh.light='STUDIO'
    sh.color_type='VERTEX'
    sh.show_cavity=True
    sh.cavity_type='BOTH'
    sh.show_shadows=True
    sh.show_specular_highlight=False
style(scene.display.shading)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        sp=area.spaces.active
        sp.overlay.show_overlays=False
        style(sp.shading)
        sp.region_3d.view_location=(-2,-9,6)
        sp.region_3d.view_rotation=cam.rotation_euler.to_quaternion()
        sp.region_3d.view_distance=73
        sp.region_3d.view_perspective='ORTHO'
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Everbough.blend'),compress=True)
print('Verified',len(meshes),'colored district meshes')
