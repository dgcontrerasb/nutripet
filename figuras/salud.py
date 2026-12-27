import sys
from foods import *
import foods
from foods import _disc
W=lambda c='#f4f4f2',r=.3,**k:mat(c,rough=r,bump=0,**k)
def steel(c='#d5d9de',r=.25):return mat([c,'#eef1f4'],rough=r,metal=.75,bump=0,coat=.2)
def grp(loc,rot,objs,sc=1):
    e=bpy.data.objects.new('e',None);bpy.context.collection.objects.link(e)
    for o in objs:o.parent=e
    e.location=loc;e.rotation_euler=[math.radians(a) for a in rot];e.scale=(sc,)*3;return e
def ring(m,r,t,loc=(0,0,0),sy=1,n=28):
    pts=[(loc[0]+r*cos(a),loc[1]+r*sy*sin(a),loc[2]) for a in [2*pi*i/n for i in range(n+2)]];return tube(pts,t,m,cap=False)
def bubbles(L):
    m=mat('#dff1fb',rough=.04,coat=1,trans=.55,ior=1.2,bump=0,alpha=.75)
    for x,y,z,r in L:blob(m,r,0,1,4,0,loc=(x,y,z))
def vacuna():
    g=mat('#cfe6f2',rough=.05,coat=.8,trans=.6,ior=1.3,bump=0,alpha=.8);liq=mat('#6db7dd',rough=.15,bump=0,coat=.5)
    lathe([(0,0),(.36,0),(.42,.05),(.42,.4),(.42,.85),(.38,.98),(.2,1.07),(.19,1.2),(0,1.2)],liq,loc=(-.62,.25,0));lathe([(.43,.18),(.432,.3),(.432,.6),(.43,.72)],W('#ffffff'),loc=(-.62,.25,0))
    box(.07,.02,.26,W('#1f7fb8'),.01,loc=(-.62,-.188,.45));box(.26,.02,.07,W('#1f7fb8'),.01,loc=(-.62,-.19,.45))
    lathe([(0,1.12),(.24,1.12),(.25,1.16),(.25,1.32),(.22,1.36),(0,1.36)],steel(),loc=(-.62,.25,0));_disc(W('#1f7fb8'),.17,.05,loc=(-.62,.25,1.35))
    w=W();o=[tube([(0,0,0),(0,0,1.0)],.17,g,cap=False),tube([(0,0,.03),(0,0,.55)],.145,liq),tube([(0,0,.55),(0,0,.66)],.15,W('#30363c')),tube([(0,0,.66),(0,0,1.36)],.05,w),_disc(w,.17,.05,loc=(0,0,1.36)),box(.56,.16,.05,w,.02,loc=(0,0,1.0)),lathe([(0,.02),(.17,.02),(.12,-.06),(.07,-.1),(.06,-.24),(0,-.24)][::-1],w),tube([(0,0,-.2),(0,0,-.62)],.016,steel())]
    for i in range(6):o.append(box(.09,.012,.012,W('#5a666f'),.003,loc=(.02,-.17,.14+i*.13)))
    grp((.42,-.25,.52),(0,30,0),o)
def pipeta():
    def one(c,loc,rot):
        m=mat(c,rough=.3,coat=.4,bump=0,sss=.1)
        def md(q,th,t):
            k=min(1,max(0,(q.z-.12)/.5));return Vector((q.x*(1.12-.12*k),q.y*(.12+.88*k) if q.z<.62 else q.y,q.z))
        o=[lathe([(0,0),(.36,0),(.38,.04),(.38,.3),(.36,.62),(.33,1.0),(.22,1.2),(.11,1.3),(.09,1.5),(.06,1.72),(0,1.74)],m,mod=md),box(.8,.07,.14,m,.03,loc=(0,0,.05))]
        for x,z,s in((0,.72,.075),(-.1,.83,.042),(-.035,.88,.042),(.04,.88,.042),(.105,.83,.042)):o.append(blob(W('#ffffff'),s*1.35,0,1,3,0,(1,.3,.85),loc=(x*1.35,-.33 if z<.8 else -.325,.72+(z-.72)*1.35)))
        grp(loc,rot,o)
    one('#2f9e8f',(-.4,.1,0),(0,-8,0));one('#e58a2e',(.5,-.15,0),(0,10,0))
