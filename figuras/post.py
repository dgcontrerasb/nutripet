from PIL import Image,ImageFilter,ImageChops
import numpy as np,glob,os,sys
O='out';F=O+'/final';os.makedirs(F,exist_ok=True);T=0;SZ=int(sys.argv[1]) if len(sys.argv)>1 else 256
for m in sorted(glob.glob(O+'/*.m.png')):
    n=os.path.basename(m)[:-6];a=Image.open(f'{O}/{n}.png').convert('RGBA');M=Image.open(m).convert('RGBA').getchannel('A');w=a.width
    near=np.asarray(M.filter(ImageFilter.GaussianBlur(w*.05)),float)/255;A=np.asarray(a,float);k=np.asarray(M,float)/255
    fall=np.clip(near*2.2,0,1);al=A[...,3]/255;sh=al*(1-k)*.62*fall;out=np.where(k>.02,np.maximum(k,sh),sh)
    A[...,3]=out*255
    im=Image.fromarray(A.clip(0,255).astype('uint8'));b=M.point(lambda v:255*(v>12)).getbbox();c=((b[0]+b[2])/2,(b[1]+b[3])/2);s=max(b[2]-b[0],b[3]-b[1])*1.12
    bx=[int(c[0]-s/2),int(c[1]-s/2),int(c[0]+s/2),int(c[1]+s/2)];im=im.crop(bx).resize((SZ,SZ),Image.LANCZOS);K=np.asarray(M.crop(bx).resize((SZ,SZ),Image.LANCZOS),float)/255
    g=np.minimum(np.arange(SZ),np.arange(SZ)[::-1])/(SZ*.07);yy=np.minimum(((np.arange(SZ)/SZ*s+bx[1]))[::1]*0+1,np.clip((w-(np.arange(SZ)/SZ*s+bx[1]))/(w*.05),0,1));xx=np.clip(np.minimum(np.arange(SZ)/SZ*s+bx[0],w-(np.arange(SZ)/SZ*s+bx[0]))/(w*.05),0,1)
    E=np.minimum(np.clip(g,0,1)*yy,1)[:,None]*(np.clip(g,0,1)*xx)[None,:];B=np.asarray(im,float).copy();B[...,3]*=np.maximum(E,np.clip(K*3,0,1));B[B[...,3]<1]=0;im=Image.fromarray(B.clip(0,255).astype('uint8'))
    im.save(f'{F}/{n}.webp',quality=60,alpha_quality=80,method=6);T+=os.path.getsize(f'{F}/{n}.webp')
print('total KB',T//1024)
