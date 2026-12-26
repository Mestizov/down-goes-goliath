import bpy,math,numpy as np
from mathutils import Vector
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=12; s.cycles.use_denoising=False; s.cycles.max_bounces=2; s.render.film_transparent=True; s.view_settings.view_transform='Standard'; s.render.threads_mode='AUTO'; s.render.use_persistent_data=True
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.45,.45,.55,1); return s
def mesh(name,v,f,col=(.7,.6,.55),smooth=True,uv=None):
    m=bpy.data.meshes.new(name); m.from_pydata([tuple(map(float,p)) for p in v],[],f); m.validate(); m.update()
    if smooth: m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    o=bpy.data.objects.new(name,m); bpy.context.scene.collection.objects.link(o)
    if col is not None: o.data.materials.append(mat(name,col))
    return o
def mat(n,col):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=.7; return m
def light(): 
    l=bpy.data.lights.new('s','SUN'); l.energy=3.5; o=bpy.data.objects.new('s',l); o.rotation_euler=(.8,.1,.6); bpy.context.scene.collection.objects.link(o)
def cam(yaw,pitch,size,at=(0,0,.9),res=(400,700)):
    s=bpy.context.scene; c=s.camera
    if not c: d=bpy.data.cameras.new('c'); d.type='ORTHO'; c=bpy.data.objects.new('c',d); s.collection.objects.link(c); s.camera=c
    c.data.ortho_scale=size; d=Vector((math.sin(yaw)*math.cos(pitch),-math.cos(yaw)*math.cos(pitch),math.sin(pitch))); c.location=Vector(at)+d*8; c.rotation_euler=d.to_track_quat('Z','Y').to_euler(); s.render.resolution_x,s.render.resolution_y=res
def shot(f): bpy.context.scene.render.filepath=f; bpy.ops.render.render(write_still=True)
