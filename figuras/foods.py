from kit import *
LEAF=lambda:mat(['#2f5f1c','#4f8a30','#7fb14a'],scale=4,rough=.42,bump=.2,sss=.15,sssr=(.3,1,.2))
def apple_shape(q,th,t):
    r=math.hypot(q.x,q.y);q.x*=1+.03*cos(5*th)*(1-t);q.y*=1+.03*cos(5*th)*(1-t);q.z+=.03*cos(5*th)*(t<.4)*r;return q
def manzana():
    m=mat([(.26,'#dd8a3c'),(.38,'#cf3a2a'),(.55,'#b41820'),(.75,'#8d0f1a')],scale=3.2,detail=9,stretch=(2.6,2.6,.16),bump=.02,rough=.36,coat=.22,sss=.06)
    lathe([(0,-.62),(.2,-.68),(.42,-.78),(.72,-.6),(.95,-.12),(1,.28),(.86,.66),(.55,.84),(.28,.76),(.1,.58),(0,.5)],m,mod=apple_shape,rot=(8,-7,20))
    tube([(-.05,-.05,.5),(-.02,-.05,.85),(.08,-.05,1.12)],[.035,.035,.055],mat(['#4a2e17','#7b5530'],bump=.4,rough=.8))
    leaf(LEAF(),L=.75,W=.2,bend=.2,loc=(.02,-.05,.92),rot=(20,-18,8))
def uvas():
    m=mat(['#3a1238','#5b1f55','#7d3a74'],scale=1.6,rough=.3,coat=.25,sss=.35,sssr=(.8,.15,.5),bump=.04,bscale=9);bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24,radius=.25);g=bpy.context.object;g.data.shade_smooth();g.data.materials.append(m);g.scale=(1,1,1.12)
    P=[]
    for i in range(9000):
        z=random.uniform(-1.25,.75);R=.78*max(0,min(1,(z+1.42)/1.3))**.7*(1 if z<.4 else 1-(z-.4)*.9);a=random.uniform(0,2*pi);r=R*math.sqrt(random.random());p=Vector((r*cos(a),r*sin(a)*.8,z))
        if all((p-q).length>.405 for q in P):P.append(p)
    for p in P:inst(g,loc=p,rot=(random.uniform(-25,25),random.uniform(-25,25),0),sc=(random.uniform(.92,1.06),)*2+(1.1,))
    bpy.data.objects.remove(g);w=mat(['#5d5a26','#8a7a3a'],bump=.4,rough=.7);tube([(0,0,.6),(.03,0,1),(.16,0,1.3)],[.05,.05,.065],w);tube([(-.2,.02,1.3),(.16,0,1.28),(.42,-.02,1.36)],[.045,.05,.045],w)
    leaf(LEAF(),L=.95,W=.42,bend=.12,loc=(.05,-.1,1.08),rot=(35,12,-12))
def chocolate():
    m=mat(['#3a1a0c','#4a2412','#59301a'],scale=2,rough=.3,coat=.15,bump=.03,sss=.03)
    def slab(nx,ny,loc,rot):
        e=bpy.data.objects.new('e',None);bpy.context.collection.objects.link(e);e.location=loc;e.rotation_euler=[math.radians(a) for a in rot]
        b=box(nx*.5,ny*.5,.14,m,.03);b.parent=e
        for i in range(nx):
            for j in range(ny):
                x,y=(i-(nx-1)/2)*.5,(j-(ny-1)/2)*.5;v=[];
                for z,s in((.06,.225),(.17,.17)):v+=[(x-s,y-s,z),(x+s,y-s,z),(x+s,y+s,z),(x-s,y+s,z)]
                o=obj(v,[(4,5,6,7)]+[(k,(k+1)%4,4+(k+1)%4,4+k) for k in range(4)],m);o.parent=e;q=o.modifiers.new('b','BEVEL');q.width=.022;q.segments=4
    slab(4,3,(0,.1,.07),(0,0,14));slab(3,2,(-.15,0,.38),(3,2,-24));slab(2,1,(.25,-.1,.68),(4,-5,30));slab(1,1,(1.05,-.85,.08),(0,0,50))
    c=mat(['#5b3018','#6f4023'],bump=.3,rough=.8)
    for i in range(16):blob(c,r=random.uniform(.02,.055),amp=.5,sub=2,seed=i,loc=(random.uniform(-1.2,1.3),random.uniform(-1.15,-.75),.03))
def xilitol():
    w=mat(['#eef3f3','#ffffff'],rough=.25,coat=.6,sss=.25,sssr=(1,1,1),bump=.02);g=mat(['#8fd6c8','#b5e8de'],rough=.25,coat=.6,sss=.25,sssr=(.5,1,.9),bump=.02);al=mat(['#aab4b9','#b9c2c6'],metal=.9,rough=.35,scale=20,bump=.08)
    def pel(m,loc,rot,parent=None):
        o=blob(m,1,0,sub=4,fn=lambda q:Vector((.27*math.copysign(abs(q.x)**.55,q.x),.19*math.copysign(abs(q.y)**.6,q.y),.11*math.copysign(abs(q.z)**.8,q.z))),loc=loc,rot=rot)
        if parent:o.parent=parent
    e=bpy.data.objects.new('e',None);bpy.context.collection.objects.link(e);e.location=(-.1,.45,.5);e.rotation_euler=(math.radians(38),0,math.radians(10))
    b=box(2.3,1.25,.035,al,.015);b.parent=e
    for i in range(4):
        for j in range(2):
            if (i,j)==(3,0):continue
            pel(w,((i-1.5)*.55,(j-.5)*.56,.07),(0,0,0),e)
    for m,l,r in[(w,(-.75,-.6,.12),(0,0,20)),(g,(-.2,-.75,.12),(0,0,-30)),(w,(.35,-.55,.12),(0,0,8)),(w,(.9,-.8,.12),(0,0,55)),(g,(.85,-.3,.12),(0,0,-15)),(w,(.1,-.68,.33),(12,8,40))]:pel(m,l,r)
