# Fotos de prueba a partir de public/demo-boby.jpg. Uso: python3 fotos.py /ruta/al/repo
import sys,os,io,base64
from PIL import Image,ImageOps
import numpy as np
os.makedirs('foto',exist_ok=True);b=Image.open(sys.argv[1]+'/public/demo-boby.jpg').convert('RGB')
def f(n,w,h,q,ruido=0):
    i=ImageOps.fit(b,(w,h))
    if ruido:i=Image.fromarray((np.asarray(i,int)+np.random.default_rng(1).integers(-ruido,ruido,(h,w,3))).clip(0,255).astype('uint8'))
    i.save(f'foto/{n}.jpg',quality=q)
f('horizontal',4000,3000,90);f('vertical',3000,4000,90);f('cuadrada',4000,4000,90);f('pesada',4000,3000,85,45);f('enorme',6000,4500,95,60)
open('foto/falsa.jpg','wb').write(b'no soy una foto'*1000)
o=io.BytesIO();ImageOps.fit(b,(200,200)).save(o,'JPEG',quality=80);open('foto/vieja.txt','w').write('data:image/jpeg;base64,'+base64.b64encode(o.getvalue()).decode())
