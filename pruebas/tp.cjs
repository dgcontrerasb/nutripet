const src=require('fs').readFileSync(__dirname+'/m1.cjs','utf8').split('(async()=>{const b=await chromium')[0];eval(src.replace(/const /g,'var ').replace(/let /g,'var '));
(async()=>{const b=await chromium.launch();const U=5101,day=h=>new Date(`2026-12-27T${h}:00-05:00`);const S=p=>p.locator('#home-today-summary');
const T=async(n,f)=>{try{await f()}catch(e){bad++;console.log('ERROR',n,e.message.slice(0,500))}};
await T('pc',async()=>{const p=await open(b,U,[pet('Teo',{photoUrl:'/demo-boby.jpg'})]);await p.setViewportSize({width:1918,height:864});await go(p,'inicio',U);
const [c]=await Promise.all([p.waitForEvent('filechooser'),p.getByRole('button',{name:'Cambiar foto'}).click()]);await c.setFiles((process.env.NUTRIPET||'/home/user/dgcontrerasb/nutripet')+'/public/logo.png');await p.waitForTimeout(1500);
ok('foto cambiada en PC',(await p.locator('main img[alt="Teo"]').getAttribute('src')).startsWith('data:image'));
for(const [t,u] of [['Su rutina de hoy','rutina'],['¿Puede comer esto?','alimentos'],['Datos de Teo','']]){await go(p,'inicio',U);await p.locator('main').getByRole('button',{name:t}).first().click();await p.waitForTimeout(500);console.log(t,new URL(p.url()).pathname)}
ok('sin errores',!p.errs.length,p.errs[0])});console.log('fallas',bad);await b.close()})()