def pastillas():
    w=mat(['#efe6d6','#fbf6ec'],scale=8,rough=.6,bump=.06);p=mat(['#c98a5a','#dba677'],scale=9,rough=.6,bump=.12)
    for m,loc,rot in((w,(-.45,.3,0),(0,0,20)),(w,(-.2,-.25,.14),(-14,10,-30)),(p,(.62,.25,0),(0,0,60))):
        o=[lathe([(0,0),(.36,0),(.46,.05),(.48,.13),(.46,.21),(.36,.27),(0,.29)],m),box(.8,.03,.02,W('#c9bda6' if m is w else '#a36a3e',.7),.008,loc=(0,0,.285))];grp(loc,rot,o)
    a=tube([(0,0,0),(.42,0,0)],.17,W('#d9433b',.18,coat=.6));b=tube([(-.42,0,0),(.02,0,0)],.165,W('#fbf8f2',.18,coat=.6));grp((.5,-.5,.17),(0,0,24),[a,b])
def _champu(c,lab,ic):
    m=mat(c,rough=.22,coat=.5,bump=0);w=W()
    lathe([(0,0),(.5,0),(.56,.05),(.57,.4),(.57,1.2),(.52,1.42),(.3,1.56),(.2,1.6),(0,1.6)],m,loc=(-.15,.2,0));lathe([(.578,.3),(.58,.45),(.58,.95),(.578,1.1)],W(lab,.5),loc=(-.15,.2,0))
    lathe([(0,1.56),(.22,1.56),(.23,1.6),(.23,1.76),(.2,1.8),(0,1.8)],w,loc=(-.15,.2,0));tube([(-.15,.2,1.75),(-.15,.2,2.0)],.06,w);box(.36,.24,.12,w,.05,loc=(-.12,.2,2.05));tube([(0,.2,2.06),(.3,.2,2.06),(.4,.2,1.98)],[.06,.055,.045],w)
    if ic=='paw':
        for x,z,s in((0,.64,.13),(-.16,.8,.07),(-.055,.88,.07),(.06,.88,.07),(.165,.8,.07)):blob(W(c),s,0,1,3,0,(1,.25,.85),loc=(-.15+x,-.375,z))
    else:box(.11,.03,.38,W(c),.01,loc=(-.15,-.38,.72));box(.38,.03,.11,W(c),.01,loc=(-.15,-.384,.72))
    bubbles([(.62,-.2,.24,.24),(.92,.1,.16,.16),(.5,-.55,.14,.14),(.78,-.5,.09,.09),(.72,.05,.55,.12)])
def champu():_champu('#3a8fb7','#ffffff','paw')
def champu_medicado():_champu('#f1efe9','#ffffff','x') if 0 else _champu('#4f9d78','#ffffff','x')
def tijeras():
    s=steel();h=W('#2b2f33',.35,coat=.3)
    for a,k in((13,1),(-13,-1)):
        bl=extrude([(-.1,-.09),(.3,-.1),(1.45,.0),(1.3,.06),(.3,.1),(-.1,.09)],.05,s,.012);t=tube([(-.05,0,.03),(-.45,0,.03),(-.75,-.05*k,.03)],[.07,.065,.06],s);r=ring(h,.24,.065,(-.98,-.12*k,.03),1.15)
        grp((0,0,.05+.03*k),(0,0,a),[bl,t,r])
    _disc(s,.08,.06,loc=(0,0,.1));c=W('#d98d3a',.4,coat=.3);o=[box(1.9,.2,.08,c,.03,loc=(0,0,.04))]+[box(.035,.36,.055,c,.012,loc=(-.88+i*.06,-.24,.04)) for i in range(30)];grp((.0,-.95,0),(0,0,6),o)