def bowl(m,r=1,h=.72):
    return lathe([(0,0),(.4*r,0),(.42*r,.06),(.7*r,.18),(.94*r,.45),(r,h),(.965*r,h+.02),(.93*r,h),(.86*r,.45),(.6*r,.24),(0,.18)],m)
def masa_cruda():
    bowl(mat(['#c9d6d8','#d7e2e3'],rough=.25,coat=.5,bump=0),1.05,.7)
    d=mat(['#d9bd88','#e3cc9c','#ecd9b0'],scale=2,rough=.62,sss=.3,sssr=(1,.7,.4),bump=.22,bscale=14)
    def f(q):
        for x,y,z,r,dp in[(-.35,-.55,.5,.2,.14),(.35,-.3,.72,.17,.12),(.05,.1,.8,.15,.09)]:
            k=(q-Vector((x,y,z))).length/r;q=q-Vector((x,y,z)).normalized()*dp*math.exp(-k*k)
        return q
    blob(d,.97,.13,1.4,6,3,(1,1,.66),fn=f,loc=(0,0,.72))
    blob(d,.2,.12,1.6,4,5,(1.2,1,.8),loc=(1.15,-.75,.14))
def huesos_cocidos():
    m=mat([(.28,'#bd9360'),(.46,'#d9bd90'),(.65,'#e8d4ae')],scale=2.4,detail=9,rough=.5,sss=.15,bump=.35,bscale=11)
    def bone(L,s,loc,rot,seed):
        mb=bpy.data.metaballs.new('b');mb.resolution=.035;mb.threshold=.5;o=bpy.data.objects.new('b%d'%seed,mb);bpy.context.collection.objects.link(o)
        N=26
        for i in range(N+1):
            t=i/N*2-1;e=mb.elements.new();e.co=(t*L,.03*sin(t*3),.05*cos(t*2));e.radius=s*(.2+.12*abs(t)**4)*1.55
        for sg in(-1,1):
            for y,z,r in[(-.17,0,.27),(.17,.02,.25),(0,.1,.2)]:
                e=mb.elements.new();e.co=(sg*(L+.07),y*s*1.25,z*s);e.radius=r*s*1.5
        bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o)
        for v in me.vertices:v.co*=1+.03*noise.noise(v.co*4+Vector((seed,0,0)))
        q=bpy.data.objects.new('h',me);bpy.context.collection.objects.link(q);me.shade_smooth();me.materials.clear();me.materials.append(m);q.location=loc;q.rotation_euler=[math.radians(a) for a in rot]
    bone(1.0,1,(0,.35,.26),(0,0,24),1);bone(1.0,.95,(.05,-.1,.62),(0,8,-34),2);bone(.55,.7,(-.5,-.85,.18),(0,0,6),3)
def nueces_macadamia():
    s=mat(['#5a3015','#7d4a22','#9a6331'],scale=2.5,rough=.32,coat=.3,bump=.08);k=mat(['#e6cf9f','#f3e4c1'],scale=3,rough=.5,sss=.25,sssr=(1,.7,.4),bump=.12)
    for x,y,r in[(-.62,.35,.6),(.55,.55,.58)]:
        blob(s,r,.02,2,5,x,loc=(x,y,r),rot=(10,20,0));tube([(x+r*1.005*sin(a)*.25,y-r*1.0*cos(a*.6)*.95,r+r*1.0*sin(a*.6)) for a in[-.8,-.3,.3,.9,1.6]],.012,mat('#3b1d0b',bump=0))
    sh=lathe([(0,-.55),(.3,-.47),(.5,-.24),(.56,0),(.47,0),(.4,-.2),(.24,-.37),(0,-.44)],[mat(['#8b5a2e','#a9743f'],bump=.15,rough=.5)],loc=(-.1,-.6,.5),rot=(48,8,0));blob(k,.42,.03,2,5,4,(1,1,.95),loc=(-.1,-.64,.53))
    for i,(x,y) in enumerate([(.72,-.45),(1.12,-.1),(1.0,-.85)]):blob(k,.29,.05,2,5,i+9,(1,1,.9),loc=(x,y,.26),rot=(i*30,0,i*50))
def cebolla():
    sk=mat([(.3,'#a55a1e'),(.45,'#c67c32'),(.58,'#d8934a'),(.72,'#e6ae6c')],scale=2.6,detail=10,stretch=(3.2,3.2,.05),rough=.3,coat=.25,bump=.18,bscale=5,sss=.08)
    rib=lambda n,a:(lambda q,th,t:Vector((q.x*(1+a*abs(sin(n*th/2))),q.y*(1+a*abs(sin(n*th/2))),q.z)))
    lathe([(0,-.74),(.16,-.76),(.5,-.66),(.86,-.32),(.98,.05),(.84,.42),(.5,.68),(.24,.84),(.13,1.05),(.1,1.28),(.13,1.45),(0,1.42)],sk,mod=rib(18,.012),loc=(-.45,.25,.76),rot=(0,-6,0))
    r=mat(['#a58a5c','#cbb283'],bump=.3,rough=.9)
    for i in range(22):
        a=i*.29*pi;tube([(-.45+.08*cos(a),.25+.08*sin(a),.03),(-.45+.26*cos(a),.25+.26*sin(a),.03)],[.012,.005],r,seg=6)
    g=mat([(.3,'#c9b3b5'),(.45,'#ece4da'),(.65,'#fbf8f2')],scale=2,stretch=(4,4,.4),rough=.45,sss=.2,sssr=(1,.8,.7),bump=.15)
    lathe([(0,-.42),(.2,-.45),(.52,-.32),(.62,-.05),(.5,.2),(.25,.4),(.1,.55),(.07,.8),(.09,.92),(0,.9)],g,mod=rib(9,.17),loc=(.85,-.45,.44),rot=(6,10,0))
    blob(g,.3,.02,1,5,2,fn=lambda q:Vector((q.x*.62*(1-.5*max(0,q.z/.3)),q.y*.75*(1-.5*max(0,q.z/.3)),q.z*1.25)),loc=(-.1,-1.0,.17),rot=(0,80,35))
