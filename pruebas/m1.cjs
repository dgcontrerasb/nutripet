const {chromium}=require('playwright');const S=__dirname;
const pet=(id,o)=>({id,name:id,type:'dog',breedId:'dog_mixed_standard',weightKg:12,idealWeightKg:12,ageMonths:36,stage:'adult',activity:'moderate',condition:'ideal',neutered:true,kibbleKcalPer100g:360,allergies:'',knownDiseases:'',microchip:'',...o});
const J=JSON.stringify;let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'ok  ':'FALLA',n,x)};
const open=async(b,port,pets,extra={})=>{const c=await b.newContext({viewport:{width:390,height:844},locale:'es-CO',timezoneId:'America/Bogota',serviceWorkers:'block'});await c.route(/googletag|google-analytics|wompi|recaptcha/,r=>r.abort());const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(`http://127.0.0.1:${port}/privacidad`);await p.evaluate(([pets,extra])=>{if(localStorage.seeded)return;localStorage.seeded=1;if(pets.length){localStorage.nutripet_local_pets_v2=JSON.stringify(pets);localStorage.nutripet_active_pet_id_v2=pets[0].id}for(const k in extra)localStorage[k]=JSON.stringify(extra[k])},[pets,extra]);return p};
const go=async(p,u,port)=>{p.setDefaultTimeout(6000);await p.goto(`http://127.0.0.1:${port}/${u}`);await p.waitForTimeout(1800);await p.getByText('Solo esenciales').click({timeout:800}).catch(()=>{})};
const cloud=async uid=>{const r=await fetch(`http://127.0.0.1:8085/v1/projects/demo-nutripet/databases/(default)/documents/users/${uid}/pets?pageSize=50`,{headers:{Authorization:'Bearer owner'}});return ((await r.json()).documents||[])};
const sub=async(uid,id,s)=>((await (await fetch(`http://127.0.0.1:8085/v1/projects/demo-nutripet/databases/(default)/documents/users/${uid}/pets/${id}/${s}`,{headers:{Authorization:'Bearer owner'}})).json()).documents||[]).length;
const names=p=>p.evaluate(()=>JSON.parse(localStorage.nutripet_local_pets_v2||'[]').map(x=>x.name).sort().join());
(async()=>{const b=await chromium.launch();const E=5101,D=5101;const T=Date.now();
await Promise.all([
(async()=>{ // cuenta nueva
 const p=await open(b,E,[pet('Rocky'),pet('Mia',{type:'cat',breedId:'cat_european_mixed',weightKg:4})],{nutripet_local_reminders_v2:[{id:'r1',petId:'Rocky',title:'Rabia',dueDate:'2027-02-01',type:'vaccine',completed:false}],nutripet_local_weights_v2:[{id:'w1',petId:'Mia',date:'2026-12-01',weightKg:4}]});
 await go(p,'inicio',E);const e=`a${T}@x.co`;const uid=await p.evaluate(e=>__t.up(e),e);await p.waitForTimeout(3500);
 ok('cuenta nueva: mascotas a la vista',await names(p)==='Mia,Rocky',await names(p));
 ok('cuenta nueva: en la nube',(await cloud(uid)).length===2);ok('recordatorio y peso en la nube',await sub(uid,'Rocky','reminders')===1&&await sub(uid,'Mia','weightLogs')===1);
 ok('sin copia pendiente',await p.evaluate(()=>!Object.keys(localStorage).some(k=>k.includes('guest'))));
 // borrar en la nube no revive
 await fetch(`http://127.0.0.1:8085/v1/projects/demo-nutripet/databases/(default)/documents/users/${uid}/pets/Rocky`,{method:'DELETE',headers:{Authorization:'Bearer owner'}});await p.waitForTimeout(800);await go(p,'inicio',E);ok('borrada no revive al recargar',(await cloud(uid)).length===1);
 await p.evaluate(()=>__t.out());await p.waitForTimeout(1500);await go(p,'inicio',E);
 const uid2=await p.evaluate(e=>__t.up(e),`b${T}@x.co`);await p.waitForTimeout(3000);ok('otra cuenta no recibe mascotas ajenas',(await cloud(uid2)).length===0,String((await cloud(uid2)).length));ok('sin errores (cuenta)',!p.errs.length,p.errs[0]);
})(),
(async()=>{ // cuenta existente con 7: tope 8
 const q=await open(b,E,[]);await go(q,'inicio',E);const e=`c${T}@x.co`;const uid=await q.evaluate(e=>__t.up(e),e);
 for(let i=0;i<7;i++)await fetch(`http://127.0.0.1:8085/v1/projects/demo-nutripet/databases/(default)/documents/users/${uid}/pets/n${i}`,{method:'PATCH',headers:{Authorization:'Bearer owner','content-type':'application/json'},body:J({fields:{name:{stringValue:'n'+i},type:{stringValue:'dog'},breedId:{stringValue:''},weightKg:{integerValue:9},ageMonths:{integerValue:36},stage:{stringValue:'adult'}}})});
 const p=await open(b,E,[pet('G1'),pet('G2')]);await go(p,'inicio',E);await p.evaluate(e=>__t.in(e),e);await p.waitForTimeout(3500);
 const n=(await cloud(uid)).length;ok('tope de 8 respetado y las de la nube siguen',n===8,String(n));
 ok('la que no cupo queda guardada',await p.evaluate(()=>Object.entries(localStorage).some(([k,v])=>k.includes('guest_claim')&&v.includes('G2'))));
})(),
(async()=>{ // edad
 const p=await open(b,D,[pet('Luna',{birthDate:'2023-06-10'})]);await go(p,'porciones',D);await p.getByText('Sus datos',{exact:true}).first().click();await p.waitForTimeout(500);
 const d=p.locator('input[type=date]').first();ok('fecha editable',await d.isEnabled());await p.locator('#calculator-biometrics-box').screenshot({path:S+'/edad.png'}).catch(()=>{});
 await d.fill('2026-09-01');await p.waitForTimeout(700);let x=await p.evaluate(()=>JSON.parse(localStorage.nutripet_local_pets_v2)[0]);ok('cambia edad y etapa',x.stage==='puppy_kitten'&&x.ageMonths===3,J([x.ageMonths,x.stage]));
 await d.fill('2031-01-01');await d.blur();x=await p.evaluate(()=>JSON.parse(localStorage.nutripet_local_pets_v2)[0]);ok('fecha futura rechazada',x.birthDate==='2026-09-01');
 await p.getByText('No sé la fecha').click();await p.waitForTimeout(600);await p.getByLabel('Edad',{exact:true}).selectOption('84');await p.waitForTimeout(600);x=await p.evaluate(()=>JSON.parse(localStorage.nutripet_local_pets_v2)[0]);ok('edad aproximada',x.ageMonths===84&&x.stage==='senior'&&!x.birthDate,J([x.ageMonths,x.stage,x.birthDate]));
 ok('sin errores (edad)',!p.errs.length,p.errs[0]);
})(),
...[['gato',pet('Mia',{type:'cat',breedId:'cat_european_mixed',weightKg:4}),3],['cachorro 3m',pet('Bebe',{ageMonths:3,stage:'puppy_kitten',birthDate:'',breedId:'',neutered:false,weightKg:4}),4],['perro',pet('Rex'),2]].map(async([n,x,m])=>{
 const p=await open(b,D,[x]);await go(p,'rutina',D);const rs=await p.evaluate(id=>JSON.parse(localStorage['nutripet_routines_'+id]||'null'),x.id);ok(n+' comidas',rs&&rs.filter(r=>r.type==='food').length===m,rs?rs.map(r=>r.time+' '+r.type).join(' | '):'url '+p.url());
 if(n==='gato'){await p.screenshot({path:S+'/gato.png'});await p.evaluate(()=>{const k='nutripet_routines_Mia';localStorage[k]=JSON.stringify(JSON.parse(localStorage[k]).filter(r=>r.id!=='meal-2'))});await go(p,'rutina',D);const bt=p.getByText('Agregar las que faltan');ok('aviso en horario viejo',await bt.count()===1);await p.screenshot({path:S+'/gato-aviso.png'});await bt.click();await p.waitForTimeout(400);ok('aviso resuelto',await bt.count()===0)}
}),
(async()=>{ // barf y mestizo
 const p=await open(b,D,[pet('Rex')]);await go(p,'porciones',D);await p.getByText('Solo cruda (BARF)').click();await p.waitForTimeout(500);const a=(await p.locator('#print-pet-sheet').innerText()).match(/Total del día: (\d+)/);await go(p,'recetas',D);const t=await p.locator('main').innerText();const all=[...t.matchAll(/(\d+)\s*g/g)].map(m=>m[1]);ok('invitado: Recetas con candado',/Desbloquea/.test(t));await p.screenshot({path:S+'/rec.png',fullPage:true});
 for(const [w,exp,age] of [['30','dog_mixed_large','36'],['5','dog_mixed_small','36'],['5','','4']]){const q=await open(b,D,[]);await go(q,'inicio',D);await q.evaluate(()=>window.dispatchEvent(new CustomEvent('nutripet_open_add_pet',{detail:{type:'dog'}})));await q.waitForTimeout(500);const f=q.locator('form',{has:q.locator('#new-pet-age')});await f.locator('input[type=text]').first().fill('Nuevo');await f.locator('input[type=number],input[inputmode=decimal]').first().fill(w);await q.locator('#new-pet-age').selectOption(age);await f.getByRole('button',{name:'Solo croquetas'}).click();await f.locator('button[type=submit]').click();await q.waitForTimeout(900);const y=await q.evaluate(()=>JSON.parse(localStorage.nutripet_local_pets_v2||'[]')[0]);ok(`mestizo ${w}kg/${age}m`,y&&y.breedId===exp,y&&y.breedId);if(!exp){await go(q,'porciones',D);ok('se lee Mestizo',(await q.locator('main').innerText()).includes('Mestizo / Criollo'))}}
})()
].map((x,i)=>x.catch(e=>{bad++;console.log('ERROR',i,e.message.slice(0,300))})));
console.log('fallas',bad);await b.close()})()