def cortaunas():
    s=steel();h=W('#c9483c',.35,coat=.35)
    for a,k in((11,1),(-11,-1)):
        bl=extrude([(-.12,-.1),(.25,-.13*1),(.6,-.1*k-.06),(.78,.02),(.6,.09*k+.06),(.25,.12),(-.12,.1)],.09,s,.02);t=tube([(-.1,0,.05),(-.5,-.02*k,.05),(-1.0,-.02*k,.05),(-1.5,.12*k,.05)],[.09,.12,.13,.1],h);grp((.2,0,.05+.03*k),(0,0,a),[bl,t])
    _disc(s,.1,.08,loc=(.2,0,.13));tube([(-.35,-.14,.12),(-.42,0,.14),(-.35,.14,.12)],.03,s)
def cepillo():
    b=mat(['#b98351','#d3a06c'],scale=2,stretch=(1,8,1),rough=.45,coat=.2,bump=.05);p=W('#33383d',.6);s=steel()
    o=[blob(b,1,0,1,5,0,(.62,.42,.1),loc=(.45,0,.1)),tube([(-.05,0,.1),(-.6,0,.1),(-1.15,0,.12)],[.14,.12,.15],b),blob(p,1,0,1,5,0,(.52,.33,.08),loc=(.45,0,.17))]
    for i in range(-6,7):
        for j in range(-4,5):
            x,y=i*.075,j*.07
            if (x/.48)**2+(y/.3)**2<1:o.append(tube([(.45+x,y,.2),(.45+x,y,.42)],.011,s,seg=8));o.append(blob(s,.02,0,1,2,0,loc=(.45+x,y,.43)))
    grp((0,0,0),(0,0,-24),o)
def estetoscopio():
    k=W('#2d3e55',.35,coat=.35);s=steel();r=[(-.55,.95),(-.72,.55),(-.45,.1),(0,-.12)];l=[(.55,.95),(.72,.55),(.45,.1),(0,-.12)]
    tube([(x,y,.08) for x,y in r],[.035,.035,.06,.065],k);tube([(x,y,.08) for x,y in l],[.035,.035,.06,.065],k)
    for q in(-1,1):tube([(q*.72,.55,.08),(q*.66,.8,.08),(q*.5,1.02,.08),(q*.34,1.1,.08)],.036,s);blob(W('#24303f'),.075,0,1,3,0,(1.2,1,1),loc=(q*.3,1.12,.08))
    tube([(0,-.1,.08),(.02,-.5,.08),(-.25,-.85,.08),(-.75,-.8,.08),(-.95,-.4,.08),(-.8,-.05,.1)],.065,k)
    _disc(s,.3,.13,loc=(-.72,.1,.02)) if 0 else None
    lathe([(0,0),(.32,0),(.34,.04),(.33,.1),(.2,.14),(.12,.22),(0,.23)],s,loc=(-.72,.2,.0));_disc(W('#e9edf0'),.0,.0) if 0 else None
def balanza():
    b=mat('#f3f1ec',rough=.35,coat=.3,bump=0);d=W('#2e3438',.3,coat=.4);box(2.2,1.7,.16,b,.08,loc=(0,0,.12))
    for x in(-.9,.9):
        for y in(-.65,.65):_disc(W('#555b60'),.1,.06,loc=(x,y,0))
    box(.72,.26,.03,W('#9fc7b4',.15,coat=.6),.03,loc=(0,-.58,.205));box(1.9,1.02,.03,mat('#e2ded5',rough=.6,bump=.05),.06,loc=(0,.2,.205))
    for x,y,s in((0,.08,.2),(-.27,.34,.105),(-.095,.48,.105),(.095,.48,.105),(.27,.34,.105)):blob(d,s,0,1,4,0,(1,.85,.12),loc=(x,y,.225))
    for x in(-.18,-.06,.06,.18):box(.02,.12,.01,W('#27433a'),.004,loc=(x,-.58,.222))
