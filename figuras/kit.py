import bpy,math,random,sys
from mathutils import Vector,noise,Matrix
pi=math.pi;sin=math.sin;cos=math.cos
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);random.seed(7)
def col(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def mat(stops,scale=3,detail=6,stretch=(1,1,1),bump=.1,bscale=None,rough=.45,sss=0,sssr=(1,.4,.2),coat=0,metal=0,trans=0,wave=None,ior=1.45,sheen=0,alpha=1):
    m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links
    p=next(x for x in n if x.type=='BSDF_PRINCIPLED')
    def S(k,v):
        if k in p.inputs:p.inputs[k].default_value=v
    S('Roughness',rough);S('Metallic',metal);S('Subsurface Weight',sss);S('Subsurface Radius',sssr);S('Subsurface Scale',.12);S('Coat Weight',coat);S('Coat Roughness',.12);S('Transmission Weight',trans);S('IOR',ior);S('Sheen Weight',sheen);S('Alpha',alpha)
    tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch;l.new(tc.outputs['Object'],mp.inputs[0])
    if wave:
        t=n.new('ShaderNodeTexWave');t.inputs['Scale'].default_value=wave[0];t.inputs['Distortion'].default_value=wave[1];t.inputs['Detail'].default_value=3;t.inputs['Detail Scale'].default_value=wave[2];out=t.outputs['Factor'] if 'Factor' in t.outputs else t.outputs['Fac']
        t.bands_direction=wave[3] if len(wave)>3 else 'X'
    else:
        t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=detail;out=t.outputs[0]
    l.new(mp.outputs[0],t.inputs['Vector'])
    r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements
    stops=[stops] if isinstance(stops,str) else stops
    if isinstance(stops[0],str):
        k=len(stops);stops=[(.3+.4*i/max(1,k-1),c) for i,c in enumerate(stops)]
    while len(e)<len(stops):e.new(.5)
    while len(e)>len(stops):e.remove(e[-1])
    for q,(pos,c) in zip(e,stops):q.position=pos
    for q,(pos,c) in zip(e,stops):q.color=col(c)
    l.new(out,r.inputs[0]);l.new(r.outputs[0],p.inputs['Base Color'])
    if bump:
        b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.05
        t2=n.new('ShaderNodeTexNoise');t2.inputs['Scale'].default_value=bscale or scale*4;t2.inputs['Detail'].default_value=8;l.new(mp.outputs[0],t2.inputs['Vector']);l.new(t2.outputs[0],b.inputs['Height']);l.new(b.outputs[0],p.inputs['Normal'])
    return m
def obj(v,f,m,loc=(0,0,0),rot=(0,0,0),sc=1,smooth=True):
    me=bpy.data.meshes.new('o');me.from_pydata([tuple(x) for x in v],[],f);me.update()
    if smooth:me.shade_smooth()
    o=bpy.data.objects.new('o',me);bpy.context.collection.objects.link(o)
    for x in (m if isinstance(m,list) else [m]):me.materials.append(x)
    o.location=loc;o.rotation_euler=[math.radians(a) for a in rot];o.scale=(sc,)*3 if isinstance(sc,(int,float)) else sc
    return o
def lathe(prof,m,seg=96,mod=None,**k):
    """prof: [(r,z)] suavizado con Catmull-Rom"""
    P=[];n=len(prof)
    for i in range(n-1):
        a,b,c,d=prof[max(0,i-1)],prof[i],prof[i+1],prof[min(n-1,i+2)]
        for s in range(8):
            t=s/8;P.append(tuple(.5*((2*b[j])+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(-a[j]+3*b[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
    P.append(prof[-1]);v=[];f=[]
    for i,(r,z) in enumerate(P):
        for s in range(seg):
            th=2*pi*s/seg;q=Vector((max(r,0)*cos(th),max(r,0)*sin(th),z))
            v.append(mod(q,th,i/(len(P)-1)) if mod else q)
    for i in range(len(P)-1):
        for s in range(seg):f.append((i*seg+s,i*seg+(s+1)%seg,(i+1)*seg+(s+1)%seg,(i+1)*seg+s))
    f=[tuple(reversed(x)) for x in f] if prof[0][1]>prof[-1][1] else f
    return obj(v,f,m,**k)
def blob(m,r=1,amp=.1,fr=1.5,sub=5,seed=0,sq=(1,1,1),fn=None,**k):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1);o=bpy.context.object
    for x in o.data.vertices:
        p=x.co.copy();d=1+amp*noise.fractal(p*fr+Vector((seed*7.3,seed,0)),1,2,4)
        q=Vector((p.x*sq[0],p.y*sq[1],p.z*sq[2]))*d*r
        x.co=fn(q) if fn else q
    o.data.shade_smooth();o.data.materials.append(m)
    for a in ('loc','rot','sc'):
        if a in k:
            if a=='loc':o.location=k[a]
            elif a=='rot':o.rotation_euler=[math.radians(x) for x in k[a]]
            else:o.scale=k[a] if isinstance(k[a],tuple) else (k[a],)*3
    return o
def tube(pts,rad,m,seg=24,cap=True,**k):
    """tubo por puntos con radio variable"""
    pts=[Vector(p) for p in pts];P=[];R=[];n=len(pts);rad=rad if isinstance(rad,list) else [rad]*n
    for i in range(n-1):
        a,b,c,d=pts[max(0,i-1)],pts[i],pts[i+1],pts[min(n-1,i+2)]
        for s in range(8):
            t=s/8;P.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3));R.append(rad[i]*(1-t)+rad[i+1]*t)
    P.append(pts[-1]);R.append(rad[-1]);v=[];f=[];up=Vector((.13,.21,1)).normalized()
    if cap:
        rr=R[0];d0=(P[0]-P[1]).normalized();d1=(P[-1]-P[-2]).normalized();r1=R[-1]
        pre=[(P[0]+d0*rr*sin(a),rr*cos(a)) for a in [pi/2*.99,1.3,1,.7,.35]];post=[(P[-1]+d1*r1*sin(a),r1*cos(a)) for a in [.35,.7,1,1.3,pi/2*.99]]
        P=[x[0] for x in pre]+P+[x[0] for x in post];R=[x[1] for x in pre]+R+[x[1] for x in post]
    for i,p in enumerate(P):
        t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized();x=t.cross(up).normalized();y=x.cross(t)
        for s in range(seg):
            th=2*pi*s/seg;v.append(p+x*cos(th)*R[i]+y*sin(th)*R[i])
    for i in range(len(P)-1):
        for s in range(seg):f.append((i*seg+s,(i+1)*seg+s,(i+1)*seg+(s+1)%seg,i*seg+(s+1)%seg))
    f+= [tuple(range(seg)),tuple(reversed(range(len(v)-seg,len(v))))]
    return obj(v,f,m,**k)
def box(sx,sy,sz,m,bev=.06,seg=5,**k):
    v=[(x*sx/2,y*sy/2,z*sz/2) for x in(-1,1) for y in(-1,1) for z in(-1,1)]
    o=obj(v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,**k)
    b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;return o
def extrude(shape,h,m,bev=.03,**k):
    n=len(shape);v=[(x,y,0) for x,y in shape]+[(x,y,h) for x,y in shape]
    f=[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    o=obj(v,f,m,**k)
    if isinstance(m,list):
        for p in o.data.polygons:p.material_index=0 if p.index<2 else 1
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=4;b.limit_method='ANGLE';b.angle_limit=.9
    return o
def leaf(m,L=1,W=.35,bend=.3,fold=.12,**k):
    v=[];f=[];N=20;M=8
    for i in range(N+1):
        t=i/N;w=W*(sin(pi*t**.75))**.9 if 0<t<1 else 0
        for j in range(M+1):
            u=j/M*2-1;v.append((t*L,u*w,bend*sin(t*pi*.8)+fold*abs(u)*w*2+.012*sin(t*40+abs(u)*6)))
    for i in range(N):
        for j in range(M):a=i*(M+1)+j;f.append((a,a+M+1,a+M+2,a+1))
    return obj(v,f,m,**k)
def inst(o,**k):
    c=o.copy();bpy.context.collection.objects.link(c)
    if 'loc' in k:c.location=k['loc']
    if 'rot' in k:c.rotation_euler=[math.radians(a) for a in k['rot']]
    if 'sc' in k:c.scale=k['sc'] if isinstance(k['sc'],tuple) else (k['sc'],)*3
    return c
def render(path,res=360,spp=72,elev=24,az=-12,margin=1.1,shadow=True):
    sc=bpy.context.scene;bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
    pts=[]
    for o in sc.objects:
        if o.type!='MESH':continue
        vs=o.data.vertices;st=max(1,len(vs)//400);pts+=[o.matrix_world@vs[i].co for i in range(0,len(vs),st)]
    zmin=min(p.z for p in pts)
    e,a=math.radians(elev),math.radians(az);d=Vector((sin(a)*cos(e),-cos(a)*cos(e),sin(e)))
    cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();bpy.context.view_layer.update()
    R=co.matrix_world.to_3x3();rx,ry=R.col[0],R.col[1];X=[p.dot(rx) for p in pts];Y=[p.dot(ry) for p in pts]
    size=max(max(X)-min(X),max(Y)-min(Y))*margin;ctr=rx*(max(X)+min(X))/2+ry*((max(Y)+min(Y))/2-size*.015);lens=70;dist=size*lens/36
    zc=sum(p.dot(d) for p in pts)/len(pts);cam.lens=lens;co.location=ctr+d*(dist+zc+size*.25)
    k=size/2.4
    def area(loc,pw,s,c=(1,1,1)):
        L=bpy.data.lights.new('l','AREA');L.energy=pw*k*k;L.size=s*k;L.color=c;o=bpy.data.objects.new('l',L);sc.collection.objects.link(o);o.location=Vector(loc)*k+ctr;o.rotation_euler=(ctr-o.location).to_track_quat('-Z','Y').to_euler()
    area((-3,-2.4,4.2),215,2.4,(1,.97,.92));area((3.6,-2.6,2),52,3.4,(.93,.97,1));area((1.4,3.6,3),130,2.4)
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND');bg.inputs[0].default_value=(1,.98,.96,1);bg.inputs[1].default_value=.36
    if shadow:
        s=30;o=obj([(-s,-s,zmin),(s,-s,zmin),(s,s,zmin),(-s,s,zmin)],[(0,1,2,3)],mat('#ffffff',bump=0));o.is_shadow_catcher=True
    sc.render.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=spp;c.use_denoising=True;c.max_bounces=8;c.sample_clamp_indirect=4
    sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=res;sc.view_settings.view_transform='Standard';sc.view_settings.look='None'
    sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.filepath=path;bpy.ops.render.render(write_still=True)
    if shadow:
        o.hide_render=True;c.samples=8;c.use_denoising=False;sc.render.filepath=path[:-4]+'.m.png';bpy.ops.render.render(write_still=True)