def pan_blanco():
    cr=mat([(.3,'#e2c997'),(.5,'#efdcb4'),(.7,'#f6e9cb')],scale=9,rough=.85,sss=.2,sssr=(1,.8,.5),bump=.9,bscale=16);cu=mat(['#8d4a17','#b56a28','#cf8a42'],scale=3,rough=.5,bump=.15)
    S=[]
    for i in range(72):
        a=2*pi*i/72;x,y=cos(a),sin(a);sx=math.copysign(abs(x)**.45,x)*.78;sy=math.copysign(abs(y)**.45,y)*.8
        if y>0:sx*=1+.17*math.exp(-((sy-.5)/.25)**2);sy+=.1*math.exp(-(x/.8)**2)
        S.append((sx,sy))
    for y,rz,rx in[(.75,0,82),(.35,4,80),(-.1,-3,77)]:extrude(S,.27,[cr,cu],.045,loc=(0,y,.82),rot=(rx,0,rz))
    extrude(S,.26,[cr,cu],.045,loc=(.35,-1.1,.02),rot=(0,0,-28))
def queso_lacteos():
    c=mat(['#eeb33a','#f4c24d','#f8d06a'],scale=1.4,rough=.42,sss=.3,sssr=(1,.6,.15),bump=.04)
    o=extrude([(-1.15,-.45),(1.05,-.75),(1.12,.75)],.95,c,.035)
    bpy.context.view_layer.objects.active=o;hs=[(.1,-.62,.5,.2),(.62,-.7,.25,.14),(-.45,-.55,.28,.13),(.75,-.74,.68,.11),(-.15,-.6,.8,.09),(.2,.1,.97,.17),(.75,.3,.97,.13),(-.4,-.1,.97,.1),(.3,-.66,.12,.07),(.75,-.3,.96,.08),(-.75,-.5,.6,.07)]
    for x,y,z,r in hs:
        b=blob(c,r,.03,sub=4,loc=(x,y,z));q=o.modifiers.new('h','BOOLEAN');q.object=b;q.operation='DIFFERENCE';b.hide_render=True;b.hide_viewport=False;b['x']=1
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));n=bpy.data.objects.new('q',me);bpy.context.collection.objects.link(n)
    for x in [x for x in bpy.data.objects if x.get('x')]+[o]:bpy.data.objects.remove(x)
    n.location=(.25,-.25,0);n.rotation_euler=(0,0,.12)
    gl=mat('#ffffff',trans=1,rough=.02,bump=0,ior=1.3);mk=mat('#fffdf7',rough=.3,sss=.3,sssr=(1,.9,.8),bump=0)
    lathe([(0,0),(.4,0),(.43,.1),(.52,1.75),(.49,1.75),(.4,.12),(0,.1)],gl,loc=(-.85,.75,0));lathe([(0,.12),(.385,.13),(.47,1.4),(.44,1.41),(0,1.4)],mk,loc=(-.85,.75,0))
def atun_enlatado():
    al=mat(['#ced3d6','#d6dadc'],metal=1,rough=.25,bump=.02);lb=mat(['#1f6f9c','#2b80ae'],rough=.35,coat=.4,bump=0);wt=mat('#ffffff',rough=.4,bump=0)
    lathe([(0,0),(1,0),(1.04,.03),(1.03,.07),(1,.09),(1,.66),(1.03,.68),(1.05,.72),(1.02,.75),(.97,.72),(.96,.3),(0,.3)],al);lathe([(1.004,.11),(1.008,.12),(1.008,.63),(1.004,.64)],lb);lathe([(1.009,.5),(1.012,.51),(1.012,.55),(1.009,.56)],wt)
    t=mat(['#b98068','#d3a288','#e6c3ab'],scale=3,stretch=(1,5,1),rough=.45,coat=.25,sss=.2,bump=.6,bscale=5)
    for i in range(46):
        a=i*2.4;r=.82*math.sqrt((i+.5)/46);blob(t,random.uniform(.17,.25),.35,2,4,i,(1.25,.8,.6),loc=(r*cos(a),r*sin(a),.56+.1*(1-r)+random.uniform(-.03,.05)),rot=(random.uniform(-25,25),random.uniform(-25,25),random.uniform(0,180)))
    lathe([(0,0),(.3,.0),(.34,.02),(.7,.02),(.74,0),(.93,0),(.96,.03),(.93,.045),(0,.045)],al,loc=(.1,1.02,1.32),rot=(74,0,-8))
    lathe([(.1,0),(.17,.0),(.17,.03),(.1,.03),(.1,0)],al,loc=(.05,.83,1.95),rot=(70,0,0))
def embutidos_salchichas():
    s=mat(['#8a3220','#ab4a2f','#c56442'],scale=2.5,rough=.28,coat=.4,sss=.12,bump=.08);sl=mat([(.36,'#f0d2bd'),(.42,'#e4a88f'),(.5,'#b83a30'),(.7,'#9c2a25')],scale=7,detail=3,rough=.4,coat=.15,sss=.1,bump=.1);rn=mat(['#7a2018','#93302a'],bump=.2)
    for y,z,rz,b in[(.55,.3,8,.3),(-.02,.3,3,.25),(.28,.74,-9,.28)]:
        tube([(-1.15,.06+b*.6,0),(-.6,.0,0),(0,-b*.35,0),(.6,0,0),(1.15,.06+b*.6,0)],[.24,.28,.285,.28,.24],s,seg=40,loc=(0,y,z),rot=(0,0,rz))
        for sg in(-1,1):pass
    for i,(x,y,z,rx,ry) in enumerate([(-.75,-.75,.05,0,0),(-.35,-.88,.12,6,-8),(.08,-.8,.17,5,-10),(.55,-.92,.12,8,-14),(.95,-.72,.06,0,0)]):
        c=[(.36*cos(a*pi/24),.36*sin(a*pi/24)) for a in range(48)];extrude(c,.07,[sl,rn],.012,loc=(x,y,z),rot=(rx,ry,i*40))
