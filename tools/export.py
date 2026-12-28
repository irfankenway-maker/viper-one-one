# Bakes soft shadowing into the vertex colours of everything that has no texture, then writes the glb. usage: -- blend out.glb
import bpy,sys,numpy as np
f,out=sys.argv[sys.argv.index('--')+1:][:2]; bpy.ops.wm.open_mainfile(filepath=f); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=24; s.render.threads_mode='FIXED'; s.render.threads=5; s.world=s.world or bpy.data.worlds.new('w'); s.world.light_settings.distance=.8
ob=[o for o in s.objects if o.type=='MESH' and o.material_slots[0].material.name!='glass']; g=[o for o in s.objects if o.type=='MESH' and o not in ob]
for o in g: o.hide_render=True
for m in bpy.data.materials: m.use_nodes=True
s.render.bake.target='VERTEX_COLORS'
for o in ob:
    if o.data.shape_keys or 'Col' not in o.data.color_attributes: continue
    a=o.data.color_attributes.new('AO','FLOAT_COLOR','CORNER'); o.data.color_attributes.active_color=a
bpy.ops.object.select_all(action='DESELECT'); L=[o for o in ob if not o.data.shape_keys and 'Col' in o.data.color_attributes]
for o in L: o.select_set(True)
bpy.context.view_layer.objects.active=L[0]; bpy.ops.object.bake(type='AO')
for o in L:
    me=o.data; n=len(me.loops); c=np.empty(n*4,np.float32); a=np.empty(n*4,np.float32); me.color_attributes['Col'].data.foreach_get('color',c); me.color_attributes['AO'].data.foreach_get('color',a); c=c.reshape(-1,4); a=np.clip(a.reshape(-1,4)[:,:1],0,1)
    skin=np.array([m.material.name=='skin' for m in o.material_slots]); mi=np.empty(len(me.polygons),int); me.polygons.foreach_get('material_index',mi); lt=np.empty(len(me.polygons),int); me.polygons.foreach_get('loop_total',lt); is_=np.repeat(skin[mi],lt)[:,None]
    c[:,:3]=np.where(is_,1,c[:,:3]*(.25+.75*a)); me.color_attributes['Col'].data.foreach_set('color',c.ravel()); me.color_attributes.remove(me.color_attributes['AO']); me.color_attributes.active_color=me.color_attributes['Col']; me.color_attributes.render_color_index=0
for m in bpy.data.materials:                                     # the exporter writes vertex colours only when the material uses them
    nt=m.node_tree; b=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None)
    if b: v=nt.nodes.new('ShaderNodeVertexColor'); v.layer_name='Col'; nt.links.new(v.outputs[0],b.inputs['Base Color'])
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True,export_apply=False,export_morph=True,export_morph_normal=True,export_animations=False,export_tangents=False,export_materials='EXPORT')
import os; print('EXPORTED',os.path.getsize(out)//1024,'KB')
