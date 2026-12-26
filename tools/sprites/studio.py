# the photographer: the same light-free pictures of a figure that shoot.py takes of Talus, for any figure
import numpy as np,bpy,rn,os
from rig import D
PPM=312; PITCH=12*D; SIDE=62
def material(inside=None):
    m=bpy.data.materials.new('M'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); N=t.nodes.new; L=t.links.new
    out=N('ShaderNodeOutputMaterial'); em=N('ShaderNodeEmission'); L(em.outputs[0],out.inputs[0])
    col=N('ShaderNodeVertexColor'); col.layer_name='col'; aux=N('ShaderNodeVertexColor'); aux.layer_name='aux'
    g=N('ShaderNodeNewGeometry'); vt=N('ShaderNodeVectorTransform'); vt.vector_type='NORMAL'; vt.convert_from='WORLD'; vt.convert_to='CAMERA'; L(g.outputs['Normal'],vt.inputs[0]); mad=N('ShaderNodeVectorMath'); mad.operation='MULTIPLY_ADD'; mad.inputs[1].default_value=(.5,.5,-.5); mad.inputs[2].default_value=(.5,.5,.5); L(vt.outputs[0],mad.inputs[0])
    ao=N('ShaderNodeAmbientOcclusion'); ao.samples=6; ao.inputs['Distance'].default_value=.12; cd=N('ShaderNodeCameraData'); dv=N('ShaderNodeMath'); dv.operation='MULTIPLY_ADD'; dv.inputs[1].default_value=.25; dv.inputs[2].default_value=-1.5; L(cd.outputs['View Z Depth'],dv.inputs[0]); comb=N('ShaderNodeCombineColor'); L(ao.outputs['AO'],comb.inputs[0]); L(dv.outputs[0],comb.inputs[1]); L(g.outputs['Backfacing'],comb.inputs[2])
    if inside is not None: cc=N('ShaderNodeRGB'); cc.outputs[0].default_value=(*inside,1); col=cc
    src=[col.outputs[0],mad.outputs[0],comb.outputs[0],aux.outputs[0]]; return m,lambda i:L(src[i],em.inputs[0])
SOFT={'skin','teeth','eyes','brow','hair','cap'}
def build(L,M,rz):
    for i,(nm,v,f,c,z_,sub,th,sm) in enumerate(L):
        o=rn.mesh(nm,v@rz.T,f,None,sm); me=o.data; two=nm in('coat','cloak','sleeve','collar'); c=np.tile(c,(len(v),1)) if np.ndim(c)==1 else c
        for n,d in (('col',c),('aux',np.tile([z_/16+.03,((i*7)%31)/31*.9+.05,float(nm in SOFT)],(len(v),1)))): a=me.color_attributes.new(n,'FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[d,np.ones(len(v))].ravel())
        me.materials.append(M[0]); me.materials.append(M[1])
        if sub or nm in('coat','cloak'): d=o.modifiers.new('s','SUBSURF'); d.levels=d.render_levels=1
        if th: d=o.modifiers.new('t','SOLIDIFY'); d.thickness=th; d.offset=-1; d.material_offset=int(two)
def clear():
    for o in list(bpy.data.objects):
        if o.type=='MESH': m=o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(m)
def setup(inside):
    s=rn.reset(); s.world.node_tree.nodes['Background'].inputs[1].default_value=0; s.view_settings.view_transform='Raw'; s.cycles.max_bounces=0; s.cycles.pixel_filter_type='BOX'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='8'; s.cycles.filter_width=.6; a,b=material(),material(inside); return s,(a[0],b[0]),lambda i:(a[1](i),b[1](i))
def frame(s,mat,sel,L,half,out,side=SIDE):
    y=side*D; clear(); build(L,mat,np.array([[np.cos(y),-np.sin(y),0],[np.sin(y),np.cos(y),0],[0,0,1]]))
    c=int(half*2*PPM)
    if not s.camera or s.render.resolution_x!=c: rn.cam(0,PITCH,half*2,(0,0,.95),(c,c))
    for i,(n,sp) in enumerate((('col',4),('nrm',4),('aux',6),('id',1))): sel(i); s.cycles.samples=sp; rn.shot(f'{out}-{n}.png')