def egg_fn(r):return lambda q:Vector((q.x*(1-.16*q.z/r),q.y*(1-.16*q.z/r),q.z*1.28))
def huevo_cocido():
    sh=mat([(.3,'#cf9a72'),(.5,'#d7a47d'),(.7,'#deaf8a')],scale=3,rough=.5,sss=.12,bump=.07,bscale=40);w=mat('#fdfbf5',rough=.28,coat=.25,sss=.4,sssr=(1,.95,.85),bump=.03);y=mat(['#ee9612','#f6ab25','#fbc044'],scale=3,rough=.6,sss=.3,sssr=(1,.5,.1),bump=.25,bscale=12)
    blob(sh,.72,0,sub=6,fn=egg_fn(.72),loc=(-.55,.45,.78),rot=(-12,-14,0))
    def half(loc,rot):
        r=.68;f=egg_fn(r);v=[];F=[];N=64
        prof=[(1,0),(.985,.02),(.95,.03),(.6,.035),(0,.035)]
        def ring(k,h):return[(k*r*cos(a)*(1-.16*sin(a)),k*r*sin(a)*1.28,h) for a in[2*pi*i/N for i in range(N)]]
        for i in range(12):
            a=pi/2*(1-i/12);v+=ring(max(.01,cos(a)),-r*sin(a)*.92)
        for k,h in prof:v+=ring(max(k,.01),h)
        n=len(v)//N
        for i in range(n-1):
            for s in range(N):F.append((i*N+s,i*N+(s+1)%N,(i+1)*N+(s+1)%N,(i+1)*N+s))
        o=obj(v,F,w,loc=loc,rot=rot);yk=lathe([(0,.1),(.2,.095),(.34,.07),(.4,.03),(.4,-.05)],y);yk.parent=o;yk.location=(0,-.1,0)
    half((.72,-.3,.55),(42,-10,-18));half((-.3,-.95,.42),(20,8,60))
def pescado_salmon():
    m=mat([(.0,'#f7cdb4'),(.1,'#f3b494'),(.24,'#ec8a62'),(1,'#e57a50')],wave=(1.15,2.2,.9),stretch=(1,.45,.6),rough=.38,coat=.25,sss=.25,sssr=(1,.35,.15),bump=.16,bscale=9);sk=mat(['#59646b','#8d989d','#b9c1c4'],scale=5,rough=.3,metal=.3,bump=.2)
    def fil(loc,rot,s=1):
        N,M=60,40;v=[];f=[]
        for i in range(N+1):
            u=i/N*2-1
            for j in range(M):
                a=2*pi*j/M;y=math.copysign(abs(cos(a))**.55,cos(a));z=math.copysign(abs(sin(a))**.55,sin(a));e=(1-abs(u)**7)**.4
                h=.34*(1-.45*(y*.5+.5))*e;v.append((u*1.15,y*.52*e*(1-.12*u),(z*h if z>0 else z*.06)+.02*noise.noise(Vector((u*3,y*3,z)))))
        for i in range(N):
            for j in range(M):f.append((i*M+j,i*M+(j+1)%M,(i+1)*M+(j+1)%M,(i+1)*M+j))
        o=obj(v,f,[m,sk],loc=loc,rot=rot,sc=s)
        for p in o.data.polygons:
            if sum(v[k][2] for k in p.vertices)/4<-.012:p.material_index=1
    fil((-.1,.42,.12),(6,0,14));fil((.1,-.42,.12),(3,0,2))
def arroz_blanco():
    lathe([(0,0),(.42,0),(.45,.08),(.74,.2),(1,.5),(1.08,.82),(1.04,.84),(1,.8),(.9,.5),(.6,.28),(0,.2)],mat(['#27607f','#2f7196'],rough=.22,coat=.7,bump=0))
    w=mat(['#f4f0e6','#fffdf8'],rough=.4,sss=.35,sssr=(1,.95,.85),bump=.05);blob(w,1,.03,2,5,1,(.97,.97,.5),loc=(0,0,.76))
    g=blob(w,1,0,sub=3,sq=(.105,.032,.032));n=0
    for i in range(2600):
        z=random.random();a=random.uniform(0,2*pi);r=math.sqrt(1-z*z);p=Vector((r*cos(a)*.98,r*sin(a)*.98,z*.52+.77));inst(g,loc=p+Vector((0,0,random.uniform(0,.035))),rot=(random.uniform(-25,25),random.uniform(-30,30)+math.degrees(math.asin(min(1,r)))*.0,random.uniform(0,360)))
    bpy.data.objects.remove(g)
def ahuyama_calabaza():
    m=mat([(.3,'#b8550c'),(.48,'#dd7a18'),(.7,'#ee9a35')],scale=2.5,detail=8,stretch=(2,2,.7),rough=.38,coat=.2,bump=.12,sss=.05)
    def rib(q,th,t):
        k=1-.17*(abs(cos(5*th))**6);return Vector((q.x*k,q.y*k,q.z*(1-.05*abs(cos(5*th))**6)))
    lathe([(0,-.55),(.25,-.66),(.6,-.68),(.98,-.42),(1.12,0),(1,.42),(.65,.66),(.3,.6),(.1,.46),(0,.44)],m,seg=200,mod=rib,loc=(-.3,.35,.68))
    st=mat(['#6b6a35','#8f8a4c','#a9a266'],stretch=(4,4,.5),bump=.6,rough=.8);tube([(-.3,.35,1.08),(-.28,.33,1.38),(-.12,.28,1.62)],[.17,.1,.13],st)
    fl=mat(['#f0962a','#f7ae46','#fbc266'],scale=3,rough=.42,sss=.25,sssr=(1,.5,.1),bump=.25,bscale=14)
    for x,y,z,rz,s in[(.62,-.88,.19,20,.38),(1.1,-.68,.18,-25,.36),(.2,-1.02,.16,48,.32),(.8,-.8,.53,8,.33)]:box(s,s,s,fl,.03,loc=(x,y,z),rot=(0,0,rz))
