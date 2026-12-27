from salud import *
import salud,time
def examen():
    g=mat('#dcebf2',rough=.04,coat=.9,ior=1.25,bump=0,alpha=.28)
    for x,c,cap in((-.5,'#a3201c','#7a4bb0'),(0,'#e0b24a','#d99a2b'),(.5,'#a3201c','#2f86c0')):
        lathe([(0,.06),(.1,.08),(.16,.18),(.16,.6),(.16,1.75),(.15,1.75)],g,loc=(x,0,0));lathe([(0,.08),(.09,.1),(.14,.19),(.14,.6),(.14,1.05),(0,1.05)],mat(c,rough=.15,coat=.6,bump=0),loc=(x,0,0));lathe([(0,1.68),(.19,1.68),(.2,1.72),(.2,2.0),(.17,2.04),(0,2.04)],W(cap,.35),loc=(x,0,0))
    w=mat(['#d9b27c','#e8c997'],stretch=(1,8,8),rough=.5,bump=.05);box(1.75,.62,.12,w,.03,loc=(0,0,.06));box(1.75,.14,.12,w,.03,loc=(0,-.24,.82));box(1.75,.14,.12,w,.03,loc=(0,.24,.82))
    for x in(-.81,.81):box(.12,.62,.9,w,.03,loc=(x,0,.44))
def radiografia():
    f=mat(['#13232f','#1c3546'],scale=1.2,rough=.18,coat=.6,bump=0);b=mat(['#cfe3ee','#f2fafd'],scale=6,rough=.5,bump=.1);o=[box(1.7,.05,2.1,f,.02,loc=(0,0,1.05)),box(1.7,.07,.1,steel(),.01,loc=(0,-.01,2.08))]
    def bone(a,c,r):
        q=[tube([a,((a[0]+c[0])/2,-.035,(a[2]+c[2])/2),c],[r,r*.7,r],b)]
        d=(Vector(c)-Vector(a)).normalized();n=Vector((-d.z,0,d.x))
        for e in(a,c):
            for s in(-1,1):q.append(blob(b,r*1.35,0,1,3,0,(1,.35,1),loc=tuple(Vector(e)+n*s*r)))
        return q
    o+=bone((-.35,-.035,1.7),(.18,-.035,1.15),.1);o+=bone((.2,-.035,.98),(-.18,-.035,.4),.085)
    grp((0,0,0),(-10,0,0),o)
def cirugia():
    s=steel();o=[extrude([(.0,-.07),(.35,-.11),(.75,-.09),(1.02,.08),(.6,.09),(0,.07)],.025,s,.008,loc=(.35,0,.05)),box(1.6,.16,.09,s,.035,loc=(-.45,0,.06))]+[box(.02,.17,.02,W('#8b949c'),.004,loc=(-.2+i*.06,0,.105)) for i in range(8)]
    grp((-.05,-.55,0),(0,0,14),o);venda(( .0,.35,0))
def venda(loc=(0,0,0)):
    m=mat(['#efe4d2','#fbf5ea'],scale=26,rough=.9,bump=.3,bscale=34);k=W('#d8c9b0',.9);lathe([(.16,0),(.6,0),(.63,.05),(.63,.55),(.6,.6),(.16,.6),(.14,.3),(.16,0)],m,loc=loc)
    for r in(.25,.34,.43,.52):ring(k,r,.012,(loc[0],loc[1],.6))
    box(.95,.5,.035,m,.01,loc=(loc[0]+.55,loc[1]-.62,.02),rot=(0,0,-12)) if loc==(0,0,0) else None
VW=dict(examen=14,radiografia=8,cirugia=48,venda=38)
for n in sys.argv[3].split(','):
    try:reset();globals()[n]();render(f'{sys.argv[4]}/{n}.png',int(sys.argv[1]),int(sys.argv[2]),VW[n],az=0 if n=='examen' else -14);print('@',n,flush=True)
    except Exception:
        import traceback;print('@ERR',n,traceback.format_exc()[-400:],flush=True)
