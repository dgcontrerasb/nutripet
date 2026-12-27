const src=require('fs').readFileSync(__dirname+'/m1.cjs','utf8').split('(async()=>{const b=await chromium')[0];eval(src.replace(/const /g,'var ').replace(/let /g,'var '));
const plan=(tier,d)=>({success:true,isPro:true,daysRemaining:d,subscription:{tier,status:'active',planName:'x',validUntil:new Date(Date.now()+d*864e5).toISOString()}});
(async()=>{const b=await chromium.launch();const T=Date.now();
await Promise.all([['prueba','trial',9,'es',390],['pago','pro_monthly',20,'es',390],['pagoPC','pro_annual',300,'es',1440],['paidEN','pro_monthly',20,'en',390]].map(async([n,t,d,l,w])=>{try{
const cat=n==='pago';const p=await open(b,5101,[pet('Rex',cat?{type:'cat',breedId:'cat_european_mixed',weightKg:4}:{})]);await p.setViewportSize({width:w,height:900});await p.route('**/api/initialize-trial',r=>r.fulfill({json:plan(t,d)}));
const pre=l==='en'?'en/':'';await go(p,pre+(l==='en'?'home':'inicio'),5101);await p.evaluate(e=>__t.up(e),`${n}${T}@x.co`);await p.waitForTimeout(2500);
const chk=async w=>{const x=await p.evaluate(()=>document.body.innerText);const m=x.match(/.*\bPRO\b.*/gi);ok(`${n} sin PRO en ${w}`,!m,m&&m.join(' / ').slice(0,200))};
await chk('inicio');const hdr=await p.locator('header').first().innerText();console.log('   ',n,'cabecera:',hdr.replace(/\n/g,' '));await p.screenshot({path:`${S}/plan-${n}.png`});
const kc=async()=>+((await p.locator('#print-pet-sheet').innerText()).match(/(?:Total del día|Daily total): ([\d.]+)/)||[])[1];
await go(p,pre+(l==='en'?'portions':'porciones'),5101);const kib=await kc();await p.getByRole('button',{name:/\(BARF\)/}).click();await p.waitForTimeout(500);const barf=await kc();await chk('porciones');
await go(p,pre+(l==='en'?'recipes':'recetas'),5101);const r=await p.locator('main').innerText();console.log('   ',n,'croq',kib,'barf',barf);
await p.screenshot({path:`${S}/rec-${n}.png`,fullPage:true});
const nums=[...r.matchAll(/([\d.]+)\s*(?:g|oz)\b/g)].map(m=>+m[1]);ok(n+' receta usa el total BARF',nums.includes(barf),nums.slice(0,14).join());
const over=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(n+' sin desborde',over<=0,String(over));ok(n+' sin errores',!p.errs.length,p.errs[0]);
}catch(e){bad++;console.log('ERROR',n,e.message.slice(0,200))}}));console.log('fallas',bad);await b.close()})()