def zanahoria():
    m=mat([(.3,'#cf5a0c'),(.5,'#ea7a1b'),(.7,'#f59a3c')],scale=3,detail=7,stretch=(.6,5,5),rough=.42,coat=.15,bump=.2,bscale=4,sss=.1)
    def car(loc,rot,L,s):
        pr=[(0,-L*.03),(.24,-.02),(.37,.06),(.4,.25),(.36,.7),(.27,1.25),(.16,1.8),(.06,2.2),(0,2.3)]
        def md(q,th,t):
            k=1-.05*max(0,noise.noise(Vector((q.z*9,cos(th)*.7,sin(th)*.7+L))))*2;return Vector((q.z*L/2.3-L/2,q.y*k,q.x*k))
        o=lathe(pr,m,mod=md,loc=loc,rot=rot,sc=s);g=LEAF()
        for i in range(9):
            a=random.uniform(-.5,.5);b=random.uniform(-.1,.55);P=[Vector((-L/2+.02,a*.12,b*.1))+Vector((-t*.85,a*t*.75,b*t*.8-.25*t*t)) for t in(0,.35,.7,1)];q=tube(P,[.025,.018,.012,.006],g,seg=8);q.parent=o
            for k in range(14):
                t=.3+.7*k/14;p=Vector((-L/2+.02,a*.12,b*.1))+Vector((-t*.85,a*t*.75,b*t*.8-.25*t*t));e=leaf(g,L=.2*(1.15-t*.5),W=.045,bend=.03,loc=p,rot=(random.uniform(-40,40),random.uniform(-25,15),180+(55 if k%2 else -55)));e.parent=o
    car((0,.42,.4),(0,0,-16),2.0,1);car((.15,-.3,.37),(0,0,-36),1.85,.92)
    fc=mat([(.3,'#ef8a25'),(.7,'#f9ab4c')],scale=3,rough=.4,sss=.2,bump=.1);co=mat('#f8bd62',rough=.4,sss=.2,bump=.1)
    for x,y,z,rx,r in[(-.72,-.95,.02,0,.3),(-.25,-1.08,.05,14,.28),(-1.02,-.6,.02,0,.26)]:
        o=extrude([(r*cos(a*pi/20),r*sin(a*pi/20)) for a in range(40)],.09,[fc,m],.012,loc=(x,y,z),rot=(rx,0,0));q=extrude([(r*.42*cos(a*pi/14),r*.42*sin(a*pi/14)) for a in range(28)],.004,co,0,loc=(0,0,.09));q.parent=o

def plate():
    lathe([(0,0),(.75,0),(.8,.04),(1.02,.16),(1.3,.27),(1.33,.29),(1.3,.31),(1.02,.22),(.84,.12),(.7,.09),(0,.09)],mat(['#2f6c8e','#3a7da1'],rough=.24,coat=.6,bump=0),seg=160)
def plato_vacio():plate()
def plato_croquetas():
    plate();ms=[mat(c,scale=5,rough=.68,bump=.55,bscale=16) for c in(['#7d4a22','#99602f'],['#8c5729','#a96e39'],['#6f3f1c','#87522a'])]
    ks=[blob(m,.125,.1,1.5,4,i,(1,1,.62),fn=lambda q:q*(1-.35*math.exp(-((q.x**2+q.y**2)/.0022)))) for i,m in enumerate(ms)]
    for i in range(330):
        r=.93*math.sqrt(random.random());a=random.uniform(0,2*pi);h=.13+random.random()*.42*(1-(r/.98)**2);inst(ks[i%3],loc=(r*cos(a),r*sin(a),h),rot=(random.uniform(-50,50),random.uniform(-50,50),random.uniform(0,360)),sc=random.uniform(.9,1.12))
    for k in ks:bpy.data.objects.remove(k)
def plato_natural():
    plate();me=mat(['#7d3b2a','#9a5038','#b56c4e'],scale=4,rough=.5,coat=.15,sss=.12,bump=.5,bscale=9);ca=mat(['#e06c14','#f08a2a'],rough=.4,sss=.15,bump=.12);pu=mat(['#eba53c','#f3bd5c'],rough=.45,sss=.2,bump=.2);gr=mat(['#4c8a2c','#74ad45'],rough=.4,sss=.15,bump=.1);ri=mat(['#f0ead8','#fbf7ec'],rough=.45,sss=.3,bump=.05)
    base=blob(me,.9,.12,2.5,5,2,(1,1,.34),loc=(0,0,.16))
    for i in range(130):
        r=.86*math.sqrt(random.random());a=random.uniform(0,2*pi);z=.17+.33*(1-(r/.95)**2)+random.uniform(-.02,.05);L=(r*cos(a),r*sin(a),z);R=[random.uniform(-40,40),random.uniform(-40,40),random.uniform(0,360)];k=i%7
        if k<3:blob(me,random.uniform(.13,.19),.28,2,4,i,(1.2,.9,.75),loc=L,rot=R)
        elif k==3:s=random.uniform(.13,.17);box(s,s,s,ca,.018,loc=L,rot=R)
        elif k==4:s=random.uniform(.14,.18);box(s,s,s,pu,.022,loc=L,rot=R)
        elif k==5:blob(gr,.066,.02,sub=3,loc=(L[0],L[1],z+.03))
        else:
            for _ in range(5):blob(ri,1,0,sub=2,sq=(.075,.024,.024),loc=(L[0]+random.uniform(-.09,.09),L[1]+random.uniform(-.09,.09),z+.07),rot=R)
def _pile(n,R,h0,h1,f,seed=3):
    random.seed(seed)
    for i in range(n):
        r=R*math.sqrt(random.random());a=random.uniform(0,2*pi);z=h0+h1*(1-(r/(R*1.1))**2)+random.uniform(-.02,.04)
        f(i,(r*cos(a),r*sin(a),z),[random.uniform(-40,40),random.uniform(-40,40),random.uniform(0,360)])