def agua():
    lathe([(0,0),(1.02,0),(1.08,.05),(1.02,.5),(.98,.58),(.93,.56),(.9,.5),(.84,.12),(0,.1)],mat(['#d9dde1','#eef1f3'],rough=.28,metal=.6,coat=.3,bump=0),seg=160);ring(W('#33383d',.6),1.05,.035,(0,0,.03))
    q=mat(['#5fb4e0','#9ad4f0'],rough=.05,coat=.8,bump=.06,bscale=2.5);lathe([(0,.42),(.5,.42),(.895,.415)],q,seg=120)
def correa():
    n=mat(['#c4452f','#d9593f'],scale=30,rough=.6,bump=.12);s=steel()
    def strap(P,w=.09,t=.028):
        o=tube(P,1,n,cap=False,seg=4) if 0 else tube([(x,y,z) for x,y,z in P],.062,n);return o
    pts=[]
    for i in range(46):
        a=i*.42;r=.95-.012*i;pts.append((r*cos(a),r*.8*sin(a),.07+.012*i))
    strap(pts);e=Vector(pts[-1]);strap([pts[-1],(e.x+.2,e.y-.4,.5),(.75,-.95,.12),(1.05,-1.05,.09)])
    ring(s,.1,.03,(1.16,-1.08,.1));tube([(1.24,-1.1,.1),(1.42,-1.14,.1),(1.52,-1.05,.1),(1.44,-.97,.1),(1.3,-1.02,.1)],.032,s)
def pelota():
    m=mat(['#b8cf34','#cfe04c'],scale=22,rough=.85,sheen=.6,bump=.3,bscale=40);w=W('#f7f7f0',.8);R=.85
    blob(m,R,0,1,6,0,loc=(0,0,R));P=[]
    for i in range(81):
        t=2*pi*i/80;A=.44;x=cos(t)*(1-A/2)+cos(3*t)*A/2*0+A/2*cos(3*t);y=sin(t)*(1-A/2)-A/2*sin(3*t);z=2*math.sqrt(A/2*(1-A/2))*sin(2*t);v=Vector((x,y,z)).normalized()*(R+.004);P.append(v)
    o=tube(P,.028,w,cap=False);o.location=(0,0,R);o.rotation_euler=(.5,.4,.9)
def cama():
    a=mat(['#8a7768','#a08d7d'],scale=14,rough=.9,sheen=.5,bump=.25,bscale=22);b=mat(['#efe5d4','#fbf4e8'],scale=12,rough=.95,sheen=.6,bump=.35,bscale=18)
    pts=[]
    for i in range(41):
        t=math.radians(-62+(304*i/40)-0);t=math.radians(-90+28+304*i/40);pts.append((1.2*cos(t),.95*sin(t),.34))
    tube(pts,[.2]+[.32]*39+[.2],a,seg=32);blob(b,1,.03,2,5,2,(1.12,.88,.3),loc=(0,-.03,.2))
VW=dict(vacuna=12,pipeta=12,pastillas=42,champu=10,champu_medicado=10,tijeras=62,cortaunas=62,cepillo=48,estetoscopio=62,balanza=42,agua=38,correa=52,pelota=14,cama=36)
if __name__=='__main__':
    import time
    res,spp=int(sys.argv[1]),int(sys.argv[2])
    for n in sys.argv[3].split(','):
        t=time.time()
        try:reset();globals()[n]();render(f'{sys.argv[4]}/{n}.png',res,spp,VW[n],az=0 if n in('vacuna','pipeta','champu','champu_medicado') else -10);print('@',n,round(time.time()-t,1),flush=True)
        except Exception:
            import traceback;print('@ERR',n,traceback.format_exc()[-400:],flush=True)
