import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from alimentos2 import *
from carnet import carnet,rr
def ball(m,sq,loc,rot=(0,0,0),n=.004,seed=1,fn=None):return blob(m,1,n,2,5,seed,sq,fn=fn,loc=loc,rot=rot) if fn else blob(m,1,n,2,5,seed,sq,loc=loc,rot=rot)
def fur(*c):return mat(list(c),scale=2,detail=5,rough=.62,sss=.1,bump=.1,bscale=26)
def eyes(x,y,z,r,iris=None):
    k=mat('#17110d',rough=.08,coat=1,bump=0);w=mat('#ffffff',rough=.2,bump=0)
    for s in(-1,1):
        if iris:ball(iris,(r*1.12,r*.6,r*1.12),(s*x,y+.02,z),(0,0,s*14),0);ball(k,(r*.55,r*.55,r*.95),(s*x*1.005,y-.055,z),(0,0,s*14),0)
        else:ball(k,(r,r*.7,r*1.08),(s*x,y,z),(0,0,s*14),0)
        ball(w,(r*.24,)*3,(s*x-r*.32,y-r*.62,z+r*.42),n=0)
def collar(c,z=.2,r=.64):
    m=mat(c,rough=.35,coat=.3,bump=.02);lathe([(r,-.1),(r+.07,-.09),(r+.07,.09),(r,.1)],m,loc=(0,.08,z));g=mat(['#e9b53c','#f6cf66'],metal=.6,rough=.3,bump=0);extrude(circ(.17),.05,g,.012,loc=(0,-.68,z-.17),rot=(82,0,0))
def perro():
    f=fur('#c07c3c','#d2934f','#dba463');d=fur('#6f3f1d','#834d26');c=fur('#f3e2c6','#fbf0dc');k=mat('#1b1411',rough=.2,coat=.7,bump=.05)
    lathe([(0,0),(.7,0),(.74,.06),(.62,.3),(.56,.7),(0,.8)],f,loc=(0,.1,0));collar(['#b9322b','#cf4238'],.33,.6)
    ball(f,(.88,.8,.82),(0,.05,1.28));ball(f,(.6,.55,.42),(0,-.22,.98))
    ball(c,(.17,.3,.5),(0,-.52,1.52),(-24,0,0));ball(c,(.45,.44,.33),(0,-.62,1.0))
    for s in(-1,1):
        ball(c,(.25,.24,.21),(s*.17,-.86,.93));ball(d,(.2,.36,.62),(s*.9,.0,1.2),(6,s*-14,s*10))
        ball(d,(.3,.34,.24),(s*.74,.02,1.68),(0,s*32,0));ball(d,(.13,.06,.045),(s*.36,-.71,1.63),(0,s*16,0))
    ball(k,(.19,.13,.13),(0,-1.03,1.14));tube([(0,-1.08,1.05),(0,-1.09,.92)],[.016,.016],k)
    ball(mat(['#e2707a','#ee8c92'],rough=.35,coat=.3,bump=.03),(.12,.1,.17),(0,-.96,.74),(-14,0,0));eyes(.34,-.68,1.4,.125)
def gato():
    f=fur('#7f858e','#959ba3','#a6abb2');d=fur('#4d535c','#5c626b');c=fur('#f4f1ec','#ffffff');p=mat(['#e58f94','#f0a8aa'],rough=.4,sss=.2,bump=.02)
    lathe([(0,0),(.66,0),(.7,.06),(.58,.3),(.52,.7),(0,.8)],f,loc=(0,.1,0));collar(['#2f7fb0','#3f93c4'],.33,.57)
    ball(f,(.92,.74,.76),(0,.05,1.2))
    for s in(-1,1):
        T=lambda k:[(-.36*k,-.3*k),(.36*k,-.3*k),(.2*k,.22*k),(.05*k,.5*k),(-.05*k,.5*k),(-.2*k,.22*k)]
        extrude(T(1.12),.2,f,.08,loc=(s*.55,.12,1.82),rot=(84,s*20,s*8));extrude(T(.72),.05,p,.02,loc=(s*.545,-.085,1.78),rot=(84,s*20,s*8))
        ball(c,(.24,.2,.18),(s*.16,-.66,.98))
        for i in(-1,0,1):tube([(s*.3,-.78,.98+i*.05),(s*.7,-.86,1.0+i*.12),(s*1.05,-.8,.99+i*.2)],[.012,.01,.004],c,seg=8)
        for i in range(2):tube([(s*.6,-.5,1.02+i*.17),(s*.8,-.32,1.05+i*.17),(s*.9,-.08,1.1+i*.17)],[.02,.045,.02],d,seg=12)
    ball(c,(.2,.18,.14),(0,-.62,.84));ball(p,(.09,.07,.06),(0,-.83,1.09))
    for x,L in((-.18,.2),(0,.26),(.18,.2)):tube([(x,-.6,1.56),(x*1.04,-.42,1.56+L*.75),(x*1.05,-.2,1.62+L)],[.02,.045,.02],d,seg=12)
    eyes(.36,-.63,1.3,.15,mat(['#8fb53a','#b4d254'],rough=.1,coat=1,bump=0))
def cepillo_dientes():
    b=mat(['#2f7fb0','#3f93c4'],rough=.28,coat=.5,bump=0);w=mat(['#f4f7f7','#ffffff'],rough=.4,bump=.02);t=mat(['#6cc3b6','#8ad6ca'],rough=.4,bump=.02);o=mat(['#e88a2e','#f09c44'],rough=.3,coat=.4,bump=0)
    e=grp((.05,-.4,.17),(0,0,28),.8)
    P(e,tube([(-1.55,0,0),(-.9,0,.03),(-.2,0,.05),(.45,0,.02),(.8,0,.03),(1.45,0,.04)],[.12,.17,.13,.075,.1,.13],b,seg=32))
    for i in range(8):
        for j in(-1,0,1):P(e,tube([(.8+i*.095,j*.085,.08),(.8+i*.095,j*.09,.42+.04*(i%2))],[.043,.047],t if 2<=i<=5 else w,seg=10))
    q=grp((.1,.5,.3),(0,0,12),.8);P(q,tube([(-1.0,0,0),(-.4,0,0),(.55,0,0),(.8,0,0)],[.33,.35,.34,.2],w,seg=48),box(.09,.8,.62,w,.03,loc=(-1.08,0,0)),tube([(.8,0,0),(1.15,0,0)],[.17,.15],o,seg=32),tube([(-.35,0,0),(.1,0,0)],[.357,.357],o,seg=48))
E={'perro':(perro,8,-16),'gato':(gato,8,-16),'cepillo_dientes':(cepillo_dientes,34,-10),'carnet':(carnet,18,-14)}
if __name__=='__main__':
    A=sys.argv[sys.argv.index('--')+1:]
    for n in A[3:] or E:
        g,el,az=E[n];random.seed(1);reset();g();render(os.path.dirname(os.path.abspath(__file__))+f'/{A[2]}/{n}.png',int(A[0]),int(A[1]),el,az=az)