def _chicken():return mat(['#e2bf8f','#f1dcb8','#f8ead0'],scale=3,rough=.5,sss=.2,sssr=(1,.6,.35),bump=.3,bscale=9)
def _carrot():return mat(['#e06c14','#f08a2a'],rough=.4,sss=.15,bump=.12)
def _disc(m,r,h,**k):return extrude([(r*cos(a*pi/16),r*sin(a*pi/16)) for a in range(32)],h,m,.01,**k)
def receta_pollo():
    plate();ch=_chicken();pu=mat(['#e08a1e','#f2a93c','#f7bd5e'],scale=3,rough=.4,coat=.15,sss=.25,sssr=(1,.5,.15),bump=.35,bscale=7);ca=_carrot()
    blob(pu,.92,.14,2.6,5,4,(1,1,.3),loc=(0,0,.17))
    def f(i,L,R):
        if i%3<2:s=random.uniform(.19,.26);box(s*1.15,s,s*.8,ch,.035,loc=L,rot=R)
        else:
            for _ in range(3):box(.2,.028,.028,ca,.006,seg=2,loc=(L[0]+random.uniform(-.08,.08),L[1]+random.uniform(-.08,.08),L[2]+.08),rot=(random.uniform(-15,15),random.uniform(-15,15),random.uniform(0,360)))
    _pile(66,.76,.24,.3,f)
def receta_pavo():
    plate();tu=mat(['#b98a66','#cfa27c','#e0bb98'],scale=5,rough=.6,sss=.12,bump=.5,bscale=11);zi=mat(['#dfe6a6','#eef1c8'],rough=.4,sss=.25,bump=.08);zr=mat(['#2f6a26','#4c8a34'],scale=6,rough=.35,coat=.2,bump=.08);bl=mat(['#26305e','#3c4a86'],scale=4,rough=.5,bump=.06);ap=mat(['#f6ecc4','#fbf5dc'],rough=.4,sss=.3,bump=.05)
    blob(tu,.9,.2,3.2,5,5,(1,1,.32),loc=(0,0,.17))
    def f(i,L,R):
        k=i%8
        if k<4:blob(tu,random.uniform(.09,.15),.35,3,4,i,(1.2,1,.8),loc=L,rot=R)
        elif k<6:
            o=_disc(zr,.17,.06,loc=(L[0],L[1],L[2]+.05),rot=(R[0]*.6,R[1]*.6,R[2]));q=_disc(zi,.148,.07,loc=(0,0,-.004));q.parent=o
        elif k==6:blob(bl,.085,.03,2,4,i,loc=(L[0],L[1],L[2]+.07))
        else:s=.13;box(s,s,s,ap,.02,loc=(L[0],L[1],L[2]+.05),rot=R)
    _pile(120,.82,.2,.3,f,5)
def receta_res():
    plate();me=mat(['#5d3222','#7c4630','#9a5f43'],scale=4,rough=.5,coat=.15,sss=.1,bump=.5,bscale=8);ca=_carrot();cc=mat('#f7b45c',rough=.4,sss=.2,bump=.1);sp=mat(['#2c6320','#478a30'],scale=4,rough=.4,sss=.1,bump=.2)
    blob(me,.86,.16,3,5,6,(1,1,.3),loc=(0,0,.17))
    def f(i,L,R):
        k=i%6
        if k<3:s=random.uniform(.2,.28);blob(me,s*.62,.22,2.2,4,i,(1.2,1,.8),loc=L,rot=R)
        elif k<5:
            o=_disc(ca,.15,.07,loc=(L[0],L[1],L[2]+.06),rot=(R[0]*.6,R[1]*.6,R[2]));q=_disc(cc,.06,.004,loc=(0,0,.07));q.parent=o
        else:leaf(sp,L=.34,W=.13,bend=.12,loc=(L[0],L[1],L[2]+.1),rot=(R[0]*.4,R[1]*.4,R[2]))
    _pile(96,.8,.2,.3,f,7)
def receta_barf():
    plate();me=mat(['#8f1f1f','#b3302c','#cf5147'],scale=4,stretch=(1,3,1),rough=.35,coat=.35,sss=.2,sssr=(1,.2,.15),bump=.25,bscale=9);li=mat(['#4a1613','#64211b'],scale=3,rough=.22,coat=.6,sss=.1,bump=.1);sk=mat(['#e3a994','#efc3ae','#f5d6c4'],scale=4,rough=.35,coat=.3,sss=.3,sssr=(1,.4,.3),bump=.3,bscale=9);bo=mat(['#eadfc6','#f6efdd'],rough=.5,sss=.2,bump=.15);ca=_carrot();gr=mat(['#4c8a2c','#74ad45'],rough=.4,sss=.15,bump=.1)
    blob(me,.86,.16,3,5,8,(1,1,.28),loc=(0,0,.16))
    def f(i,L,R):
        k=i%9
        if k<4:s=random.uniform(.2,.28);box(s*1.1,s,s*.8,me,.045,loc=L,rot=R)
        elif k<6:blob(li,.13,.25,2,4,i,(1.3,1,.55),loc=(L[0],L[1],L[2]+.03),rot=(R[0]*.4,R[1]*.4,R[2]))
        elif k<8:s=.1;box(s,s,s,ca,.015,loc=(L[0],L[1],L[2]+.07),rot=R)
        else:blob(gr,.06,.02,sub=3,loc=(L[0],L[1],L[2]+.09))
    _pile(80,.8,.2,.24,f,9)
    for (x,y,z,rz) in((-.12,.24,.6,24),(.16,-.24,.58,-14)):
        P=[Vector((t,.05*sin(t*5),.05*cos(t*4))) for t in(-.5,-.3,-.1,.1,.3,.5)];o=tube(P,[.11,.15,.135,.15,.135,.1],sk,seg=28,loc=(x,y,z),rot=(0,0,rz))
        for sx in(-1,1):q=blob(bo,.075,.2,3,4,2,(1.1,1,1),loc=(sx*.55,.05*sin(sx*2.7),.0));q.parent=o
def receta_mixta():
    plato_croquetas();ch=_chicken();gr=mat(['#4c8a2c','#74ad45'],rough=.4,sss=.15,bump=.1)
    def f(i,L,R):
        if i%4<3:s=random.uniform(.17,.23);box(s*1.25,s*.8,s*.7,ch,.03,loc=L,rot=[r*.5 for r in R[:2]]+[R[2]])
        else:leaf(gr,L=.13,W=.05,bend=.05,loc=(L[0],L[1],L[2]+.1),rot=(R[0]*.4,R[1]*.4,R[2]))
    _pile(26,.5,.42,.22,f,11)
