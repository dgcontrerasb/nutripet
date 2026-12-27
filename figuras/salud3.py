import sys
_a=sys.argv;sys.argv=['x']
from salud import *
from salud import _disc
sys.argv=_a
def bug_tick(loc,rot,sc):
    b=mat(['#6e2f1c','#9a4a2b'],scale=5,rough=.22,coat=.7,bump=.05);d=W('#3a1a12',.3,coat=.5);o=[blob(b,1,.02,1,5,3,(.62,.78,.36),loc=(0,.1,.42)),blob(d,1,0,1,5,0,(.36,.34,.2),loc=(0,-.42,.55)),blob(d,1,0,1,4,0,(.16,.2,.12),loc=(0,-.78,.42))]
    for q in(-1,1):
        o.append(tube([(q*.06,-.86,.42),(q*.1,-1.02,.36)],[.05,.03],d,seg=12))
        for y,dy in((-.45,-.42),(-.18,-.14),(.1,.16),(.36,.44)):
            o.append(tube([(q*.4,y,.4),(q*.78,y+dy*.5,.56),(q*1.05,y+dy*.95,.3),(q*1.18,y+dy*1.2,.03)],[.085,.075,.055,.035],d,seg=14))
    grp(loc,rot,o,sc)
def bug_flea(loc,rot,sc):
    b=mat(['#8a3f1f','#b8602f'],scale=4,rough=.22,coat=.7,bump=.04);d=W('#5a2614',.3,coat=.5)
    o=[blob(b,1,0,1,5,0,(.72,.34,.52),loc=(0,0,.75)),blob(b,1,0,1,4,0,(.27,.24,.27),loc=(-.72,0,.66)),blob(W('#1d0f0a',.1,coat=1),.055,0,1,3,0,loc=(-.82,-.2,.72))]
    for i,x in enumerate((-.32,-.05,.22,.45)):
        r=(.95,1.0,.95,.8)[i];pts=[(x+.05*sin(a)**2,.35*r*cos(a),.75+.53*r*sin(a)) for a in [pi*k/14-.0+pi*.0 for k in range(-3,18)]];o.append(tube(pts,.018,d,seg=8))
    for q in(-1,1):
        o+=[tube([(.1,q*.2,.45),(.62,q*.42,.72),(1.0,q*.46,.3),(.82,q*.5,.03),(1.12,q*.52,.02)],[.12,.1,.06,.045,.03],d,seg=14),tube([(-.2,q*.2,.4),(-.12,q*.4,.22),(-.36,q*.45,.02)],[.075,.05,.03],d,seg=12),tube([(-.5,q*.18,.45),(-.55,q*.34,.22),(-.78,q*.38,.02)],[.065,.045,.028],d,seg=12)]
    o.append(tube([(-.92,0,.55),(-1.02,0,.32)],[.05,.02],d,seg=10));grp(loc,rot,o,sc)
def pip(c,c2,loc,rot,sc=1):
    m=mat(c,rough=.25,coat=.5,bump=0,sss=.08);n=W(c2,.3,coat=.4)
    def md(q,th,t):return Vector((q.x,q.y*(.42 if q.z<.95 else .42+.58*min(1,(q.z-.95)/.25)),q.z))
    o=[lathe([(0,.1),(.4,.12),(.5,.24),(.52,.6),(.48,.88),(.3,1.05),(.14,1.14),(.12,1.3),(.11,1.5),(0,1.51)],m,mod=md),box(1.02,.06,.24,m,.03,loc=(0,0,.12)),lathe([(.17,1.26),(.18,1.29),(.18,1.36),(.17,1.39)],n),tube([(0,0,1.5),(0,0,1.62)],.05,n),box(.36,.09,.34,n,.045,loc=(0,0,1.8))]
    for x,z,s in((0,.46,.15),(-.19,.65,.08),(-.065,.74,.08),(.065,.74,.08),(.19,.65,.08)):o.append(blob(W('#ffffff'),s,0,1,3,0,(1,.3,.85),loc=(x,-.205,z)))
    grp(loc,rot,o,sc)
def pipeta():
    pip('#1f8f86','#f0a02e',(-.28,.3,0),(0,-9,0),1.35);bug_tick((.55,-.55,0),(26,0,24),.6)
def pulga():
    bug_flea((-.62,.25,0),(0,0,10),.85);bug_tick((.75,-.35,0),(0,0,32),.72)
