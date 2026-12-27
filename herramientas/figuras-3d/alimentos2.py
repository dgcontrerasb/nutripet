import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from foods import *
from foods import _bone,_disc,_pile
R=random.uniform
def grp(loc=(0,0,0),rot=(0,0,0),sc=1):
    e=bpy.data.objects.new('e',None);bpy.context.collection.objects.link(e);e.location=loc;e.rotation_euler=[math.radians(a) for a in rot];e.scale=(sc,)*3;return e
def P(e,*os):
    for o in os:o.parent=e
    return e
def circ(r=1,ry=None,n=72):return [(r*cos(2*pi*i/n),(ry or r)*sin(2*pi*i/n)) for i in range(n)]
def egg(r,L,k=.25,n=72):return [(r*cos(a)*(1-k*sin(a)),L*sin(a)) for a in [2*pi*i/n for i in range(n)]]
def sc(o,k):return [(x*k,y*k) for x,y in o]
def half(out,depth,skin,layers,loc,rot,s=1):
    """media fruta: cáscara abombada y cara cortada (+z) con capas [(k,mat,alto)]"""
    n=len(out);v=[];f=[];N=16
    for i in range(N+1):
        a=pi/2*i/N;k=max(.004,sin(a));v+=[(x*k,y*k,-depth*cos(a)) for x,y in out]
    for i in range(N):
        for j in range(n):f.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    f.append(tuple(range(N*n,N*n+n)))
    e=grp(loc,rot,s);o=obj(v,f,skin);P(e,o)
    for i,(k,m,h) in enumerate(layers):P(e,extrude(sc(out,k),.02+h,m,.008,loc=(0,0,-.015+i*.002)))
    return e
def slab(out,h,skin,layers,loc,rot,s=1):
    e=grp(loc,rot,s);P(e,extrude(out,h,skin,.02))
    for i,(k,m) in enumerate(layers):P(e,extrude(sc(out,k),h+.012+.006*i,m,.006,loc=(0,0,-.003)))
    return e
def segs(e,n,r,m,z,k=.86):
    for i in range(n):
        a=2*pi*i/n;w=pi/n*k;S=[(r*.12*cos(0),0)]+[(r*cos(w*t)*(1-.03*t*t),r*sin(w*t)) for t in(-1,-.6,-.2,.2,.6,1)]
        P(e,extrude(S,.03,m,.012,loc=(0,0,z),rot=(0,0,math.degrees(a))))
def stem(p0,p1,p2,r=.045,c=('#4a2e17','#7b5530')):return tube([p0,p1,p2],[r,r*.9,r*1.3],mat(list(c),bump=.4,rough=.8))
def GR(a='#3f7d25',b='#6faa40',**k):return mat([a,b],**{**dict(scale=4,rough=.42,coat=.15,bump=.12,sss=.08,sssr=(.3,1,.2)),**k})
def bowlc(a,b):
    lathe([(0,0),(.42,0),(.45,.08),(.74,.2),(1,.5),(1.08,.82),(1.04,.84),(1,.8),(.9,.5),(.6,.28),(0,.2)],mat([a,b],rough=.22,coat=.7,bump=0))
def heap(mats,shape,n,h=.42,rr=.97,sm=(.9,1.1),z0=.77,base=None):
    blob(base or mats[0],1,.03,2,5,1,(.95,.95,h*.95),loc=(0,0,z0-.03));gs=[shape(m) for m in mats]
    for i in range(n):
        z=random.random();a=R(0,2*pi);r=math.sqrt(1-z*z);inst(gs[i%len(gs)],loc=(r*cos(a)*rr,r*sin(a)*rr,z*h+z0+R(0,.03)),rot=(R(-35,35),R(-35,35),R(0,360)),sc=R(*sm))
    for g in gs:bpy.data.objects.remove(g)
GLASS=lambda:mat('#ffffff',trans=1,rough=.02,bump=0,ior=1.3)

def alcohol():
    g=mat(['#173d22','#235c33'],rough=.12,coat=.8,bump=0);lb=mat(['#e9d9ae','#f2e6c4'],rough=.6,bump=.05);rd=mat(['#8d1826','#a5222f'],rough=.35,bump=0)
    lathe([(0,0),(.42,0),(.46,.05),(.46,.6),(.46,1.25),(.4,1.5),(.2,1.72),(.15,1.9),(.15,2.3),(.18,2.31),(.18,2.4),(0,2.4)],g,loc=(-.45,.3,0));lathe([(.466,.35),(.47,.36),(.47,1.0),(.466,1.01)],lb,loc=(-.45,.3,0));lathe([(.473,.62),(.476,.63),(.476,.78),(.473,.79)],rd,loc=(-.45,.3,0));lathe([(.16,1.98),(.175,2.0),(.19,2.42),(0,2.43)],rd,loc=(-.45,.3,0))
    lathe([(0,0),(.36,0),(.36,.02),(.06,.06),(.035,.2),(.035,.65),(.12,.75),(.36,.95),(.42,1.2),(.34,1.6),(.325,1.6),(.4,1.2),(.34,.97),(.1,.79),(0,.78)],GLASS(),loc=(.5,-.4,0));lathe([(0,.79),(.1,.8),(.335,.98),(.392,1.17),(.385,1.24),(0,1.24)],mat(['#6d0f22','#8a1730'],rough=.08,coat=.5,bump=0),loc=(.5,-.4,0))
def cafeina():
    c=mat(['#b5472d','#c95a3c'],rough=.22,coat=.7,bump=0);lathe([(0,0),(.6,0),(.66,.04),(1.1,.16),(1.14,.19),(1.1,.21),(.6,.1),(0,.09)],c)
    lathe([(0,.1),(.36,.1),(.4,.15),(.62,.45),(.7,.85),(.67,.87),(.64,.84),(.56,.45),(.3,.2),(0,.2)],c);tube([(.6,0,.72),(.92,0,.74),(.98,0,.5),(.75,0,.34),(.52,0,.34)],.055,c)
    lathe([(0,.76),(.5,.76),(.635,.765)],mat(['#2a1208','#43200f'],scale=2,rough=.75,bump=0));lathe([(.54,.768),(.59,.785),(.635,.77)],mat(['#a8713c','#c08a52'],rough=.4,bump=.1))
    b=mat(['#3a1c0d','#5a2f18'],rough=.35,coat=.3,bump=.08);d=mat('#1d0c05',bump=0)
    for i,(x,y) in enumerate([(-.75,-.75),(-.35,-1.0),(.2,-.98),(.75,-.8),(-.05,-1.25)]):
        e=grp((x,y,.17 if i<4 else .1),(R(-15,15),R(-15,15),i*50));P(e,blob(b,1,0,sub=4,sq=(.17,.12,.09)),tube([(-.15,0,.03),(-.05,.015,.088),(.05,-.015,.088),(.15,0,.03)],.012,d,seg=8))
def tamarindo():
    s=mat(['#7a4a24','#97622f','#b07a42'],scale=3,rough=.65,bump=.3);p=mat(['#4a1d10','#6e2f1a'],scale=3,rough=.25,coat=.5,bump=.3)
    def pod(loc,rot,L,m,ph=0):
        n=17;pts=[(L*(i/(n-1)*2-1),.38*(1-(i/(n-1)*2-1)**2),0) for i in range(n)];rad=[(.21+.055*cos(i*pi/2+ph))*min(1,.35+1.2*sin(pi*i/(n-1))) for i in range(n)];return tube(pts,rad,m,seg=32,loc=loc,rot=rot)
    pod((0,.5,.24),(0,0,14),1.2,s);pod((.05,-.05,.42),(8,0,-22),1.15,s,2);pod((-.25,-.7,.2),(0,0,8),.8,p);tube([(1.25,.75,.25),(1.45,.85,.3)],.03,s)
    h=lathe([(0,-.5),(.16,-.42),(.24,-.1),(.25,.2),(.22,.2),(.2,-.1),(0,-.35)],s,loc=(.75,-.62,.22),rot=(0,-88,12))
def nuez_moscada():
    n=mat(['#6e4526','#8f6038','#ab7a4c'],scale=3,stretch=(1,1,.35),rough=.55,bump=.5,bscale=8)
    for i,(x,y,r,rt) in enumerate([(-.55,.35,.55,(70,10,20)),(.5,.45,.5,(80,0,-40))]):blob(n,r,.06,2,5,i,(.85,.85,1.12),loc=(x,y,r*.85),rot=rt)
    f=mat([(.38,'#5a2f17'),(.46,'#d9b98a'),(.6,'#e6cda2'),(.68,'#7a4524')],scale=3.2,detail=3,rough=.5,bump=.1);half(circ(.5,.44),.45,n,[(.95,f,0)],(.1,-.6,.42),(48,8,0))
    d=mat(['#8f6038','#b58550'],scale=9,bump=.5,rough=.9)
    for i in range(60):blob(d,R(.02,.05),.4,sub=2,seed=i,loc=(.95+R(-.3,.3),-.7+R(-.25,.25),.03+R(0,.07)))
def semillas_frutas():
    c=mat(['#7d0a18','#a81224','#c92a35'],scale=1.8,rough=.18,coat=.6,sss=.12,bump=.02);sh=lambda q,th,t:Vector((q.x,q.y,q.z-.0))
    for x,y in((-.6,.1),(.3,.35)):
        lathe([(0,-.5),(.25,-.49),(.5,-.25),(.56,.05),(.46,.35),(.22,.46),(.08,.4),(0,.34)],c,loc=(x,y,.5));tube([(x,y,.86),(x*.8+.05,y+.02,1.35),(.1,.3,1.95)],[.03,.025,.045],GR('#5d7a2a','#8aa548'))
    leaf(LEAF(),L=.85,W=.26,bend=.2,loc=(.1,.28,1.9),rot=(25,12,-8))
    p=mat(['#8a4e28','#b06f3f','#c98a58'],scale=4,rough=.6,bump=.3)
    for i,(x,y,s) in enumerate([(-.15,-.65,.3),(.75,-.5,.33)]):blob(p,s,.25,4,5,i,(1.1,.85,.75),loc=(x,y,s*.72),rot=(10,0,i*70+20))
    a=mat(['#3f1d0d','#63311a'],rough=.25,coat=.4,bump=.03)
    for i,(x,y) in enumerate([(.25,-1.0),(-.6,-.95),(.5,-1.05)]):blob(a,.13,0,sub=4,fn=lambda q:Vector((q.x*1.3,q.y*.65*(1-q.x*4),q.z*.45)),loc=(x,y,.06),rot=(0,0,i*65))
