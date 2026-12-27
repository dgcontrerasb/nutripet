# hoja de revisión: hoja.py salida.png columnas nombre1 nombre2 ...
from PIL import Image,ImageDraw;import sys,os
out,c=sys.argv[1],int(sys.argv[2]);N=sys.argv[3:];S=int(os.environ.get('S',170));r=-(-len(N)//c);im=Image.new('RGB',(c*S,r*(S+14)),'#f4efe6');d=ImageDraw.Draw(im)
for i,n in enumerate(N):
    x,y=i%c*S,i//c*(S+14)
    if n.endswith('.webp'):a=Image.open(n).convert('RGBA')
    else:
        a=Image.open(f'out/{n}.png').convert('RGBA');b=Image.open(f'out/{n}.m.png').getchannel('A').point(lambda v:255*(v>12)).getbbox();a=a.crop((max(0,b[0]-6),max(0,b[1]-6),b[2]+6,b[3]+6));k=max(a.size);q=Image.new('RGBA',(k,k));q.paste(a,((k-a.width)//2,(k-a.height)//2));a=q
    a=a.resize((S-8,S-8),Image.LANCZOS);im.paste(a,(x+4,y+4),a);d.text((x+4,y+S),os.path.basename(n).replace('.webp',' *'),fill='#333')
im.save(out)
