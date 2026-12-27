# Bakes one model's skin atlas: where every texel is in space (pos), which way it faces (nrm), and soft shadowing (ao). usage: -- blend out pos|nrm|ao size
import bpy,sys,numpy as np
f,out,what,N=sys.argv[sys.argv.index('--')+1:][:4]; N=int(N); bpy.ops.wm.open_mainfile(filepath=f); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.render.threads_mode='FIXED'; s.render.threads=5
sk=bpy.data.materials['skin']; sk.use_nodes=True; nt=sk.node_tree; im=bpy.data.images.new('b',N,N,float_buffer=True,alpha=True); im.generated_color=(0,0,0,0); t=nt.nodes.new('ShaderNodeTexImage'); t.image=im; nt.nodes.active=t
gl=bpy.data.materials['glass']; [setattr(o,'hide_render',True) for o in s.objects if o.type=='MESH' and any(m.material==gl for m in o.material_slots) and len(o.material_slots)==1]
if what!='ao':
    g=nt.nodes.new('ShaderNodeNewGeometry'); e=nt.nodes.new('ShaderNodeEmission'); mp=nt.nodes.new('ShaderNodeVectorMath'); mp.operation='MULTIPLY_ADD'; mp.inputs[1].default_value=(.02,)*3; mp.inputs[2].default_value=(.5,)*3
    if what=='nrm': mp.inputs[1].default_value=(.5,)*3
    nt.links.new(g.outputs['Position' if what=='pos' else 'Normal'],mp.inputs[0]); nt.links.new(mp.outputs[0],e.inputs[0]); nt.links.new(e.outputs[0],next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL').inputs[0]); s.cycles.samples=1
else: s.cycles.samples=40; s.world=s.world or bpy.data.worlds.new('w'); s.world.light_settings.distance=1.6
s.view_settings.view_transform='Raw'; s.render.bake.margin=10 if N>2048 else 6
ob=[o for o in s.objects if o.type=='MESH' and not o.hide_render]
if what!='ao': ob=[o for o in ob if any(m.material==sk for m in o.material_slots)]
for m in bpy.data.materials:                                    # baking wants an image in every material of the objects
    if m is not sk: m.use_nodes=True; n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=bpy.data.images.get('d') or bpy.data.images.new('d',8,8); m.node_tree.nodes.active=n
if what=='vao':
    pass
bpy.ops.object.select_all(action='DESELECT')
ob=[o for o in ob if any(m.material==sk for m in o.material_slots)]
for o in ob: o.select_set(True)
bpy.context.view_layer.objects.active=ob[0]
bpy.ops.object.bake(type='AO' if what=='ao' else 'EMIT',use_clear=True)
a=np.empty(N*N*4,np.float32); im.pixels.foreach_get(a); a=a.reshape(N,N,4)[::-1]
if what=='pos': a[...,:3]=(a[...,:3]-.5)/.02
if what=='nrm': a[...,:3]=a[...,:3]*2-1
np.save(f'{out}/{what}.npy',a.astype(np.float32 if what=='pos' else np.float16)); print('BAKED',what,a[...,3].mean(),a[...,:3].min(),a[...,:3].max())