def pastillas():
    y=mat(['#f0b02c','#f8c84f'],scale=8,rough=.45,bump=.05,coat=.2);p=mat(['#e0705a','#ee8b73'],scale=9,rough=.45,bump=.05,coat=.2)
    for m,g,loc,rot in((y,'#b87c10',(-.5,.32,0),(0,0,20)),(y,'#b87c10',(-.2,-.28,.14),(-14,10,-30)),(p,'#a8402d',(.62,.3,0),(0,0,60))):
        grp(loc,rot,[lathe([(0,0),(.36,0),(.46,.05),(.48,.13),(.46,.21),(.36,.27),(0,.29)],m),box(.8,.035,.02,W(g,.7),.008,loc=(0,0,.285))])
    grp((.5,-.52,.18),(0,0,24),[tube([(0,0,0),(.46,0,0)],.18,W('#1f6fa8',.15,coat=.7)),tube([(-.46,0,0),(.02,0,0)],.175,W('#58b8d8',.15,coat=.7))])
def _venda(loc=(0,0,0)):
    m=mat(['#2f93a0','#49adb8'],scale=26,rough=.9,bump=.3,bscale=34);k=W('#1f6f7a',.9);lathe([(.16,0),(.6,0),(.63,.05),(.63,.55),(.6,.6),(.16,.6),(.14,.3),(.16,0)],m,loc=loc)
    for r in(.25,.34,.43,.52):ring(k,r,.012,(loc[0],loc[1],.6))
    if loc==(0,0,0):box(.95,.5,.035,m,.01,loc=(.55,-.62,.02),rot=(0,0,-12))
def venda():_venda()
def cirugia():
    s=steel('#aeb6bd');o=[extrude([(.0,-.07),(.35,-.11),(.75,-.09),(1.02,.08),(.6,.09),(0,.07)],.025,s,.008,loc=(.35,0,.05)),box(1.6,.16,.09,W('#2b3a4a',.35,coat=.3),.035,loc=(-.45,0,.06))]+[box(.02,.17,.02,W('#8b949c'),.004,loc=(-.2+i*.06,0,.105)) for i in range(8)]
    grp((-.05,-.55,0),(0,0,14),o);_venda((0,.35,0))
def balanza():
    b=mat('#2f6f9e',rough=.3,coat=.4,bump=0);d=W('#ffffff',.4,coat=.3);box(2.2,1.7,.2,b,.09,loc=(0,0,.14))
    for x in(-.9,.9):
        for y in(-.65,.65):_disc(W('#2e3438'),.1,.06,loc=(x,y,0))
    box(.78,.3,.03,W('#c9ecd9',.15,coat=.6),.03,loc=(0,-.58,.245));box(1.9,1.02,.04,mat('#5f9cc6',rough=.55,bump=.05),.06,loc=(0,.2,.245))
    for x,y,s in((0,.08,.2),(-.27,.34,.105),(-.095,.48,.105),(.095,.48,.105),(.27,.34,.105)):blob(d,s,0,1,4,0,(1,.85,.12),loc=(x,y,.268))
    for x in(-.18,-.06,.06,.18):box(.03,.15,.01,W('#27433a'),.004,loc=(x,-.58,.264))
def agua():
    lathe([(0,0),(1.02,0),(1.08,.05),(1.02,.5),(.98,.58),(.93,.56),(.9,.5),(.84,.12),(0,.1)],mat(['#d9603f','#e4704d'],rough=.25,coat=.5,bump=0),seg=160);ring(W('#33383d',.6),1.05,.035,(0,0,.03))
    lathe([(0,.42),(.5,.42),(.895,.415)],mat(['#5fb4e0','#9ad4f0'],rough=.35,coat=.15,bump=.05,bscale=2.5),seg=120)
VW=dict(pipeta=16,pulga=34,pastillas=42,venda=38,cirugia=48,balanza=42,agua=38)
for n in sys.argv[3].split(','):
    try:reset();globals()[n]();render(f'{sys.argv[4]}/{n}.png',int(sys.argv[1]),int(sys.argv[2]),VW[n],az=0 if n=='pipeta' else -12);print('@',n,flush=True)
    except Exception:
        import traceback;print('@ERR',n,traceback.format_exc()[-500:],flush=True)
