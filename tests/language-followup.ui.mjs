/* Audit regressions: explicit expected labels (independent of catalogue membership),
 * ITSM administration, accessible scales, workspace context and SST journey outcomes.
 * Synthetic data only. External traffic and Firebase are stubbed. Not a backend RBAC test. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
const PW=process.env.PW||'playwright';
const {chromium}=await import(PW.endsWith('.mjs')?PW:PW+'/index.mjs');
const BASE=process.env.BASE||'http://localhost:8766';
const SHOTS=process.env.SHOTS||path.join(os.tmpdir(),'cm-language-followup');
fs.mkdirSync(SHOTS,{recursive:true});
const SDK=fs.readFileSync(new URL('./mock-firebase.js',import.meta.url),'utf8')+`
const fb=window.firebase;fb.SDK_VERSION='13.4.0';fb.apps.length=0;fb.apps.push({name:'[DEFAULT]',auth:()=>fb.auth()});
const db=fb.database(),raw=db.ref.bind(db);db.ref=p=>{const r=raw(p);for(const n of ['orderByKey','orderByChild','limitToLast','limitToFirst','startAt','endAt','equalTo'])if(!r[n])r[n]=()=>r;return r};
export const firebase=fb;export const sdk={getAuth:()=>({}),isSignInWithEmailLink:()=>false,GoogleAuthProvider:function(){},OAuthProvider:function(){}};export function getApp(){return {}};`;
const MAIL='admin@cm.test',KEY='admin@cm,test';
const SEED={admins:{},workspaces:{w:{info:{name:'Salvar',owner:KEY,ownerEmail:MAIL},boards:{b1:{title:'Salvar',template:'blank'}},itsm:{c:{title:'Salvar'}}},w2:{info:{name:'Tenant B workspace',owner:KEY,ownerEmail:MAIL}}},userWorkspaces:{[KEY]:{w:{name:'Salvar',owner:true},w2:{name:'Tenant B workspace',owner:true}}},orgs:{a:{info:{name:'Tenant A',adminWs:'w',plan:'team'},admins:{[KEY]:'owner'},workspaces:{w:{name:'Salvar'}}},b:{info:{name:'Tenant B',adminWs:'w2',plan:'team'},admins:{[KEY]:'owner'},workspaces:{w2:{name:'Tenant B workspace'}}}},userOrgs:{[KEY]:{a:true,b:true}},itsm:{c:{info:{title:'Salvar',ws:'w',createdBy:MAIL}}},boards:{b1:{info:{title:'Salvar',ws:'w',template:'blank',createdBy:MAIL},data:{meta:{template:'blank-v1'},stickies:{s:{id:'s',type:'sticky',x:10,y:10,w:190,h:130,text:'Nova mudança',color:'#F2D585',z:1}}}}},entitlements:{ws:{w:{sst:{on:true},itsm:{on:true}}}}};
const words={pt:{priority:'P3 · Média',retro:'Retrospectiva',you:'(você)'},'pt-pt':{priority:'P3 · Média',retro:'Retrospectiva',you:'(utilizador atual)'},en:{priority:'P3 · Medium',retro:'Retrospective',you:'(you)'},es:{priority:'P3 · Media',retro:'Retrospectiva',you:'(tú)'}};
const browser=await chromium.launch();let runs=0;
try {for(const [lang,expected] of Object.entries(words))for(const width of [1280,390]){
 const ctx=await browser.newContext({viewport:{width,height:720},serviceWorkers:'block',acceptDownloads:true});
 await ctx.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/,r=>r.fulfill({status:204,body:''}));
 await ctx.route(/\/assets\/js\/mfa\/sdk\.mjs/,r=>r.fulfill({contentType:'text/javascript',body:SDK}));
 await ctx.addInitScript(({seed,mail,lang})=>{if(!localStorage.getItem('mockdb'))localStorage.setItem('mockdb',JSON.stringify(seed));localStorage.setItem('mockuser',mail);localStorage.setItem('cmcollab:lang',lang);localStorage.setItem('cmcollab:itsm:help','1');localStorage.setItem('cmcollab:onboarded3','1');}, {seed:SEED,mail:MAIL,lang});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(BASE+'/itsm/?id=c&lang='+lang);await p.locator('.it-tabs').waitFor();
 if(await p.getByRole('dialog').count())await p.getByRole('dialog').locator('[data-close]').click();
 await p.locator('.it-tabs [data-v=settings]').click();
 const admin=p.locator('[data-adm]');assert.equal(await admin.count(),10);
 for(let i=0;i<10;i++){
  await admin.nth(i).click();const section=await admin.nth(i).getAttribute('data-adm');
  if(section==='sla')await p.getByRole('rowheader',{name:expected.priority,exact:true}).waitFor();
  if(section==='excel'){
   const text=await p.locator('body').innerText();
   if(lang==='es')assert.ok(text.includes('Antes de guardar, te mostramos qué cambiará.'));
   if(lang==='en')assert.ok(text.includes('Before saving, we show you what will change.'));
   if(['en','es'].includes(lang))assert.ok(!text.includes('Antes de gravar, mostramos'));
   for(const name of ['Áreas','SLA Incidentes','SLA SOC','Calendários','Usuários'])await p.locator('code').getByText(name,{exact:true}).waitFor();
  }
 }
 await p.goto(BASE+'/feedback/?lang='+lang);await p.locator('.fb-form').waitFor();
 const groups=p.getByRole('radiogroup');assert.equal(await groups.count(),3);
 for(let i=0;i<3;i++){assert.ok((await groups.nth(i).getAttribute('aria-label')).length>15);const id=await groups.nth(i).getAttribute('aria-describedby');assert.ok((await p.locator('#'+id).innerText()).length>10);}
 await groups.nth(0).locator('input').first().focus();await p.keyboard.press('ArrowRight');assert.equal(await groups.nth(0).locator('input:checked').inputValue(),'2');
 await p.goto(BASE+'/board/?id=b1&lang='+lang);await p.locator('.txt').filter({hasText:'Nova mudança'}).waitFor();
 assert.ok((await p.locator('.av[title]').allTextContents()).length>0);
 assert.ok((await p.locator('.av[title]').evaluateAll(es=>es.map(e=>e.title))).some(t=>t.endsWith(expected.you)));
 await p.locator('#tbTemplates').click();await p.locator('[data-kit=retro]').waitFor();
 assert.equal(await p.locator('[data-kit=retro] b').innerText(),expected.retro);
 assert.equal(await p.locator('.txt').filter({hasText:'Nova mudança'}).innerText(),'Nova mudança');
 await p.goto(BASE+'/admin/?lang='+lang+'#ws-w2');await p.locator('#admCompany').waitFor();
 assert.equal(await p.locator('#admCompany').inputValue(),'b');
 assert.equal(await p.locator('[data-pane=ws]').isVisible(),true);
 assert.equal(await p.locator('#wsd-w2').getAttribute('open'),'');
 assert.ok((await p.locator('.userbar').innerText()).includes('Tenant B'));
 await p.locator('#admCompany').selectOption('a');assert.ok((await p.locator('.userbar').innerText()).includes('Tenant A'));
 await p.goto(BASE+'/admin/?lang='+lang+'#ws-not-authorised');await p.waitForFunction(()=>document.querySelector('#admCompany')?.value==='');assert.ok(!(await p.locator('.userbar').innerText()).includes('Tenant A'));
 await p.goto(BASE+'/sst/?ws=w&lang='+lang);await p.locator('#stNew').waitFor();
 await p.locator('#stJg').click();assert.equal(await p.locator('#cmJg').evaluate(e=>getComputedStyle(e).position),'relative');
 await p.screenshot({path:path.join(SHOTS,'sst-help-'+lang+'-'+width+'.png')});
 await p.locator('#stNew').click();await p.locator('.pl-modal').waitFor();await p.locator('.pl-modal [data-close]').first().click();
 await p.locator('#stTabs [data-v=due]').click();assert.equal(await p.locator('#cmJg li[data-i="6"]').getAttribute('class'),'');
 const emptyDownload=p.waitForEvent('download');await p.locator('#dCsv').click();await emptyDownload;
 assert.ok(!(await p.locator('#cmJg li[data-i="6"]').getAttribute('class')).includes('ok'));
 await p.evaluate(()=>{const db=JSON.parse(localStorage.getItem('mockdb'));db.sst={w:{people:{p1:{name:'Pessoa fictícia',reg:'TEST-01',active:true,exams:{e1:{kind:'periodic',date:'2020-01-01',months:12}}}}}};localStorage.setItem('mockdb',JSON.stringify(db));});
 await p.reload();await p.locator('#stTabs [data-v=due]').click();const download=p.waitForEvent('download');await p.locator('#dCsv').click();await download;
 assert.ok((await p.locator('#cmJg li[data-i="6"]').getAttribute('class')).includes('ok'));
 await p.reload();await p.locator('#stNew').waitFor();assert.ok((await p.locator('#cmJg li[data-i="6"]').getAttribute('class')).includes('ok'));
 await p.locator('#stJg').click();await p.locator('#cmJg [data-close]').click();assert.equal(await p.locator('#stJg').evaluate(e=>e===document.activeElement),true);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'SST horizontal overflow '+width);
 await p.screenshot({path:path.join(SHOTS,'sst-'+lang+'-'+width+'.png')});
 assert.deepEqual(errors,[]);await ctx.close();runs++;console.log('PASS '+lang+' '+width+'px · 10 ITSM settings, scales, templates, company context, SST outcomes');
}console.log(runs+'/8 audit regression combinations passed');}finally{await browser.close();}