def _cap(m,r,h,**k):return lathe([(0,-.02),(r*.8,-.05*h),(r*.98,-.02),(r,.1*h),(r*.85,.55*h),(r*.5,.88*h),(0,h)],m,**k)
def hongos_silvestres():
    rd=mat(['#b3150f','#d62a1a','#e2472c'],scale=2,rough=.22,coat=.5,bump=.03);w=mat(['#e9dcc0','#f6edd8'],rough=.6,sss=.15,bump=.2);g=mat(['#e2cfa8','#efe0c0'],scale=2,rough=.7,bump=.1)
    for x,y,s,ry in((-.3,.2,1,-6),(.7,-.4,.62,10)):
        e=grp((x,y,0),(0,ry,0),s);P(e,lathe([(0,0),(.3,0),(.34,.14),(.24,.4),(.19,.9),(.2,1.25),(0,1.25)],w),lathe([(.19,.95),(.36,.8),(.38,.79),(.2,.99)],w),_cap(rd,.95,.68,loc=(0,0,1.2)),lathe([(.15,1.17),(.5,1.15),(.9,1.18)],g))
        for i in range(22):
            a=i*2.4;t=math.sqrt((i+.6)/22);rr=.93*t;z=1.2+.68*math.sqrt(max(0,1-t**2.4))+.0;P(e,blob(w,R(.05,.1),.15,sub=3,seed=i,sq=(1,1,.5),loc=(rr*cos(a),rr*sin(a),z),rot=(0,0,0)))
    gr=GR()
    for i in range(14):leaf(gr,L=R(.35,.6),W=.05,bend=.1,loc=(-.3+R(-.4,.4),.1+R(-.4,.2),.0),rot=(0,-60+R(-20,20),R(0,360)))
def aguacate():
    sk=mat(['#1f3a17','#34572a','#4a6e35'],scale=5,rough=.45,coat=.2,bump=.6,bscale=12);g=mat(['#8fb53c','#a5c653'],rough=.4,sss=.2,sssr=(.6,1,.2),bump=.03);y=mat(['#e3dc84','#efe9a3'],rough=.38,sss=.25,bump=.05);pt=mat(['#6b3c1c','#8f5a30','#a87041'],scale=2.5,rough=.3,coat=.35,bump=.08)
    O=[(x*(1-.12*math.exp(-((yy-.55)/.3)**2)),yy) for x,yy in egg(.72,1.0,.3)]
    o=blob(sk,.8,.02,2,6,1,fn=lambda q:Vector((q.x*(1-.35*q.z),q.y*(1-.35*q.z),q.z*1.3)),loc=(-.45,.55,.72),rot=(20,-72,20))
    e=half(O,.62,sk,[(.95,g,0),(.84,y,0)],(.35,-.35,.72),(56,6,-14));P(e,blob(pt,.34,.03,2,5,2,loc=(0,-.25,.05)))
def otras_nueces():
    w=mat(['#8a5a2c','#ab7a44','#c39a62'],scale=4,rough=.6,bump=.35);a=mat(['#7e431b','#a5622e','#bd7c42'],scale=5,stretch=(.4,4,4),rough=.55,bump=.4);ps=mat(['#d2b684','#e3cc9e'],rough=.5,bump=.1);pg=mat(['#7f9a34','#9fb74e'],rough=.55,bump=.3)
    for i,(x,y,r) in enumerate([(-.55,.35,.55),(.5,.45,.52)]):
        def f(q,r=r):
            t=math.atan2(q.z,q.x);n=q.normalized();rd=abs(noise.noise(n*3.2+Vector((i*5,0,0))));return q*(1-.22*math.exp(-(rd/.09)**2)*.6)*(1+.07*math.exp(-(q.y/.05)**2))
        blob(w,r,.03,2,6,i,(1,1.05,1.08),fn=f,loc=(x,y,r),rot=(20,10,30+i*60))
    al=lambda q:Vector((q.x*1.5*(1),q.y*(1-.5*max(0,q.x*3)),q.z*.6))
    for i,(x,y,z,r) in enumerate([(-.75,-.55,.13,20),(-.25,-.75,.13,-35),(-.45,-.45,.3,70)]):blob(a,.24,.03,2,5,i,fn=al,loc=(x,y,z),rot=(0,0,r))
    for i,(x,y,r) in enumerate([(.35,-.6,30),(.85,-.35,-20),(.75,-.85,80)]):
        e=grp((x,y,.16),(0,0,r));P(e,blob(pg,.17,.05,2,4,i,(1.35,.75,.85)))
        for s in(-1,1):o=blob(ps,.21,.02,2,5,i,fn=lambda q,s=s:Vector((q.x*1.35,max(0,q.y*s)*s*.8,q.z*.85)),loc=(0,s*.045,0),rot=(0,0,s*9));P(e,o)
def tomate():
    m=mat(['#b81a10','#d63020','#e2512f'],scale=1.8,rough=.2,coat=.5,sss=.12,bump=.03);gn=GR();fl=mat(['#e4573c','#ee7a58'],scale=4,rough=.25,coat=.4,sss=.25,bump=.1);gel=mat(['#c62f1a','#e58a3a'],scale=5,rough=.12,coat=.7,sss=.2,bump=.1);sd=mat('#f0d58a',rough=.4,bump=0)
    lob=lambda q,th,t:Vector((q.x*(1+.04*cos(5*th)),q.y*(1+.04*cos(5*th)),q.z))
    lathe([(0,-.6),(.4,-.6),(.85,-.3),(.95,.05),(.8,.42),(.4,.56),(.12,.48),(0,.44)],m,mod=lob,loc=(-.3,.35,.62))
    for i in range(6):leaf(gn,L=.55,W=.09,bend=-.05,loc=(-.3,.35,1.12),rot=(0,-8,i*60+15))
    stem((-.3,.35,1.08),(-.28,.35,1.22),(-.2,.33,1.36),.045,('#3f6a22','#6d9440'))
    e=slab(circ(.66),.17,m,[(.95,fl)],(.62,-.62,.18),(22,6,0))
    for i in range(5):
        a=i*72;g=grp((0,0,.18),(0,0,a));g.parent=e;P(g,extrude([(.16+.17*(1+cos(t))*1.05,.15*sin(t)*(1+.35*cos(t))) for t in [k*pi/14 for k in range(28)]],.012,gel,.004))
        for k in range(5):P(g,blob(sd,.03,0,sub=2,sq=(1.4,.8,.5),loc=(R(.22,.44),R(-.1,.1),.016)))
def sal_condimentos():
    b=mat(['#2b6f96','#3a86ae'],rough=.2,coat=.6,bump=0);me=mat(['#b9c0c4','#ccd2d5'],metal=1,rough=.25,bump=.02);d=mat('#25292b',bump=0);w=mat(['#e4ebee','#ffffff'],scale=20,rough=.5,bump=.4);k=mat(['#b07224','#c98d38','#dba851'],scale=9,rough=.7,bump=.5,bscale=20);fo=mat(['#c93a22','#dd5230'],metal=.3,rough=.35,bump=.15)
    lathe([(0,0),(.5,0),(.54,.05),(.5,.5),(.42,1.15),(.41,1.3),(0,1.3)],b,loc=(-.4,.3,0));lathe([(.43,1.28),(.45,1.3),(.45,1.5),(.36,1.68),(.16,1.75),(0,1.76)],me,loc=(-.4,.3,0))
    for i in range(7):a=i*pi/3;r=.0 if i==6 else .19;blob(d,.035,0,sub=2,sq=(1,1,.4),loc=(-.4+r*cos(a),.3+r*sin(a),1.735 if i<6 else 1.76))
    for x,y,z,r in((.55,-.1,.21,15),(.95,-.55,.21,-20),(.72,-.32,.62,40)):box(.42,.42,.42,k,.03,loc=(x,y,z),rot=(0,0,r))
    box(.44,.44,.44,fo,.03,loc=(.3,-.75,.22),rot=(0,0,30))
    for i in range(170):r=.36*math.sqrt(random.random());a=R(0,2*pi);s=R(.025,.05);box(s,s,s,w,.004,seg=1,loc=(-.55+r*cos(a)*1.2,-.75+r*sin(a)*.8,.02+.16*(1-r/.36)*random.random()),rot=(R(0,90),R(0,90),R(0,90)))
def picante():
    r=mat(['#a80f0c','#cb1f14','#dd3a22'],scale=2,rough=.16,coat=.6,sss=.08,bump=.03);g=mat(['#2f6e1f','#4b8f2d','#6aa83e'],scale=2,rough=.18,coat=.5,bump=.03);s=GR('#4b7a28','#79a048');pp=mat(['#2a211c','#4a3b31'],scale=8,rough=.7,bump=.9,bscale=14)
    def ch(m,loc,rot,L):
        e=grp(loc,rot);P(e,tube([(-L,0,0),(-L*.55,-.06,0),(0,-.02,0),(L*.55,.16,.02),(L,.42,.06)],[.2,.25,.21,.13,.02],m,seg=36),lathe([(0,0),(.2,.0),(.215,.05),(.12,.12),(.05,.16),(.045,.2)],s,loc=(-L-.12,.0,0),rot=(0,90,0)),tube([(-L-.1,0,0),(-L-.35,.05,.05),(-L-.5,.14,.12)],[.05,.04,.055],s))
    ch(r,(.05,.4,.25),(0,0,-16),1.05);ch(g,(.1,-.1,.4),(6,4,20),1.0);ch(r,(.1,-.6,.22),(0,0,-8),.9)
    for i in range(9):blob(pp,R(.06,.08),.2,4,3,i,loc=(R(-.9,-.1),R(-1.15,-.85),.07))
def dulces_frituras():
    d=mat(['#b06a2a','#cb8a43','#dda463'],scale=3,rough=.6,bump=.2);pk=mat(['#ec7fa6','#f598b9'],rough=.2,coat=.6,sss=.15,bump=.02);ch=mat(['#3f1d0e','#5a2d17'],rough=.18,coat=.6,bump=.02);cs=[mat(c,rough=.3,bump=0) for c in('#f7d23e','#4fb3e0','#ffffff','#7cc84e','#e8452f')]
    def don(ic,loc,rot,s,sp):
        e=grp(loc,rot,s);P(e,tube([(.62*cos(a),.62*sin(a),0) for a in [2*pi*i/24 for i in range(25)]],.36,d,cap=False,seg=40))
        v=[];f=[];N=96;M=16
        for i in range(N):
            a=2*pi*i/N;ed=.28+.13*sin(a*5+1)+.07*sin(a*9)
            for j in range(M+1):
                t=(-ed)+(pi+2*ed)*j/M;rr=.62+.385*cos(t);v.append((rr*cos(a),rr*sin(a),.385*sin(t)))
        for i in range(N):
            for j in range(M):f.append((i*(M+1)+j,((i+1)%N)*(M+1)+j,((i+1)%N)*(M+1)+j+1,i*(M+1)+j+1))
        o=obj(v,f,ic);o.modifiers.new('s','SOLIDIFY').thickness=.03;P(e,o)
        for i in range(sp):
            a=R(0,2*pi);t=R(.5,2.6);rr=.62+.4*cos(t);c=Vector((rr*cos(a),rr*sin(a),.405*sin(t)));u=Vector((-sin(a),cos(a),0))*cos(i)+Vector((cos(a)*sin(t),sin(a)*sin(t),-cos(t)))*sin(i);P(e,tube([c-u*.05,c,c+u*.05],.017,cs[i%5],seg=8))
    don(ch,(-.35,.5,.36),(0,0,0),1,0);don(pk,(.3,-.3,.75),(38,8,0),.95,70)