def _red():return mat(['#8f1f1f','#b3302c','#cf5147'],scale=4,stretch=(1,3,1),rough=.35,coat=.35,sss=.2,sssr=(1,.2,.15),bump=.25,bscale=9)
def _skin():return mat(['#e3a994','#efc3ae','#f5d6c4'],scale=4,rough=.38,coat=.25,sss=.3,sssr=(1,.4,.3),bump=.3,bscale=9)
def _bone():return mat(['#eadfc6','#f6efdd'],rough=.5,sss=.2,bump=.15)
def _drum(m,bo,loc,rot,sc=1):
    e=bpy.data.objects.new('e',None);bpy.context.collection.objects.link(e);e.location=loc;e.rotation_euler=[math.radians(a) for a in rot];e.scale=(sc,)*3
    o=tube([(-1,0,0),(-.62,0,.03),(-.2,0,.05),(.25,0,.02),(.55,0,0)],[.3,.47,.4,.2,.13],m,seg=40);o.parent=e
    o=tube([(.5,0,0),(.8,0,0),(1.02,0,0)],[.085,.08,.1],bo);o.parent=e
    for y in(-.08,.08):o=blob(bo,.12,.08,2,4,2,loc=(1.08,y,0));o.parent=e
def barf_huesos():
    s=_skin();b=_bone();_drum(s,b,(-.1,.45,.45),(0,4,12));_drum(s,b,(.1,-.45,.45),(0,4,-24),.95)
def barf_carne():
    m=_red()
    for i,(x,y,z,r) in enumerate([(-.5,.2,.3,15),(.25,.35,.3,-20),(.75,-.25,.28,35),(-.15,-.45,.3,5),(-.85,-.4,.27,50),(.1,0,.82,28),(-.5,-.15,.8,-12)]):
        blob(m,.42,.1,1.6,5,i,(1,1,1),fn=lambda q:Vector(tuple(math.copysign(abs(c/.42)**.55*.33,c) for c in q)),loc=(x,y,z),rot=(4*i,3*i,r))
def barf_visceras():
    l=mat(['#4a1613','#6d251f','#7d332a'],scale=2.4,rough=.2,coat=.6,sss=.12,bump=.06);h=mat(['#7d2020','#9c302c'],scale=3,rough=.3,coat=.45,sss=.15,bump=.12);f=mat(['#ecd9b4','#f6ead0'],rough=.45,sss=.2,bump=.2)
    blob(l,.95,.22,1.1,5,3,(1.15,.8,.34),loc=(-.25,.25,.33),rot=(0,0,18));blob(l,.7,.22,1.2,5,8,(1.15,.75,.36),loc=(-.45,-.35,.58),rot=(6,-8,-20))
    for x,y,r in((.75,-.45,-20),(1.05,.15,25)):
        blob(h,.42,.06,1.5,5,4,(1,.85,1.1),fn=lambda q:q*(1-.35*max(0,-q.x)),loc=(x,y,.38),rot=(0,60,r));blob(f,.2,.25,2,4,6,(1,1,.7),loc=(x-.18,y+.1,.7))
def barf_vegetales():
    ca=mat([(.3,'#cf5a0c'),(.5,'#ea7a1b'),(.7,'#f59a3c')],scale=3,stretch=(.6,5,5),rough=.42,coat=.15,bump=.2,bscale=4,sss=.1);ci=mat('#f8bd62',rough=.4,sss=.2,bump=.1);zr=mat(['#2f6a26','#4c8a34'],scale=6,rough=.35,coat=.2,bump=.08);zi=mat(['#dfe6a6','#eef1c8'],rough=.4,sss=.25,bump=.08);sp=mat(['#2c6320','#478a30','#66a544'],scale=4,rough=.42,sss=.1,bump=.2);pu=mat(['#e08a1e','#f2a93c'],rough=.4,sss=.2,bump=.2)
    for i in range(11):leaf(sp,L=random.uniform(.9,1.15),W=.36,bend=.45,loc=(-.15,.3,.15+i*.03),rot=(random.uniform(-20,20),-28,i*33))
    for x,y,z,rx,ry in((-.75,-.45,.08,0,0),(-.45,-.75,.16,20,10),(-.95,-.05,.18,10,-18)):
        o=_disc(ca,.36,.14,loc=(x,y,z),rot=(rx,ry,0));q=_disc(ci,.15,.004,loc=(0,0,.14));q.parent=o
    for x,y,z,rx,ry in((.25,-.8,.08,0,0),(.6,-.5,.2,18,-14)):
        o=_disc(zr,.38,.14,loc=(x,y,z),rot=(rx,ry,0));q=_disc(zi,.335,.15,loc=(0,0,-.004));q.parent=o
    for x,y,z,r in((.95,.0,.24,20),(.72,.3,.58,50),(.2,-.1,.22,12),(-.15,-.2,.24,40),(.45,.05,.24,65)):box(.44,.44,.44,pu,.06,loc=(x,y,z),rot=(0,0,r))
def prot_pollo():
    m=mat(['#b8702c','#d3934a','#e3b06c'],scale=2.6,rough=.4,coat=.25,sss=.15,bump=.25,bscale=9);_drum(m,_bone(),(0,0,.5),(0,8,-22))
def prot_cordero():
    m=mat(['#7d2a24','#a8463c','#c0645a'],scale=3,rough=.4,coat=.25,sss=.15,bump=.25);f=mat(['#ecd9c0','#f7ecdc'],rough=.45,sss=.25,bump=.15);b=_bone()
    for dx,dy,dz,r in((0,.35,.2,18),(.05,-.4,.24,-4)):
        e=bpy.data.objects.new('e',None);bpy.context.collection.objects.link(e);e.location=(dx,dy,dz);e.rotation_euler=(0,0,math.radians(r))
        o=blob(f,.62,.06,1.3,5,1,(1.1,.85,.32),loc=(-.6,0,0));o.parent=e;o=blob(m,.54,.05,1.3,5,1,(1.08,.82,.42),loc=(-.6,0,.02));o.parent=e
        o=tube([(-.15,.12,0),(.4,.22,.02),(.95,.12,.04)],[.13,.08,.09],b);o.parent=e
