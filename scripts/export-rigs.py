import bpy
import glob
import sys
import os
import re

root = sys.argv[-1]
for filename in glob.glob(root + '/*/*/*.blend'):
    if 'Snow v4.3' in filename:
        continue
    bpy.ops.wm.open_mainfile(filepath=filename, use_scripts=False)
    name = 'rain' if 'rain' in filename.lower() else 'snow'
    scene = bpy.context.scene
    rig = max((obj for obj in scene.objects if obj.type == 'ARMATURE'), key=lambda obj: len(obj.data.bones))
    if name == 'snow':
        eyes = bpy.data.objects['GEO-snow-eyes']
        eyes.hide_viewport = False
        eyes.hide_set(False)
    parts = [obj for obj in scene.objects if obj.type == 'MESH' and (obj.visible_get() or obj.name=='GEO-snow-eyes') and not obj.hide_render and 'cornea' not in obj.name]
    if bpy.context.mode != 'OBJECT':
        bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.select_all(action='DESELECT')
    rig.hide_select = False
    rig.select_set(True)
    for obj in parts:
        obj.hide_select = False
        obj.select_set(True)
        for modifier in obj.modifiers:
            if modifier.type == 'SUBSURF':
                modifier.levels = int('head' in obj.name or 'hair' in obj.name)
                modifier.render_levels = modifier.levels
    for material in bpy.data.materials:
        if not material.users:
            continue
        label = material.name.lower()
        material.use_nodes = True
        nodes = material.node_tree.nodes
        nodes.clear()
        shader = nodes.new('ShaderNodeBsdfPrincipled')
        output = nodes.new('ShaderNodeOutputMaterial')
        material.node_tree.links.new(shader.outputs[0],output.inputs[0])
        color = (.035,.028,.045,1)
        image = ''
        if re.search('skin|body|face|hands|ears',label):
            color = (.65,.34,.22,1)
            image = 'body_diffuse.1001' if name=='rain' else 'skin_diffuse.1001'
        elif re.search('brow|lash|beard',label):
            color = (.027,.012,.009,1)
        elif re.search('eye|iris|sclera',label):
            color = (.94,.91,.88,1)
            image = 'eyes.' if name=='rain' else 'eyes_diffuse'
        elif 'hair' in label:
            image = 'hair_diffuse'
        elif re.search('teeth|tooth|white',label):
            color = (.95,.88,.78,1)
        elif re.search('tongue|mouth|lip',label):
            color = (.35,.048,.074,1)
        elif re.search('pants|jeans',label):
            image = 'jeans_diffuse' if name=='rain' else 'pants_diffuse'
        elif 'shoes' in label:
            image = 'shoes_diffuse'
        elif re.search('metal|zip|button',label):
            color = (.8,.55,.21,1)
            shader.inputs['Metallic'].default_value = .85
        elif re.search('scarf|shirt|top',label):
            color = (.64,.08,.16,1)
        shader.inputs['Base Color'].default_value = color
        textures = glob.glob(os.path.dirname(filename)+'/textures/*'+image+'*png') if image else []
        if textures:
            texture = nodes.new('ShaderNodeTexImage')
            texture.image = bpy.data.images.load(textures[0],check_existing=False)
            if texture.image.size[0]>1024:
                texture.image.scale(1024,1024)
            material.node_tree.links.new(texture.outputs[0],shader.inputs['Base Color'])
    base = bpy.data.materials['MAT-rain.body' if name=='rain' else 'snow.skin']
    tiles = [base]
    for number in (2,3):
        tile = base.copy()
        node = next(node for node in tile.node_tree.nodes if node.type=='TEX_IMAGE')
        path = os.path.dirname(filename)+'/textures/'+('TEX-rain_body_diffuse' if name=='rain' else 'skin_diffuse')+'.100'+str(number)+'.png'
        node.image = bpy.data.images.load(path, check_existing=False)
        node.image.scale(1024,1024)
        tiles.append(tile)
    for obj in parts:
        if obj.name.endswith(('-head','-body')):
            obj.data.materials.clear()
            for tile in tiles:
                obj.data.materials.append(tile)
            for polygon in obj.data.polygons:
                polygon.material_index = min(2,max(0,int(obj.data.uv_layers[0].data[polygon.loop_start].uv.x)))
    destination = os.path.abspath('src/renderer/public/assets/'+name+'.glb')
    bpy.ops.export_scene.gltf(filepath=destination, use_selection=True, export_format='GLB', export_apply=True, export_def_bones=True, export_animations=False, export_morph=False, export_cameras=False, export_lights=False)
    print('RESULT',destination,flush=True)

