import sys
from PIL import Image
out,mx=sys.argv[1],int(sys.argv[2]);L=[a.split(':') for a in sys.argv[3:]]
ims=[Image.open(f'rc-{k}.png').convert('RGB') for k,_ in L];ims=[i.resize((int(w),i.height*int(w)//i.width)) for i,(_,w) in zip(ims,L)]
c=Image.new('RGB',(sum(i.width+10 for i in ims),min(mx,max(i.height for i in ims))),'#888');x=0
for i in ims:c.paste(i,(x,0));x+=i.width+10
c.save(out)