def carambola_ruibarbo():
    m=mat(['#d9a80f','#eec32a','#f4d552'],scale=2,rough=.22,coat=.5,sss=.25,sssr=(1,.8,.1),bump=.05);fl=mat(['#f3dc6a','#f9ea98'],rough=.25,coat=.4,sss=.3,bump=.08);rb=mat([(.3,'#b8203a'),(.5,'#d4485a'),(.72,'#a9c06a')],scale=1.1,stretch=(1.2,6,6),rough=.35,coat=.2,bump=.15)
    st=lambda a:.52+.48*max(0,cos(5*a/2*1.0)**2)**1.6 if True else 1
    star=lambda q,th,t:Vector((q.x*(.42+.58*abs(cos(2.5*th))**1.7),q.y*(.42+.58*abs(cos(2.5*th))**1.7),q.z))
    lathe([(0,-1),(.25,-.97),(.62,-.6),(.78,0),(.62,.65),(.22,1),(0,.98)],m,seg=200,mod=star,loc=(-.15,.45,.6),rot=(0,82,16))
    S=[(.6*(.42+.58*abs(cos(2.5*a))**1.7)*cos(a),.6*(.42+.58*abs(cos(2.5*a))**1.7)*sin(a)) for a in [2*pi*i/160 for i in range(160)]]
    slab(S,.14,m,[(.93,fl)],(-.5,-.6,.2),(30,0,18));slab(S,.14,m,[(.93,fl)],(.2,-.85,.08),(8,0,-10))
    for i,(y,r) in enumerate([(-.1,30),(-.45,22)]):tube([(-.6,0,0),(0,.04,.02),(.75,0,.05)],[.14,.12,.11],rb,seg=20,loc=(.9,y,.15+.0*i),rot=(0,0,r+35))
def _lemon(m,loc,rot,s=1):return lathe([(0,-1.0),(.09,-.98),(.16,-.86),(.42,-.68),(.66,-.3),(.7,0),(.64,.34),(.4,.68),(.15,.84),(.1,.93),(0,.95)],m,loc=loc,rot=rot,sc=s)
def limon_toronja():
    y=mat(['#e6b800','#f4cf1c','#f9dd4a'],scale=2,rough=.35,coat=.3,sss=.12,sssr=(1,.8,.1),bump=.25,bscale=26);w=mat(['#fbf3cf','#fffbe6'],rough=.5,sss=.2,bump=.03);p=mat(['#f3d84e','#f8e682'],scale=5,rough=.18,coat=.6,sss=.35,sssr=(1,.8,.2),bump=.15);pk=mat(['#e2564a','#ee7a66'],scale=5,rough=.18,coat=.6,sss=.3,bump=.15);o=mat(['#eb9a3a','#f3b256'],scale=2,rough=.35,coat=.3,sss=.12,bump=.2,bscale=26)
    _lemon(y,(-.45,.5,.68),(0,78,-22));e=half(circ(.72),.72,o,[(.96,w,0)],(.6,-.05,.66),(58,0,14));segs(e,10,.62,pk,.0)
    e=half(circ(.52),.6,y,[(.95,w,0)],(-.4,-.7,.42),(40,0,-10));segs(e,9,.44,p,.0);leaf(LEAF(),L=.7,W=.2,bend=.15,loc=(-1.2,.25,.95),rot=(0,-10,-40))
def esparrago():
    m=mat([(.3,'#4d7f2a'),(.5,'#74a53f'),(.72,'#9cc161')],scale=2,stretch=(1,1,.5),rough=.4,coat=.15,sss=.1,bump=.1);t=mat(['#5b7f38','#7a7f5e','#8fae55'],scale=4,rough=.5,bump=.2);b=mat(['#c8372a','#d84c3a'],rough=.4,bump=0)
    for i,(x,y) in enumerate([(-.38,0),(-.13,-.16),(.13,-.16),(.38,0),(-.25,.2),(.02,.1),(.27,.2)]):
        e=grp((x,y,0),(R(-2,2),x*7,0));h=2.0+R(-.12,.12);P(e,tube([(0,0,.02),(0,0,h*.5),(0,0,h)],[.125,.115,.09],m))
        for k in range(26):
            a=k*2.4;z=h-.15+k*.021;r=.1*(1-k/30);l=leaf(t,L=.2,W=.06,bend=.03,loc=(r*cos(a),r*sin(a),z-.06),rot=(0,-72,math.degrees(a)));P(e,l)
        for k in range(4):a=k*2.1+i;P(e,leaf(t,L=.17,W=.055,bend=.03,loc=(.105*cos(a),.105*sin(a),.55+k*.32),rot=(0,-84,math.degrees(a))))
    lathe([(.56,.62),(.6,.64),(.6,.84),(.56,.86)],b,mod=lambda q,th,t:Vector((q.x,q.y*.62+.02,q.z)))
def _cob(k,loc,rot,hus=True,s=1):
    e=grp(loc,rot,s);y=mat(['#e8a90f','#f5c32c','#fad65a'],scale=2,rough=.22,coat=.45,sss=.2,sssr=(1,.7,.1),bump=.03);P(e,tube([(-1.1,0,0),(0,0,0),(1.05,0,0)],[.3,.36,.12],y))
    g=blob(y,1,0,sub=3,fn=lambda q:Vector([math.copysign(abs(c)**.7,c) for c in q]))
    for i in range(27):
        x=-1.08+i*.083;r=.36*(1-max(0,(x-.25)/.95)**2.2*.75)
        for j in range(16):
            a=2*pi*(j+.5*(i%2)*0)/16;s2=r/.36;c=inst(g,loc=(x,r*cos(a),r*sin(a)),rot=(math.degrees(a),0,0),sc=(.046,.075,.07*s2+.01));c.parent=e
    bpy.data.objects.remove(g)
    if hus:
        h=mat(['#6d9a38','#93b956','#b4cf7c'],scale=3,stretch=(.4,6,6),rough=.5,sss=.1,bump=.25)
        for a in range(0,360,60):P(e,leaf(h,L=1.35,W=.36,bend=.32,loc=(-1.25,0,0),rot=(a,-14,0)))
        P(e,tube([(-1.6,0,0),(-1.2,0,0)],[.13,.17],h))