def prot_res():
    m=mat(['#8a2420','#b03a33','#cf6a5e'],scale=2.2,stretch=(1,2.5,1),rough=.36,coat=.3,sss=.2,sssr=(1,.2,.15),bump=.2);f=mat(['#ecd9c0','#f7ecdc'],rough=.45,sss=.25,bump=.15);b=_bone()
    sh=lambda k:[((1.05+.18*cos(2*a)+.14*sin(a*3))*k*cos(a),(.72+.1*cos(a-1))*k*sin(a)) for a in [i*pi/40 for i in range(80)]]
    o=extrude(sh(1),.32,f,.1,rot=(0,0,-18));q=extrude(sh(.88),.34,m,.05,loc=(0,0,-.004));q.parent=o
    q=lathe([(.1,0),(.2,0),(.22,.18),(.2,.37),(.1,.37),(.09,.18),(.1,0)],b,loc=(-.55,.1,0));q.parent=o
def _bolsa(c1,c2,metal=.8,rough=.36):
    m=mat([c1,c2],scale=1.2,rough=rough,metal=metal,coat=.15 if metal else 0,bump=.12,bscale=2.2);d=mat(c2,rough=rough+.05,metal=metal,bump=.05);W=.78;H=2.25
    def md(q,th,t):
        k=min(1,max(0,q.z/H));dep=.34*(1-k**3.2)+.018;w=W*(1-.05*sin(k*pi));sg=lambda v,e:math.copysign(abs(v)**e,v)
        return Vector((w*sg(cos(th),.42),dep*sg(sin(th),.62)*(1+.05*noise.noise(Vector((cos(th)*2,k*3,1)))),q.z))
    lathe([(0,0),(.7,0),(.98,.03),(1,.12),(1,.6),(1,1.1),(1,1.6),(1,2.1),(1,2.25),(0,2.25)],m,seg=160,mod=md)
    box(1.58,.05,.17,d,.015,loc=(0,0,2.28))
    for i in range(3):box(1.56,.056,.014,m,.004,seg=2,loc=(0,0,2.24+i*.04))
def bolsa_super():_bolsa('#e0aa2c','#f8cf5a')
def bolsa_natural():_bolsa('#c3c8cf','#eceff3')
def bolsa_valor():_bolsa('#a8602f','#d08a54')
def bolsa_economica():_bolsa('#cdb48c','#dcc7a3',0,.8)
def _trans(p):
    plate();A=[mat(c,scale=5,rough=.68,bump=.55,bscale=16) for c in(['#c99a5c','#dcb47a'],['#d6a868','#e6c48f'])];B=[mat(c,scale=5,rough=.68,bump=.55,bscale=16) for c in(['#5a2f16','#784622'],['#6f3f1c','#87522a'])]
    f=lambda q:q*(1-.35*math.exp(-((q.x**2+q.y**2)/.0022)));ka=[blob(m,.125,.1,1.5,4,i,(1,1,.62),fn=f) for i,m in enumerate(A)];kb=[blob(m,.125,.1,1.5,4,i,(1,1,.62),fn=f) for i,m in enumerate(B)];random.seed(3)
    for i in range(330):
        r=.93*math.sqrt(random.random());a=random.uniform(0,2*pi);h=.13+random.random()*.42*(1-(r/.98)**2)
        inst(random.choice(kb if random.random()<p else ka),loc=(r*cos(a),r*sin(a),h),rot=(random.uniform(-50,50),random.uniform(-50,50),random.uniform(0,360)),sc=random.uniform(.9,1.12))
    for k in ka+kb:bpy.data.objects.remove(k)
def cambio_25():_trans(.25)
def cambio_50():_trans(.5)
def cambio_75():_trans(.75)
def cambio_100():_trans(1)
def mezcla_caldo():
    plato_croquetas();q=mat(['#c98a3a','#dba04e'],rough=.06,coat=.8,trans=.55,bump=0,ior=1.33,alpha=.82);lathe([(0,.27),(.6,.27),(1.12,.265)],q,seg=120)
    gr=mat(['#4c8a2c','#74ad45'],rough=.4,sss=.15,bump=.1)
def mezcla_cruda():
    plato_croquetas();m=_red()
    def f(i,L,R):s=random.uniform(.2,.27);box(s*1.1,s,s*.8,m,.045,loc=(-abs(L[0])*.9-.05,L[1],L[2]),rot=R)
    _pile(34,.8,.3,.3,f,4)
ALL='plato_vacio plato_croquetas plato_natural chocolate uvas xilitol masa_cruda huesos_cocidos nueces_macadamia cebolla pan_blanco queso_lacteos atun_enlatado embutidos_salchichas huevo_cocido pescado_salmon arroz_blanco ahuyama_calabaza manzana zanahoria'.split()
VIEW={**{'mezcla_caldo':50,'mezcla_cruda':50},**{'cambio_%d'%k:50 for k in(25,50,75,100)},'barf_huesos':40,'barf_carne':34,'barf_visceras':38,'barf_vegetales':40,'prot_pollo':34,'prot_cordero':48,'prot_res':46,**{'bolsa_'+k:9 for k in 'super natural valor economica'.split()},**{k:50 for k in 'receta_pollo receta_pavo receta_res receta_barf receta_mixta'.split()},'plato_vacio':50,'plato_croquetas':50,'plato_natural':50,'chocolate':34,'xilitol':34,'huevo_cocido':28,'atun_enlatado':32,'pescado_salmon':40,'zanahoria':42,'huesos_cocidos':38,'embutidos_salchichas':36,'masa_cruda':30,'arroz_blanco':22,'manzana':14,'uvas':8,'pan_blanco':26}
if __name__=='__main__':
    import time
    res,spp=int(sys.argv[1]),int(sys.argv[2])
    for n in sys.argv[3].split(',') if len(sys.argv)>3 and sys.argv[3]!='all' else ALL:
        t=time.time()
        try:
            reset();globals()[n]();render(f'out/{n}.png',res,spp,VIEW.get(n,24),az=-14 if not n.startswith('bolsa') else 0);print('@',n,round(time.time()-t,1),flush=True)
        except Exception as ex:
            import traceback;print('@ERR',n,traceback.format_exc()[-500:],flush=True)
