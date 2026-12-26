import bpy
import glob
import sys

for filename in glob.glob(sys.argv[-1] + '/*/*/*.blend'):
    if "Snow v4.3" in filename: continue
    bpy.ops.wm.open_mainfile(filepath=filename, use_scripts=False)
    for obj in bpy.context.scene.objects:
        if obj.type == 'ARMATURE' and len(obj.data.bones)>100:
            print('RIG', obj.name, [bone.name for bone in obj.data.bones if bone.use_deform][:45])
        if obj.type == 'MESH' and 'GEO' in obj.name:
            print('PART', obj.name,len(obj.data.vertices),[slot.name for slot in obj.material_slots],obj.visible_get(),obj.hide_render)

