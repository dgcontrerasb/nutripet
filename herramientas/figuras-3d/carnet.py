import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from alimentos2 import *
def rr(w,h,r,cx=0,cy=0,n=8):
    o=[]
    for (sx,sy,a0) in((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(n+1):a=math.radians(a0+90*i/n);o.append((cx+sx*(w/2-r)+r*cos(a),cy+sy*(h/2-r)+r*sin(a)))
    return o
def carnet():
    b=mat(['#2f7fb0','#3f93c4'],rough=.3,coat=.4,bump=0);c=mat(['#f3e6c8','#f8efd8'],rough=.45,bump=0);o=mat(['#e88a2e','#f09c44'],rough=.35,coat=.3,bump=0);d=mat('#2b4a5e',rough=.4,bump=0);k=mat('#1d2a33',rough=.4,bump=0)
    e=grp((0,0,.95),(62,0,-10));f=lambda S,h,m,z:P(e,extrude(S,h,m,.012,loc=(0,0,z)))
    f(rr(2.5,1.65,.16),.1,b,0);f(rr(2.26,1.12,.08,0,-.14),.03,c,.09)
    f(rr(.86,.9,.08,-.6,-.14),.03,o,.115)
    for x,y,rx,ry in((0,-.13,.2,.16),(-.24,.06,.075,.1),(-.09,.19,.075,.1),(.09,.19,.075,.1),(.24,.06,.075,.1)):f([(-.6+x+p,-.16+y+q) for p,q in circ(rx,ry,32)],.03,c,.14)
    for y,w in((.2,.95),(.02,.75)):f(rr(w,.09,.04,-.02+w/2,y),.02,d,.115)
    random.seed(4)
    for i in range(5):
        for j in range(5):
            if (i,j) in((0,0),(0,1),(1,0),(1,1),(4,4),(3,4),(4,3),(3,3),(0,4),(0,3),(1,4),(1,3)) or random.random()<.4:f(rr(.085,.085,.01,.42+i*.09,-.56+j*.09),.02,k,.115)
    f(rr(.5,.09,.04,-.85+.1,.58),.02,c,.09);f(rr(.34,.1,.05,.0,.7),.02,k,.09)
if __name__=='__main__':
    A=sys.argv[sys.argv.index('--')+1:];reset();carnet();render(os.path.dirname(os.path.abspath(__file__))+f'/{A[2]}/carnet.png',int(A[0]),int(A[1]),18,az=-14)