def mazorca():_cob(0,(.1,.35,.5),(0,0,18));_cob(0,(.2,-.5,.42),(0,0,-8),False,.9)
def _fish(loc,rot,s=1,ph=0):
    e=grp(loc,rot,s);m=mat([(.3,'#8fa6b3'),(.5,'#c3d0d6'),(.7,'#dfe6e8')],scale=6,rough=.22,metal=.45,coat=.4,bump=.25,bscale=22);bk=mat(['#1f4a68','#2f6b8c','#477f9c'],scale=5,rough=.25,metal=.35,coat=.4,bump=.25,bscale=22);fi=mat(['#5d7f90','#87a3af'],stretch=(1,7,1),rough=.4,bump=.3);ey=mat('#111417',rough=.08,coat=1,bump=0);wh=mat('#e9e3c8',rough=.2,bump=0)
    N,M=60,40;v=[];f=[]
    for i in range(N+1):
        u=i/N;h=.36*(sin(pi*min(1,u*1.02)**.62))**.8*(1-.35*u)+.045*u if 0<u<1 else .01
        for j in range(M):a=2*pi*j/M;v.append((-1.15+2.1*u,.52*h*cos(a),h*sin(a)))
    for i in range(N):
        for j in range(M):f.append((i*M+j,i*M+(j+1)%M,(i+1)*M+(j+1)%M,(i+1)*M+j))
    o=obj(v,f,[m,bk])
    for p in o.data.polygons:
        zz=sum(v[k][2] for k in p.vertices)/4;hh=max(v[(p.vertices[0]//M)*M+j][2] for j in range(M))
        if zz>hh*.35:p.material_index=1
    P(e,o)
    for s2 in(-1,1):
        P(e,extrude([(.88,0),(1.0,.05*s2),(1.45,.4*s2),(1.3,.05*s2)][::s2],.02,fi,.005,rot=(90,0,0),loc=(0,.01,0)));P(e,blob(wh,.075,0,sub=3,sq=(1,.4,1),loc=(-.9,s2*.118,.06)),blob(ey,.045,0,sub=3,sq=(1,.5,1),loc=(-.9,s2*.143,.06)))
    P(e,extrude([(-.15,.28),(.05,.52),(.3,.44),(.3,.26)][::-1],.02,fi,.005,rot=(90,0,0),loc=(0,.01,0)),leaf(fi,L=.36,W=.1,bend=.03,loc=(-.5,-.17,-.06),rot=(70,10,0)))
    P(e,tube([(-.66,-.165,.17),(-.6,-.19,0),(-.66,-.165,-.16)],.01,bk,seg=8))
def sardina():
    _fish((.05,.55,.3),(-28,0,8));_fish((-.05,-.02,.36),(-32,0,-4));_fish((.08,-.62,.28),(-34,0,5),.95)
def cerdo():
    m=mat(['#c4574f','#d6756b','#e59488'],scale=2.2,stretch=(1,2.5,1),rough=.38,coat=.25,sss=.2,sssr=(1,.4,.3),bump=.2);f=mat(['#f0dcc6','#faeede'],rough=.45,sss=.25,bump=.15);b=_bone()
    sh=lambda k:[((.98+.22*cos(a-.4)+.1*cos(3*a))*k*cos(a),(.7+.16*sin(a))*k*sin(a)) for a in [i*pi/40 for i in range(80)]]
    for z,r,l in((.0,-34,(.3,.55,0)),(.3,10,(-.2,-.35,.05))):
        e=grp((l[0],l[1],z),(6 if z else 0,0,r));P(e,extrude(sh(1),.27,f,.09),extrude([(x+.04,y-.05) for x,y in sh(.88)],.295,m,.05,loc=(0,0,-.004)),tube([(-.75,.35,.15),(-.62,.0,.17),(-.8,-.3,.15)],[.09,.075,.09],b))
def corazon_molleja():
    m=mat(['#5d1114','#86201f','#a53630'],scale=2.4,stretch=(1,1,.5),rough=.34,coat=.3,sss=.12,sssr=(1,.2,.15),bump=.22);f=mat(['#ecd2a4','#f5e4c0'],rough=.45,sss=.2,bump=.35);v=mat(['#c4584c','#d97a6a'],rough=.35,coat=.3,bump=.1);bl=mat(['#7d3550','#9a4e6a'],rough=.35,coat=.3,bump=.1);g=mat(['#6d2238','#8d3550','#a94f66'],scale=2.5,rough=.25,coat=.5,sss=.15,bump=.12);h=mat('#3a0c10',bump=0)
    e=grp((-.45,.2,.86),(-10,-24,0));P(e,blob(m,.74,.06,1.5,6,2,fn=lambda q:Vector((q.x*(1.02+.42*q.z)+.12*max(0,-q.z),q.y*(.86+.3*q.z),q.z*1.18))))
    P(e,tube([(-.05,0,.55),(-.05,0,1.0),(.12,0,1.3),(.42,0,1.28),(.56,0,1.05)],[.23,.2,.18,.16,.15],v),tube([(.12,-.18,.55),(.2,-.24,.88),(-.12,-.28,1.12)],[.18,.15,.14],bl),tube([(-.4,.05,.5),(-.48,.05,.95)],[.14,.13],bl),blob(h,.1,0,sub=3,sq=(1,1,.3),loc=(-.485,.05,1.075)))
    P(e,blob(f,.42,.4,2.6,5,4,(1.5,1.35,.4),loc=(-.02,-.1,.55)),tube([(.05,-.72,.42),(.0,-.68,.05),(.08,-.42,-.5)],[.075,.045,.012],f,seg=10),tube([(.0,-.68,.12),(.22,-.6,-.1),(.3,-.45,-.32)],[.035,.025,.01],f,seg=8))
    for i,(x,y,r) in enumerate([(.85,.1,25),(.5,-.7,-20)]):
        e=grp((x,y,.27),(0,0,r));P(e,blob(g,.42,.05,1.5,5,i,(.95,.8,.62),loc=(-.24,0,0)),blob(g,.42,.05,1.5,5,i+3,(.95,.8,.62),loc=(.26,.03,0)),blob(f,.2,.2,2,4,5,(.7,1.5,.8),loc=(0,0,.13)))
def camaron():
    m=mat(['#e0673a','#ee8a5c','#f6ae86'],scale=2.5,rough=.25,coat=.45,sss=.25,sssr=(1,.4,.2),bump=.08);w=mat(['#f5b995','#fbd6bf'],rough=.3,coat=.3,sss=.3,bump=.05);t=mat(['#c23a1e','#d9532f'],rough=.3,coat=.3,bump=.15)
    def sh(loc,rot,s):
        e=grp(loc,rot,s);n=8;pts=[];rad=[];q=[]
        for i in range(n*4+1):
            u=i/(n*4);a=-.75+u*4.3;R0=.62-.05*u;pts.append((R0*cos(a),R0*sin(a),0));b=(.31*(1-.62*u**1.3))*(.6+.4*min(1,u*9));rad.append(b*(1-.13*((i%4)/4)))
        o=tube(pts,rad,m,seg=36);o.data.materials.append(w);P(e,o)
        for p in o.data.polygons:
            row=p.index//36-5
            if (row%32)>=20:p.material_index=1
        c=Vector(pts[-1]);d=math.degrees(-.75+4.3)+90
        for k in(-32,0,32):P(e,leaf(t,L=.5,W=.13,bend=.05,loc=c,rot=(0,-8,d+k)))
        for i in range(5):a=-.2+i*.5;P(e,tube([(.42*cos(a),.42*sin(a),0),(.26*cos(a+.15),.26*sin(a+.15),.02),(.16*cos(a+.4),.16*sin(a+.4),0)],[.03,.022,.01],t,seg=8))
    sh((-.6,.3,.3),(12,0,30),1);sh((.65,-.25,.3),(12,0,-75),.95)
def _slices(sk,fl,L,r,sd=None,h=.13,cen=None):
    for (x,y,z,rx,ry) in L:
        e=slab(circ(r),h,sk,[(.92,fl)]+([(.6,cen)] if cen else []),(x,y,z),(rx,ry,0))
        if sd:
            for i in range(14):a=i*2*pi/14;k=r*(.38 if i%2 else .48);P(e,blob(sd,.035*r/.36,0,sub=2,sq=(1.6,.7,.4),loc=(k*cos(a),k*sin(a),h+.022),rot=(0,0,math.degrees(a))))
def calabacin():
    s=mat([(.34,'#24551f'),(.5,'#3c7a2c'),(.62,'#7fa94e')],scale=5,stretch=(.35,3,3),rough=.28,coat=.35,bump=.06);f=mat(['#e3e7a8','#f0f2cb'],rough=.4,sss=.25,bump=.08);t=mat(['#8a9a4a','#b3bd70'],stretch=(.5,5,5),rough=.7,bump=.4)
    tube([(-1.2,0,0),(-.6,.02,0),(.2,.0,0),(.95,-.04,0)],[.28,.33,.34,.24],s,seg=40,loc=(0,.35,.34),rot=(0,0,12));tube([(.95,.52,.34),(1.18,.58,.36),(1.38,.62,.42)],[.2,.11,.14],t,seg=6)
    _slices(s,f,[(-.7,-.55,.03,6,0),(-.2,-.75,.1,16,8),(.35,-.7,.12,20,-8),(.85,-.5,.05,8,0)],.36)
def pepino():
    s=mat(['#173f1a','#245a24','#37742f'],scale=4,rough=.3,coat=.35,bump=.55,bscale=7);f=mat(['#c4dc8e','#dcebb0'],rough=.25,coat=.4,sss=.25,bump=.05);c=mat(['#e4efc0','#eff6d6'],rough=.2,coat=.5,sss=.3,bump=.08);sd=mat('#fbf7dc',rough=.4,bump=0);le=mat(['#7fae45','#a4cb68'],scale=3,rough=.45,sss=.15,sssr=(.4,1,.2),bump=.2);ce=mat(['#8fb84a','#b3d274'],stretch=(6,1,6),rough=.4,sss=.1,bump=.3)
    tube([(-1.15,0,0),(-.95,.0,0),(0,.05,0),(.8,0,0),(1.05,0,0)],[.16,.3,.33,.3,.17],s,seg=40,loc=(.05,.1,.34),rot=(0,0,-12))
    for i,x in enumerate((-.3,.0,.28)):tube([(-1.2,0,0),(0,.0,.05),(.9,0,.12)],[.13,.11,.09],ce,seg=14,loc=(0,.62+i*.17,.16+.12*(i%2)),rot=(0,0,16+i*4))
    for i in range(6):leaf(le,L=.42,W=.18,bend=.15,loc=(.85,.9+i*.03,.32),rot=(R(-30,30),-20,i*40-80))
    _slices(s,f,[(-.75,-.5,.03,5,0),(-.25,-.68,.12,18,8),(.35,-.72,.1,16,-8)],.37,sd,cen=c)
def batata():
    s=mat(['#7f2f38','#a04650','#b9656a'],scale=3,rough=.6,bump=.3);f=mat(['#e0701a','#ef8b32','#f6a553'],scale=2.5,rough=.4,sss=.2,sssr=(1,.45,.1),bump=.1)
    blob(s,.62,.1,1.2,5,2,fn=lambda q:Vector((q.x*2.0,q.y*(1-.35*abs(q.x)),q.z*(1-.3*abs(q.x)))),loc=(-.05,.45,.55),rot=(0,0,14));o=[(x*1.0,y) for x,y in circ(.5,.44)]
    half(o,.95,s,[(.95,f,0)],(-.45,-.45,.42),(62,0,-28))
    for x,y,z,rx in((.45,-.6,.03,4),(.9,-.4,.14,20)):slab(sc(o,.86),.14,s,[(.93,f)],(x,y,z),(rx,0,20))
def papa():
    s=mat(['#a97a45','#c4965c','#d6ae78'],scale=4,rough=.65,bump=.3,bscale=9);f=mat(['#efd377','#f6e29a'],rough=.42,sss=.25,sssr=(1,.8,.3),bump=.08);d=mat('#7a5228',bump=.2)
    for i,(x,y,z,r,q) in enumerate([(-.55,.4,.52,.62,(1.2,.95,.85)),(.6,.5,.48,.56,(1.15,.95,.86))]):
        blob(s,r,.08,1.2,5,i,q,loc=(x,y,z),rot=(0,0,20-i*50))
        for k in range(7):
            a=R(-1.4,1.2);b=R(-.1,.9);n=Vector((sin(a)*cos(b)*q[0],-cos(a)*cos(b)*q[1],sin(b)*q[2]))*r;blob(d,.035,.2,sub=2,sq=(1.6,.8,.8),loc=Vector((x,y,z))+n*.99)
    half(circ(.62,.48),.42,s,[(.955,f,0)],(.0,-.55,.4),(50,0,-6))
def habichuela():
    m=mat(['#3d7d27','#5b9c37','#7bb552'],scale=2.5,rough=.35,coat=.2,sss=.1,sssr=(.3,1,.2),bump=.08);t=GR('#5a7d2c','#8aa653')
    for i in range(13):
        k=i%7;y=-.75+k*.25+(.12 if i>6 else 0);z=.1 if i<7 else .28;b=R(-.18,.18);n=13
        e=grp((R(-.1,.1),y,z),(0,0,R(-9,9)));P(e,tube([(-1.2+2.4*j/(n-1),b*(1-(j/(n-1)*2-1)**2)*1.5,0) for j in range(n)],[.02]+[.095+.014*(j%2) for j in range(n-2)]+[.015],m,seg=16),tube([(-1.38,.02,.03),(-1.18,0,0)],[.035,.05],t,seg=8))
def arveja():
    m=mat(['#4d8f2b','#6caf3e','#8cc85c'],scale=2,rough=.35,coat=.2,sss=.12,sssr=(.4,1,.2),bump=.06);pe=mat(['#69a830','#86c247','#a3d566'],scale=1.5,rough=.3,coat=.25,sss=.2,sssr=(.4,1,.2),bump=.03)
    def pod(loc,rot,op,s=1):
        e=grp(loc,rot,s);N,M=50,14
        for sg in(-1,1):
            v=[];f=[]
            for i in range(N+1):
                u=i/N*2-1;w=.34*(1-abs(u)**3)**.7+.004
                for j in range(M+1):
                    a=pi*.5*j/M*(1.0);a=-pi/2+a*(1.65 if op else 1.95);v.append((u*1.25,sg*w*cos(a)*(1.1 if op else .7),w*sin(a)+.16*u*u))
            for i in range(N):
                for j in range(M):f.append((i*(M+1)+j,(i+1)*(M+1)+j,(i+1)*(M+1)+j+1,i*(M+1)+j+1))
            o=obj(v,f,m);o.modifiers.new('s','SOLIDIFY').thickness=.03;P(e,o)
        P(e,tube([(1.2,0,.16),(1.42,0,.24),(1.55,0,.36)],[.04,.035,.05],m,seg=10))
        if op:
            for i in range(7):u=(i-3)/3.6;P(e,blob(pe,.205*(1-.32*u*u),.01,sub=4,loc=(u*1.12,0,-.04+.16*u*u)))
    pod((0,.45,.36),(18,0,14),False);pod((0,-.2,.4),(34,0,-8),True)
    for x,y in((-.7,-.95),(-.3,-1.05),(.65,-.92),(.35,-1.1)):blob(pe,.17,.01,sub=4,loc=(x,y,.17))
def brocoli():
    s=mat(['#8fb85a','#abcd78'],scale=3,rough=.45,sss=.15,sssr=(.4,1,.2),bump=.1);f=mat(['#2a5f22','#3f7e2e','#5c9a40'],scale=7,rough=.6,bump=.8,bscale=16)
    tube([(0,0,0),(0,0,.4),(0,0,.8)],[.27,.25,.33],s,seg=20,loc=(-.1,.1,0));C=[(0,0,1.45,.56)]+[(.58*cos(a),.5*sin(a),1.12+.08*sin(a*2),.44) for a in [i*2*pi/7 for i in range(7)]]
    b=blob(f,1,.35,4,3,2)
    for x,y,z,r in C:
        tube([(-.1,.1,.55),(-.1+x*.6,.1+y*.6,z-.25)],[.16,.13],s,seg=12)
        blob(f,r*.86,.08,3,4,int(z*50),loc=(x-.1,y+.1,z))
        for i in range(85):
            u=1-1.55*(i+.5)/85;a=i*2.4;q=math.sqrt(1-u*u);inst(b,loc=(x-.1+r*q*cos(a),y+.1+r*q*sin(a),z+r*u*.9),rot=(R(0,360),R(0,360),0),sc=R(.075,.115))
    e=[(.95,-.55,.42,.3)]
    tube([(.75,-.75,.12),(.95,-.55,.32)],[.12,.12],s,seg=12);blob(f,.3,.1,3,4,9,loc=(1.0,-.5,.45))
    for i in range(60):u=1-1.7*(i+.5)/60;a=i*2.4;q=math.sqrt(1-u*u);inst(b,loc=(1+.33*q*cos(a),-.5+.33*q*sin(a),.45+.31*u),sc=R(.06,.09))
    bpy.data.objects.remove(b)
def espinaca_acelga():
    g=mat(['#1f5420','#33752c','#4f9340'],scale=3,rough=.35,coat=.2,sss=.1,sssr=(.3,1,.2),bump=.35,bscale=6);v=mat(['#9fc56a','#bcd98c'],rough=.45,bump=.1);rd=mat(['#b51d45','#d13a5c'],rough=.35,coat=.2,bump=.1)
    def lf(loc,rot,L,W,vm):
        e=grp(loc,rot);o=leaf(g,L=L,W=W,bend=.28,fold=.1);P(e,o)
        for x in o.data.vertices:x.co.z+=.05*noise.noise(x.co*5+Vector(loc)*3)
        P(e,tube([(-.75,0,-.05),(-.3,0,-.03),(0,0,.0)]+[(L*t,0,.28*sin(t*pi*.8)+.012) for t in(.3,.6,.9)],[.075,.065,.05,.035,.022,.008],vm,seg=10))
    A=[(-66,1.35,.42,v),(-38,1.5,.5,rd),(-12,1.55,.5,v),(14,1.55,.52,rd),(40,1.45,.48,v),(66,1.3,.42,rd),(-25,1.2,.44,v),(3,1.25,.46,v),(28,1.2,.44,rd)]
    for i,(a,L,W,m) in enumerate(A):lf((sin(math.radians(a))*.12,-.08*(i>5)-.02*i,.75+.02*i),(0,-62 if i<6 else -48,90-a),L,W,m)
    b=mat(['#c99a4a','#dcb36a'],rough=.7,bump=.3);lathe([(.2,.42),(.25,.44),(.25,.56),(.2,.58)],b,loc=(0,-.05,0))
def repollo():
    g=mat(['#7fae52','#9dc56c','#bcd98f'],scale=2.2,rough=.45,sss=.18,sssr=(.4,1,.2),bump=.15);d=mat(['#4f8a3c','#6da552','#8dbd6c'],scale=2.5,rough=.45,sss=.1,sssr=(.4,1,.2),bump=.2);v=mat(['#d8e8b4','#e8f2cc'],rough=.45,bump=.05)
    blob(g,.86,.03,1.4,6,1,(1,1,.92),loc=(0,0,.86))
    def cup(m,az,op,r,z,sp):
        N,M=30,30;V=[];f=[]
        for i in range(N+1):
            for j in range(M+1):
                t=i/N;u=j/M*2-1;b=-pi/2+t*(pi*.5+op);w=u*sp*(.25+.75*sin(pi*min(1,t*.62+.05)));rr=r*(1+.10*t*t+.05*noise.noise(Vector((u*4,t*5,az)))*t*2);fl=.16*max(0,t-.72)/.28
                V.append(((rr+fl)*cos(b)*cos(w),(rr+fl)*cos(b)*sin(w),r*sin(b)+z+.03*sin(u*16)*t**4))
        for i in range(N):
            for j in range(M):f.append((i*(M+1)+j,(i+1)*(M+1)+j,(i+1)*(M+1)+j+1,i*(M+1)+j+1))
        e=grp((0,0,0),(0,0,az));o=obj(V,f,m);o.modifiers.new('s','SOLIDIFY').thickness=.02;P(e,o)
        for k,rad in((0,.035),(-.4,.018),(.4,.018)):P(e,tube([((r*1.04+.09*t*t)*cos(-pi/2+t*(pi*.5+op))*cos(k*t),(r*1.04+.09*t*t)*cos(-pi/2+t*(pi*.5+op))*sin(k*t),r*sin(-pi/2+t*(pi*.5+op))+z) for t in(.2,.4,.6,.8,.95)],[rad*1.3,rad*1.2,rad,rad*.7,rad*.3],v,seg=8))
    for a,o in((-60,.85),(75,.75),(190,.8)):cup(g,a,o,.88,.88,1.05)
    for a,o in((-125,.3),(-20,.2),(100,.35),(180,.3)):cup(d,a,o,.96,.93,1.0)
def remolacha():
    m=mat(['#4d0f2a','#6e1a3c','#8a2c4e'],scale=2.5,rough=.5,coat=.1,bump=.25);f=mat([(.3,'#7a0f35'),(.5,'#a01c4a'),(.7,'#8a1540')],scale=2,rough=.2,coat=.5,sss=.15,bump=.04);l=mat(['#c0567c','#d2769a'],rough=.25,coat=.4,bump=0);s=mat(['#b01f4c','#cf3b66'],rough=.35,coat=.2,bump=.1)
    lathe([(0,-1.05),(.03,-.95),(.08,-.75),(.35,-.6),(.72,-.25),(.78,.08),(.6,.42),(.25,.58),(0,.6)],m,loc=(-.35,.25,.72),rot=(26,-24,0));T=Vector((-.62,-.02,1.2)) if 0 else Vector((-.59,.01,1.2))
    for i in range(6):
        a=-50+i*20;d=Vector((sin(math.radians(a))*.75-.12,-.05+.03*i,.8));tube([T,T+d*.4,T+d*.8],[.055,.045,.03],s,seg=10);e=leaf(LEAF(),L=.75,W=.25,bend=.15,loc=T+d*.62,rot=(20,-52,90-a if a else 90))
    e=half(circ(.56),.5,m,[(.96,f,0)],(.62,-.5,.45),(50,8,0))
    for r in(.2,.33,.45):P(e,lathe([(r-.012,.007),(r,.012),(r+.012,.007)],l))
def champinon():
    c=mat(['#a9784c','#c4966a','#d8b088'],scale=2.5,rough=.55,sss=.15,bump=.12);s=mat(['#e6d3b4','#f3e6cd'],rough=.55,sss=.2,bump=.12);g=mat(['#6d452c','#8a5c3d'],scale=9,rough=.7,bump=.3)
    def mu(loc,rot,k):
        e=grp(loc,rot,k);P(e,lathe([(0,0),(.26,0),(.3,.08),(.25,.3),(.26,.62),(0,.62)],s),lathe([(0,.6),(.3,.56),(.6,.56),(.72,.7),(.66,.95),(.4,1.16),(0,1.22)],c),lathe([(.26,.57),(.45,.55),(.6,.565)],g))
    mu((-.6,.35,0),(0,-6,0),1.08);mu((.75,.45,0),(0,8,0),.9)
    O=[(-.16,-.55),(.16,-.55),(.15,-.05),(.3,-.1),(.55,-.05),(.62,.15),(.47,.44),(.2,.58),(-.2,.58),(-.47,.44),(-.62,.15),(-.55,-.05),(-.3,-.1),(-.15,-.05)]
    for x,y,z,rx,rz in((.05,-.75,.1,24,14),(.95,-.6,.05,12,-22)):e=grp((x,y,z+.14),(rx,0,rz),.95);P(e,extrude(O,.12,[s,c],.03),extrude([(.17,-.03),(.33,-.07),(.5,-.03),(.4,.1),(.16,.1)],.13,g,.01),extrude([(-.17,-.03),(-.16,.1),(-.4,.1),(-.5,-.03),(-.33,-.07)],.13,g,.01))
def maiz():
    bowlc('#27607f','#2f7196');heap([mat(c,rough=.25,coat=.4,sss=.2,sssr=(1,.7,.1),bump=.04) for c in(['#eeb21c','#f8cb3c'],['#f3c02e','#fbd75c'])],lambda m:blob(m,1,0,sub=3,fn=lambda q:Vector((math.copysign(abs(q.x)**.7,q.x)*.1,math.copysign(abs(q.y)**.7,q.y)*.085*(1-.3*q.x),q.z*.06))),620)
def avena():
    bowlc('#a5442c','#bd573a');heap([mat(c,scale=5,rough=.7,sss=.1,bump=.3) for c in(['#d2ae76','#e2c48f'],['#dcbc88','#ecd4a6'],['#c79f64','#d8b67e'])],lambda m:blob(m,1,.12,sub=3,sq=(.115,.08,.022)),900)
def quinua():
    bowlc('#3f7a4c','#50905e');heap([mat(c,rough=.55,sss=.2,bump=.1) for c in(['#dcc084','#ecd8a4'],['#e6cf98','#f2e2b8'],['#a8482e','#bd6242'])],lambda m:blob(m,1,.05,sub=2,sq=(.042,.042,.03)),3200)
def arandano():
    m=mat(['#1f2a5c','#34437f','#5a6aa6'],scale=2,rough=.5,bump=.05,sss=.05);d=mat('#141a3a',rough=.7,bump=0);C=[]
    def be(loc,rot,r):
        e=grp(loc,rot,r);P(e,lathe([(0,-.9),(.5,-.8),(.95,-.3),(1,.05),(.85,.55),(.5,.83),(.36,.88),(.3,.8),(0,.74)],m,seg=48),lathe([(0,.76),(.28,.8)],d,seg=24))
        for i in range(5):P(e,leaf(m,L=.3,W=.16,bend=.05,loc=(.3*cos(i*1.257),.3*sin(i*1.257),.84),rot=(0,-35,i*72)))
    L=[(-.75,.4),(-.05,.55),(.65,.45),(-1.0,-.2),(-.35,-.15),(.35,-.1),(1.0,-.15),(-.65,-.75),(.05,-.75),(.72,-.72)]
    for x,y in L:be((x,y,.34),(R(10,60),R(-30,30),0),R(.33,.37))
    for x,y in((-.4,.22),(.3,.25),(0,-.38)):be((x,y,.86),(R(25,60),R(-30,30),0),.34)
    leaf(LEAF(),L=.75,W=.25,bend=.2,loc=(.35,.3,1.1),rot=(20,-15,25));leaf(LEAF(),L=.65,W=.22,bend=.2,loc=(.3,.35,1.1),rot=(20,-15,140))
def fresa():
    m=mat(['#b80f16','#d92128','#e63f3c'],scale=1.8,rough=.2,coat=.5,sss=.2,sssr=(1,.15,.1),bump=.05);sd=mat(['#e8bf4a','#f3d678'],rough=.4,bump=0);g=GR('#3c7a22','#69a63c')
    rad=lambda z:(1-((z+.05)/1.02)**2 if z>0 else 1)
    def st(loc,rot,s):
        e=grp(loc,rot,s);pr=[(0,-1),(.12,-.96),(.36,-.66),(.6,-.2),(.72,.2),(.62,.5),(.3,.64),(0,.6)];P(e,lathe(pr,m))
        for i in range(90):
            z=-.88+1.36*(i+.5)/90;a=i*2.4
            for (r0,z0),(r1,z1) in zip(pr,pr[1:]):
                if z0<=z<=z1:r=r0+(r1-r0)*(z-z0)/(z1-z0);break
            P(e,blob(sd,.03,0,sub=2,sq=(.7,.5,1.4),loc=((r+.035)*cos(a),(r+.035)*sin(a),z),rot=(0,0,math.degrees(a)+90)))
        for i in range(8):P(e,leaf(g,L=.72,W=.15,bend=.16,loc=(0,0,.66),rot=(0,14+7*(i%2),i*45)))
        P(e,tube([(0,0,.6),(.02,0,.8),(.1,0,.98)],[.04,.035,.05],g,seg=10))
    st((-.55,.3,.95),(-6,20,0),1);st((.6,-.35,.86),(-10,-24,0),.9)
def banano():
    m=mat([(.3,'#d99a12'),(.42,'#f0bd1f'),(.62,'#f8d23c'),(.8,'#f9dc5e')],scale=1.4,rough=.42,coat=.15,sss=.12,sssr=(1,.8,.1),bump=.04);t=mat(['#4a3517','#6b4d22'],rough=.8,bump=.3);k=mat(['#a99a34','#c4ac3c'],rough=.6,bump=.2)
    A=[-1.2+i*2.35/10 for i in range(11)];C=[Vector((1.25*sin(a),0,-1.25*cos(a))) for a in A];O=C[0].copy();C=[c-O for c in C];W=[.09,.15,.22,.265,.28,.285,.28,.26,.21,.14,.075]
    for i,(rz,rx) in enumerate([(24,-6),(2,10),(-20,26)]):
        e=grp((-1.1,.1,1.12),(rx,0,rz));o=tube(C,W,m,seg=5);q=o.modifiers.new('b','SUBSURF');q.levels=q.render_levels=2;P(e,o,tube([C[0]+Vector((.03,0,-.05)),Vector((-.13,0,.16)),Vector((-.2,0,.34))],[.1,.08,.09],k,seg=12),blob(t,.085,.15,sub=3,loc=C[-1]+Vector((.03,0,.06))))
    blob(t,.17,.15,2,4,3,(1,1,.7),loc=(-1.3,.08,1.5))
def sandia():
    r=mat(['#c81e2a','#e03540','#ea5558'],scale=5,rough=.28,coat=.35,sss=.25,sssr=(1,.2,.15),bump=.2,bscale=14);w=mat(['#e9efc4','#f4f7dc'],rough=.4,sss=.2,bump=.03);g=mat([(.4,'#1f5a26'),(.5,'#2f7a34'),(.58,'#7eb257')],wave=(1.3,5,2,'X'),rough=.3,coat=.35,bump=.03)
    def wed(loc,rot,s,L=1.2):
        e=grp(loc,rot,s);a0=pi*.0;T=lambda R0,z0,z1,m,n=40:P(e,extrude([(0,0)]+[(R0*cos(t),R0*sin(t)) for t in [pi*(1+i/n) for i in range(n+1)]] if 0 else [(R0*cos(t),R0*sin(t)) for t in [pi+pi*i/n for i in range(n+1)]],z1-z0,m,.02,loc=(0,0,z0)))
        T(1.25,0,.4,g);T(1.17,-.012,.412,w);T(1.06,-.022,.422,r)
    wed((-.1,.55,1.18),(84,0,-10),1);wed((.25,-.35,.95),(78,8,16),.78)
def melon():
    s=mat([(.4,'#b99f62'),(.5,'#d8c792'),(.6,'#8fa05a')],scale=7,detail=3,rough=.6,bump=.6,bscale=9);o=mat(['#ea8a3c','#f3a45c','#f8bd80'],scale=2,rough=.3,coat=.3,sss=.3,sssr=(1,.5,.2),bump=.08);gr=mat(['#a9bf6a','#c3d48a'],rough=.4,bump=0);d=mat(['#d9702a','#e98a42'],rough=.35,coat=.3,sss=.2,bump=.4,bscale=8);sd=mat(['#efd9a0','#f8eac4'],rough=.4,bump=0)
    blob(s,.88,.01,2,5,1,loc=(-.4,.5,.88));e=half(circ(.8),.78,s,[(.96,gr,0),(.91,o,0),(.42,d,0)],(.45,-.35,.74),(58,6,8))
    for i in range(34):a=i*2.4;r=.29*math.sqrt((i+.5)/34);P(e,blob(sd,.05,0,sub=3,sq=(1.5,.75,.5),loc=(r*cos(a),r*sin(a),.04),rot=(R(-20,20),R(-20,20),i*70)))
def pera():
    m=mat([(.3,'#9db52f'),(.5,'#bccb47'),(.65,'#d2d565'),(.8,'#d7a548')],scale=1.8,rough=.38,coat=.2,sss=.12,sssr=(.8,1,.2),bump=.06,bscale=40);f=mat(['#f3eac0','#faf4d8'],rough=.35,coat=.2,sss=.3,bump=.05);c=mat(['#dcca90','#e8d9a8'],rough=.5,bump=.1)
    lathe([(0,-.8),(.2,-.84),(.6,-.68),(.82,-.25),(.74,.18),(.48,.58),(.36,.92),(.22,1.1),(.06,1.08),(0,1.04)],m,loc=(-.4,.3,.84),rot=(0,-6,0));stem((-.5,.3,1.86),(-.52,.3,2.08),(-.42,.3,2.28));leaf(LEAF(),L=.62,W=.19,bend=.2,loc=(-.5,.28,1.98),rot=(20,-20,8))
    O=[(.62*cos(a)*(1-.36*sin(a)-.1*sin(a)**2),.86*sin(a)) for a in [2*pi*i/80 for i in range(80)]];e=half(O,.52,m,[(.955,f,0)],(.62,-.4,.62),(58,10,-12));P(e,extrude(egg(.17,.22,.2),.012,c,.004,loc=(0,-.22,.005)),tube([(0,0,.0),(0,.3,.0),(0,.75,.0)],.015,c,seg=6))
def pina():
    m=mat(['#b8761a','#d8982a','#e9b548'],scale=4,rough=.5,sss=.08,bump=.3);t=mat(['#7a5a20','#94762f'],rough=.7,bump=.3);g=mat(['#2f6a35','#4a8a48','#76a866'],scale=3,rough=.45,bump=.12)
    H=1.5;rr=lambda z:.66*(1-abs((z-.72)/.95)**3.2)**.5;lathe([(0,0)]+[(rr(z)*.95,z) for z in(.03,.2,.45,.72,1.0,1.25,1.44)]+[(0,1.48)],t)
    b=blob(m,1,0,sub=3,fn=lambda q:Vector((q.x*(1-.25*abs(q.z)),q.y,q.z*(1-.25*abs(q.x)))));sp=blob(t,1,0,sub=2,fn=lambda q:Vector((q.x*.5,q.y*1.3,q.z*.5)))
    for i in range(11):
        z=.09+i*.13;r=rr(z)
        for j in range(13):
            a=2*pi*(j+.5*(i%2))/13;s=r/.66;inst(b,loc=(r*.97*cos(a),r*.97*sin(a),z),rot=(0,0,math.degrees(a)-90),sc=(.165*s,.085,.1));inst(sp,loc=((r+.075)*cos(a),(r+.075)*sin(a),z),rot=(0,0,math.degrees(a)-90),sc=.028)
    bpy.data.objects.remove(b);bpy.data.objects.remove(sp)
    for i in range(34):a=i*137.5;k=i/34;leaf(g,L=.62+.45*k,W=.1,bend=-.12+.25*(1-k),fold=.3,loc=(.16*(1-k)*cos(math.radians(a)),.16*(1-k)*sin(math.radians(a)),1.42+.1*k),rot=(0,-25-60*k,a))
def mango():
    m=mat([(.3,'#5f8f2c'),(.42,'#d9a324'),(.54,'#ee9426'),(.7,'#d8412a')],scale=.95,detail=3,rough=.28,coat=.35,sss=.12,bump=.03);f=mat(['#f0a01c','#f8b838','#fbca5c'],scale=2,rough=.28,coat=.35,sss=.3,sssr=(1,.6,.1),bump=.06)
    fn=lambda q:Vector((q.x*1.25,q.y*.86+.12*q.x*q.x,q.z*.95));blob(m,.76,.02,1.2,6,4,fn=fn,loc=(-.3,.45,.72),rot=(10,-18,14));stem((-1.18,.2,1.0),(-1.25,.17,1.06),(-1.32,.15,1.14),.04)
    O=circ(.72,.5);e=half(O,.34,m,[(.95,f,0)],(.35,-.5,.36),(38,0,-10))
    for i in range(-3,4):
        for j in range(-2,3):
            x,y=i*.19,j*.18
            if (x/.64)**2+(y/.43)**2<.92:P(e,box(.165,.155,.2,f,.03,loc=(x,y,.05+.05*(1-(x/.7)**2)),rot=(-j*7,i*7,0)))
def papaya():
    m=mat([(.3,'#5e9438'),(.48,'#c7b43c'),(.66,'#eda83a')],scale=1.1,detail=4,rough=.35,coat=.25,bump=.04);f=mat(['#e8622a','#f07e42','#f59a62'],scale=2,rough=.3,coat=.3,sss=.3,sssr=(1,.4,.15),bump=.05);d=mat(['#d2501e','#e0682f'],rough=.4,bump=.3);sd=mat(['#16181a','#2c3033'],rough=.2,coat=.6,bump=.1)
    O=egg(.62,1.12,.24);blob(m,.7,.02,1.2,6,2,fn=lambda q:Vector((q.x*1.6,q.y*(1-.3*q.x),q.z*(1-.3*q.x))),loc=(-.05,.62,.72),rot=(0,0,10))
    e=half(O,.58,m,[(.95,f,0),(.48,d,0)],(.05,-.4,.6),(48,0,-78))
    for i in range(60):a=i*2.4;t=math.sqrt((i+.5)/60);P(e,blob(sd,.058,.03,sub=3,sq=(1,1.2,1),loc=(.26*t*cos(a)*(1-.24*sin(a)),.48*t*sin(a),.04+.03*R(0,1))))
def durazno():
    m=mat([(.3,'#f3b04a'),(.45,'#ee8a45'),(.6,'#dd5140'),(.75,'#c23338')],scale=1.2,detail=4,rough=.62,sss=.12,bump=.03,sheen=.4);f=mat(['#f2a22e','#f8ba52'],scale=2,rough=.3,coat=.3,sss=.3,sssr=(1,.5,.1),bump=.05);r=mat(['#c23a2a','#dd6a3c'],scale=6,rough=.4,bump=.35)
    cr=lambda q,th,t:Vector((q.x*(1-.13*math.exp(-((th-4.6)/.16)**2)),q.y*(1-.13*math.exp(-((th-4.6)/.16)**2)),q.z))
    lathe([(0,-.68),(.3,-.74),(.72,-.45),(.88,.0),(.74,.46),(.35,.68),(.1,.56),(0,.5)],m,mod=cr,loc=(-.38,.35,.76),rot=(4,-6,0));stem((-.42,.35,1.3),(-.42,.35,1.42),(-.36,.34,1.52),.04);leaf(LEAF(),L=.85,W=.2,bend=.2,loc=(-.4,.33,1.42),rot=(20,-14,12))
    half(circ(.66),.6,m,[(.965,f,0),(.4,r,.004)],(.6,-.42,.58),(54,8,0))
def naranja():
    s=mat(['#e06e08','#f08a1c','#f59e38'],scale=2,rough=.38,coat=.3,sss=.12,sssr=(1,.5,.1),bump=.3,bscale=28);w=mat(['#fbe6b8','#fff3d6'],rough=.5,sss=.2,bump=.02);p=mat(['#ee8414','#f7a02c','#fbb650'],scale=5,rough=.18,coat=.6,sss=.35,sssr=(1,.5,.1),bump=.15)
    blob(s,.86,.012,2,6,1,(1,1,.96),loc=(-.4,.42,.84));lathe([(0,.02),(.06,.03),(.08,0)],GR(),loc=(-.4,.42,1.655));leaf(LEAF(),L=.8,W=.24,bend=.2,loc=(-.4,.42,1.66),rot=(15,-14,10))
    e=half(circ(.72),.7,s,[(.955,w,0)],(.6,-.4,.64),(56,8,0));segs(e,10,.63,p,.0)
def frambuesa():
    m=mat(['#a80f3a','#c92450','#dc4a6c'],scale=2,rough=.22,coat=.4,sss=.3,sssr=(1,.15,.25),bump=.03);g=GR('#4a8228','#7db04c')
    def fr(loc,rot,s):
        e=grp(loc,rot,s);b=blob(m,1,.02,sub=3);P(e,blob(m,.5,0,sub=4,sq=(1,1,1.1)))
        for i in range(9):
            z=-.72+i*.15;r=.6*(1-max(0,(.35-z)/1.12)**2.1)**.5 if z<.35 else .56;n=max(4,round(2*pi*r/.21)) if r>.12 else 1
            for j in range(n):a=2*pi*(j+.5*(i%2))/n;c=inst(b,loc=(r*cos(a)*(n>1),r*sin(a)*(n>1),z),sc=.135);c.parent=e
        bpy.data.objects.remove(b)
        for i in range(6):P(e,leaf(g,L=.48,W=.09,bend=.03,loc=(0,0,.55),rot=(0,0+8*(i%2),i*60)))
        P(e,tube([(0,0,.5),(0,0,.72),(.06,0,.84)],[.05,.035,.045],g,seg=10))
    fr((-.68,.35,.78),(22,14,0),1);fr((.68,.3,.74),(22,-16,0),.95);fr((.0,-.6,.6),(68,0,24),.9)
def coco():
    s=mat(['#4f2f18','#734a28','#93683c'],scale=5,stretch=(1,1,.3),rough=.85,bump=1,bscale=14);sh=mat(['#6d4526','#875a34'],rough=.6,bump=.2);w=mat(['#f4f0e4','#fffdf6'],rough=.35,coat=.2,sss=.3,sssr=(1,.95,.85),bump=.05);d=mat('#2a170b',bump=.1)
    blob(s,.88,.04,2,6,1,loc=(-.42,.45,.86))
    for a in(-.3,.3,0):blob(d,.085,0,sub=3,sq=(1,.5,1),loc=(-.42+sin(a)*.6-.12,.45-.8,1.1+(.17 if a==0 else 0)))
    e=grp((.5,-.35,.68),(52,8,0));P(e,lathe([(0,-.74),(.4,-.64),(.68,-.3),(.76,0),(.72,.01)],s),lathe([(.755,-.01),(.75,.012),(.7,.012)],sh),lathe([(.71,.01),(.7,.018),(.58,.015),(.52,-.14),(.36,-.38),(0,-.48)],w))
    for x,y,z,r in((-.55,-.85,.12,20),(-.2,-1.1,.1,-40)):P(grp((x,y,z),(20,0,r)),extrude([(-.3,-.12),(.28,-.16),(.2,.17),(-.18,.16)],.12,[w,sh],.025))
def _olive(m,d,loc,rot,s=.24):e=grp(loc,rot,s);P(e,blob(m,1,0,sub=4,sq=(1.3,1,1)),blob(d,.2,0,sub=3,sq=(.4,1,1),loc=(-1.28,0,0)))
def aceite_oliva():
    o=mat(['#b8960f','#cfae22'],rough=.05,coat=.9,trans=.5,bump=0,ior=1.35);ck=mat(['#a9713a','#c48d54'],scale=9,rough=.8,bump=.5);lb=mat(['#3f6b2a','#558438'],rough=.5,bump=0);l2=mat('#f1e6c0',rough=.5,bump=0);g=mat(['#5f7a1f','#819a34'],rough=.25,coat=.4,bump=.03);d=mat('#3a4a12',bump=0);dk=mat(['#2f1a2c','#4a2c44'],rough=.2,coat=.5,bump=.03)
    X=(-.4,.25,0);lathe([(0,0),(.46,0),(.5,.05),(.5,.7),(.5,1.15),(.38,1.42),(.17,1.62),(.15,1.95),(.19,1.97),(.19,2.05),(0,2.05)],o,loc=X);lathe([(0,2.04),(.13,2.04),(.15,2.28),(0,2.3)],ck,loc=X);lathe([(.506,.35),(.51,.36),(.51,.98),(.506,.99)],l2,loc=X);lathe([(.513,.5),(.516,.51),(.516,.83),(.513,.84)],lb,loc=X)
    _olive(g,d,(.45,-.3,.24),(0,0,30));_olive(g,d,(.95,-.05,.24),(0,0,150));_olive(dk,d,(.75,-.7,.24),(0,0,-20));_olive(g,d,(.2,-.85,.22),(0,0,100),.22)
    leaf(LEAF(),L=.75,W=.11,bend=.15,loc=(.5,-.1,.42),rot=(10,-25,60));leaf(LEAF(),L=.7,W=.11,bend=.15,loc=(.55,-.1,.42),rot=(10,-20,10))
def aceite_salmon():
    a=mat(['#8a3f0c','#a85514'],rough=.08,coat=.8,trans=.25,bump=0);bl=mat('#20303a',rough=.45,bump=.05);lb=mat(['#e9743a','#f08a52'],rough=.45,bump=0);w=mat('#fdf3e6',rough=.5,bump=0);cp=mat(['#f0a51c','#f9c040'],rough=.05,coat=.9,trans=.45,sss=.1,bump=0,ior=1.35)
    X=(-.4,.25,0);lathe([(0,0),(.52,0),(.56,.05),(.56,.6),(.56,1.05),(.45,1.25),(.22,1.35),(.22,1.45),(0,1.45)],a,loc=X);lathe([(.24,1.42),(.27,1.44),(.27,1.7),(.2,1.72),(.17,1.8),(.19,2.05),(.12,2.2),(0,2.22)],bl,loc=X);lathe([(.566,.2),(.57,.21),(.57,.95),(.566,.96)],lb,loc=X)
    e=grp((-.52,-.33,.58),(-0,0,-12),.33);P(e,extrude([(-.85,0),(-.5,.28),(.1,.33),(.6,.1),(1,.36),(.9,0),(1,-.36),(.6,-.1),(.1,-.33),(-.5,-.28)],.05,w,.03,rot=(90,0,0),loc=(0,0,0)))
    for i,(x,y,z,r) in enumerate([(.4,-.45,.16,20),(.9,-.2,.16,-35),(.8,-.75,.16,60),(.25,-.95,.16,-10),(.65,-.45,.42,-15)]):blob(cp,.17,0,sub=4,sq=(1.75,1,1),loc=(x,y,z),rot=(0,0,r))
def aceite_coco():
    w=mat(['#f3eedd','#fffdf4'],rough=.3,coat=.3,sss=.35,sssr=(1,.95,.85),bump=.15,bscale=4);lid=mat(['#3f8a5a','#52a06e'],rough=.35,coat=.3,bump=0);lb=mat(['#2f7a4c','#3f8f5c'],rough=.5,bump=0);s=mat(['#4f2f18','#734a28','#93683c'],scale=6,rough=.85,bump=1,bscale=14);k=mat(['#a9713a','#c48d54'],stretch=(1,5,5),rough=.6,bump=.2)
    X=(-.4,.3,0);lathe([(0,0),(.68,0),(.72,.05),(.72,.6),(.72,1.1),(.62,1.24),(.62,1.42),(.58,1.42),(.57,1.3),(0,1.34)],mat('#f4ecd4',rough=.12,coat=.8,sss=.2,bump=0),loc=X);blob(w,.55,.12,2,5,3,(1,1,.3),loc=(-.4,.3,1.36));lathe([(.726,.2),(.73,.21),(.73,.92),(.726,.93)],lb,loc=X)
    e=grp((-.5,-.44,.56),(0,0,-8),.27);P(e,lathe([(0,-1),(.6,-.85),(1,-.2),(1,0),(.9,0)],s,rot=(80,0,0)),extrude(circ(.86),.05,w,.02,rot=(80,0,0),loc=(0,-.02,0)))
    lathe([(0,0),(.68,0),(.72,.03),(.72,.24),(.68,.27),(0,.27)],lid,loc=(.75,.3,.68),rot=(76,0,32))
    h=grp((.6,-.65,.42),(52,8,0),.62);P(h,lathe([(0,-.74),(.4,-.64),(.68,-.3),(.76,0),(.72,.01)],s),lathe([(.73,.0),(.7,.018),(.58,.015),(.52,-.14),(.36,-.38),(0,-.48)],w))
def yogur_natural():
    bowlc('#b8547a','#cb6d90');w=mat(['#f6f1e6','#fffdf8'],scale=1.5,rough=.2,coat=.4,sss=.4,sssr=(1,.95,.88),bump=.04);me=mat(['#b9c0c4','#ccd2d5'],metal=1,rough=.22,bump=.02)
    def f(q,th,t):r=math.hypot(q.x,q.y);return Vector((q.x,q.y,q.z+.055*sin(r*15-th)*(1-r)*min(1,r*4)))
    lathe([(0,1.12),(.14,1.06),(.4,.94),(.7,.85),(.9,.8),(1.0,.74)],w,seg=140,mod=f)
    e=grp((.42,.1,.92),(0,-38,28));P(e,tube([(0,0,0),(.6,0,.02),(1.35,0,.12)],[.045,.04,.065],me,seg=14))
    bl=mat(['#26305e','#4a5a96'],scale=3,rough=.5,bump=.05)
    for x,y in((-.45,-.35),(-.62,-.1),(-.3,-.55)):blob(bl,.13,.02,sub=4,loc=(x,y,.98))
    leaf(LEAF(),L=.35,W=.12,bend=.1,loc=(-.4,-.25,1.05),rot=(20,-20,60))
def chia_linaza():
    w=mat(['#9a5f2c','#b97a42','#cc9259'],stretch=(1,6,6),scale=2,rough=.5,coat=.1,bump=.2);cs=[mat(c,rough=.3,coat=.3,bump=.1) for c in(['#23262b','#4a4d55'],['#3b3530','#6d645a'])];ls=[mat(c,rough=.22,coat=.4,bump=.03) for c in(['#8a4a1c','#a9642e'],['#b87a3a','#cf9450'])]
    def spoon(loc,rot,M,sq):
        e=grp(loc,rot);P(e,lathe([(0,.0),(.35,.04),(.62,.2),(.7,.36),(.65,.37),(.56,.24),(0,.12)],w,mod=lambda q,th,t:Vector((q.x*1.15,q.y*.92,q.z))),tube([(.72,0,.3),(1.2,0,.34),(1.95,0,.4)],[.11,.085,.12],w,seg=16))
        gs=[blob(m,1,0,sub=2,sq=sq) for m in M];P(e,blob(M[0],1,.05,2,4,1,(.66,.52,.2),loc=(0,0,.3)))
        for i in range(520):
            z=random.random();a=R(0,2*pi);r=math.sqrt(1-z*z);c=inst(gs[i%2],loc=(r*cos(a)*.7,r*sin(a)*.55,z*.23+.31),rot=(R(-30,30),R(-30,30),R(0,360)));c.parent=e
        for i in range(40):inst(gs[i%2],loc=(loc[0]+R(-.8,.7),loc[1]-.75+R(-.15,.12),.02),rot=(0,0,R(0,360)))
        for g in gs:bpy.data.objects.remove(g)
    spoon((-.6,.45,0),(0,0,16),cs,(.05,.034,.028));spoon((-.55,-.55,0),(0,0,-10),ls,(.066,.036,.018))
def mani():
    s=mat(['#b9823f','#d0a05c','#e0b97c'],scale=4,rough=.7,bump=.5,bscale=8);n=mat(['#9a4a26','#b5653a'],scale=4,rough=.45,bump=.15);k=mat(['#e3bd7c','#efd29c'],rough=.45,sss=.2,bump=.1)
    def sh(loc,rot,sd):
        def md(q,th,t):r=1+.035*cos(9*th)+.03*sin(q.z*16+(1 if cos(9*th)>0 else -1));return Vector((q.x*r,q.y*r,q.z))
        lathe([(0,-.72),(.16,-.69),(.33,-.45),(.33,-.22),(.23,.02),(.31,.27),(.3,.48),(.15,.68),(.04,.74),(0,.75)],s,mod=md,loc=loc,rot=rot)
    sh((-.45,.5,.34),(0,84,18),1);sh((.55,.35,.34),(0,88,-38),2);sh((-.1,.0,.62),(12,80,-10),3)
    hf=lathe([(0,-.72),(.16,-.69),(.33,-.45),(.33,-.22),(.23,.02),(.31,.27),(.3,.48),(.15,.68),(0,.74)],s,mod=lambda q,th,t:Vector((q.x,-abs(q.y)*1.0 if q.y<0 else q.y*.12-.08,q.z)),loc=(-.3,-.65,.3),rot=(-90,0,78))
    e=grp((-.3,-.65,.31),(0,0,-12));P(e,blob(n,.23,.03,sub=4,sq=(1.25,1,.9),loc=(-.32,0,.06)),blob(n,.22,.03,sub=4,sq=(1.25,1,.9),loc=(.33,0,.06)))
    for i,(x,y,r,m) in enumerate([(.75,-.45,20,n),(1.05,-.75,-40,k),(.6,-.95,70,n),(.95,-.2,10,k)]):blob(m,.19,.03,2,4,i,(1.35,1,.9),loc=(x,y,.17),rot=(0,0,r))
def miel():
    h=mat(['#d07c08','#e59a18'],rough=.06,coat=.9,trans=.35,sss=.1,bump=0,ior=1.4);ld=mat(['#c23a2a','#d4503c'],rough=.35,coat=.3,bump=0);w=mat(['#a5672e','#c08447','#d29a60'],stretch=(5,5,1),scale=2,rough=.5,bump=.15);lb=mat('#fbeecb',rough=.5,bump=0);yl=mat(['#f0b01c','#f7c640'],rough=.4,bump=0)
    X=(-.35,.3,0);lathe([(0,0),(.62,0),(.72,.08),(.78,.5),(.74,.95),(.58,1.15),(.56,1.28),(0,1.28)],h,loc=X);lathe([(0,1.27),(.6,1.27),(.63,1.3),(.63,1.5),(.59,1.55),(0,1.56)],ld,loc=X)
    lathe([(.785,.32),(.795,.4),(.79,.72),(.775,.78)],lb,loc=X)
    for x,z in((-.2,.55),(0,.45),(0,.65),(.2,.55)):P(grp((-.55+x*.9,-.47-abs(x)*0,z),(90,0,0)),extrude([(.1*cos(pi/6+i*pi/3),.1*sin(pi/6+i*pi/3)) for i in range(6)],.03,yl,.008))
    e=grp((.35,-.75,.27),(0,62,38));pr=[(0,-.38)]
    for i in range(6):z=-.34+i*.12;r=.25*(1-abs((i-2.5)/3.6)**2);pr+=[(r*.55,z-.045),(r,z-.02),(r,z+.03),(r*.55,z+.055)]
    P(e,lathe(pr+[(.07,.42),(.055,.6),(.05,1.2),(.07,1.55),(0,1.6)],w,seg=48));blob(h,.42,.1,1.5,4,2,(1.25,.8,.1),loc=(.25,-.85,.03))
V2=dict(alcohol=12,cafeina=34,tamarindo=42,nuez_moscada=34,semillas_frutas=20,hongos_silvestres=14,aguacate=28,otras_nueces=34,tomate=28,sal_condimentos=24,picante=44,dulces_frituras=30,carambola_ruibarbo=36,limon_toronja=28,esparrago=10,mazorca=40,sardina=38,cerdo=48,corazon_molleja=26,camaron=42,calabacin=38,batata=34,papa=30,habichuela=46,arveja=44,brocoli=18,espinaca_acelga=14,pepino=40,repollo=24,remolacha=24,champinon=22,maiz=26,avena=26,quinua=26,arandano=32,fresa=16,banano=26,sandia=16,melon=26,pera=18,pina=10,mango=32,papaya=34,durazno=22,naranja=24,frambuesa=30,coco=26,aceite_oliva=14,aceite_salmon=16,aceite_coco=20,yogur_natural=32,chia_linaza=44,mani=38,miel=20)
if __name__=='__main__':
    import time;A=sys.argv[sys.argv.index('--')+1:];res,spp=int(A[0]),int(A[1]);D=os.path.dirname(os.path.abspath(__file__))
    for n in (list(V2) if A[2]=='all' else A[2].split(',')):
        t=time.time()
        try:reset();globals()[n]();render(D+f'/out/{n}.png',res,spp,V2[n],az=-14);print('@',n,round(time.time()-t,1),flush=True)
        except Exception:
            import traceback;print('@ERR',n,traceback.format_exc()[-600:],flush=True)
