# every pose, from every side, as four flat pictures: colour, which way it faces, how sheltered it is and how deep, and what it is
from cloth import *; import rn,poses,sys,os; from PIL import Image
PPM=312; PITCH=12*D; HALF=1.75; SIDE=62   # one side only, seen nearly level like in a fighting game; the game turns the picture over for the other
def material(inside=None):
    m=bpy.data.materials.new('M'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); N=t.nodes.new; L=t.links.new
    out=N('ShaderNodeOutputMaterial'); em=N('ShaderNodeEmission'); L(em.outputs[0],out.inputs[0])
    col=N('ShaderNodeVertexColor'); col.layer_name='col'; aux=N('ShaderNodeVertexColor'); aux.layer_name='aux'
    g=N('ShaderNodeNewGeometry'); vt=N('ShaderNodeVectorTransform'); vt.vector_type='NORMAL'; vt.convert_from='WORLD'; vt.convert_to='CAMERA'; L(g.outputs['Normal'],vt.inputs[0]); mad=N('ShaderNodeVectorMath'); mad.operation='MULTIPLY_ADD'; mad.inputs[1].default_value=(.5,.5,-.5); mad.inputs[2].default_value=(.5,.5,.5); L(vt.outputs[0],mad.inputs[0])
    ao=N('ShaderNodeAmbientOcclusion'); ao.samples=6; ao.inputs['Distance'].default_value=.16; cd=N('ShaderNodeCameraData'); dv=N('ShaderNodeMath'); dv.operation='MULTIPLY_ADD'; dv.inputs[1].default_value=.25; dv.inputs[2].default_value=-1.5; L(cd.outputs['View Z Depth'],dv.inputs[0]); comb=N('ShaderNodeCombineColor'); L(ao.outputs['AO'],comb.inputs[0]); L(dv.outputs[0],comb.inputs[1]); L(g.outputs['Backfacing'],comb.inputs[2])
    if inside is not None: cc=N('ShaderNodeRGB'); cc.outputs[0].default_value=(*inside,1); col=cc
    src=[col.outputs[0],mad.outputs[0],comb.outputs[0],aux.outputs[0]]; return m,lambda i:L(src[i],em.inputs[0])
def build(L,M,rz):
    for i,(nm,v,f,c,z_,sub,th,sm) in enumerate(L):
        o=rn.mesh(nm,v@rz.T,f,None,sm); me=o.data; k=i if nm not in('hair','facing','button','brow') else i
        for n,d in (('col',c),('aux',np.tile([z_/16+.03,((i*7)%31)/31*.9+.05,1. if nm in('skin','teeth','eyes','brow','glasses','hair','cap') else 0.],(len(v),1)))): a=me.color_attributes.new(n,'FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[d,np.ones(len(v))].ravel())
        me.materials.append(M[0]); me.materials.append(M[1])
        if sub or nm=='coat': d=o.modifiers.new('s','SUBSURF'); d.levels=d.render_levels=1
        if th: d=o.modifiers.new('t','SOLIDIFY'); d.thickness=th; d.offset=-1; d.material_offset=int(nm=='coat')
def clear():
    for o in list(bpy.data.objects):
        if o.type=='MESH': m=o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(m)
def setup():
    s=rn.reset(); s.world.node_tree.nodes['Background'].inputs[1].default_value=0; s.view_settings.view_transform='Raw'; s.cycles.max_bounces=0; s.cycles.pixel_filter_type='BOX'; s.render.image_settings.color_mode='RGBA'; s.render.image_settings.color_depth='8'; s.cycles.filter_width=.6; a,b=material(),material(C['navy']); return s,(a[0],b[0]),lambda i:(a[1](i),b[1](i))
def frame(s,mat,sel,A,cl,p,out):
    y=SIDE*D; Rz=np.array([[np.cos(y),-np.sin(y),0],[np.sin(y),np.cos(y),0],[0,0,1]]); clear(); build(figure(A,cl,p),mat,Rz)
    if not s.camera: c=int(HALF*2*PPM); rn.cam(0,PITCH,HALF*2,(0,0,.95),(c,c))
    for i,(n,sp) in enumerate((('col',4),('nrm',4),('aux',6),('id',1))): sel(i); s.cycles.samples=sp; rn.shot(f'{out}-{n}.png')
def poselist(c):
    P=poses.__dict__; m=mixp
    if c=='move': return list(P['MOVES'].values()),20
    if c=='idle': return [m(P['IDLE'],P['IDLE2'],(1-np.cos(i/8*2*np.pi))/2) for i in range(8)],9
    if c=='run': a=[P['R1'],P['R2'],P['R3'],P['R4']]; a+=[P['flip'](q) for q in a]; return [q for i in range(8) for q in (a[i],m(a[i],a[(i+1)%8],.5))],26
    A,B,C,E,F=(P['P%d'%i] for i in range(5)); return [A,m(A,B,.6),B,m(B,C,-.08),m(C,B,.10),C,m(C,E,.5),E,m(E,F,.6),F,m(F,P['IDLE'],.45),m(F,P['IDLE'],.8)],20
HOLD={0:3,2:1,5:2,7:2,9:4,11:5}
if __name__=='__main__':
    clip=sys.argv[1]; part,of=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (0,1)
    os.makedirs('/tmp/b/raw',exist_ok=True); s,mat,sel=setup(); L,fps=poselist(clip); S=[RG.solve(p)[0] for p in L]; wind={'idle':(0,.5,0),'run':(0,5.5,.6),'punch':(0,.4,0),'move':(0,1.2,.3)}[clip]
    sim=Sim(S[0]); t=0; 
    for k in range(20): sim.step(S[0],1/24,wind,t=t); t+=1/24
    for rep in range(1 if clip in('punch','move') else 3):
        for i,A in enumerate(S):
            for k in range(2 if clip!='run' else 1): sim.step(S[i-1 if i or clip not in('punch','move') else 0]*(1-(k+1)/(2 if clip!='run' else 1))+A*(k+1)/(2 if clip!='run' else 1),1/fps/(2 if clip!='run' else 1),wind,t=t,drag=3.2 if clip not in('punch','move') else 5.); t+=1/fps/(2 if clip!='run' else 1)
            if clip in('punch','move'):          # a blow is held for a moment: the coat has time to come down again
                for k in range(4 if clip=='move' else HOLD.get(i,0)): sim.step(A,1/24,wind,t=t,drag=5.); t+=1/24
            if rep==(0 if clip in('punch','move') else 2) and i%of==part:
                frame(s,mat,sel,A,sim.x,L[i],f'/tmp/b/raw/{clip}{i}')
