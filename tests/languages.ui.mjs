/* Four-locale regression using synthetic data and a Firebase mock, with all external traffic blocked.
 * BASE=http://localhost:8766 PW=playwright node tests/languages.ui.mjs */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {untranslatedSourceLabels} from './mixed-language.mjs';
const PW=process.env.PW||'playwright';
const {chromium,devices}=await import(PW.endsWith('.mjs')?PW:PW+'/index.mjs');
const BASE=process.env.BASE||'http://localhost:8766';
const MOCK=fs.readFileSync(new URL('./mock-firebase.js',import.meta.url),'utf8');
const catalogueSource=fs.readFileSync(new URL('../assets/js/i18n-ui.js',import.meta.url),'utf8').replace(/\r\n/g,'\n');
const catalogue=JSON.parse(catalogueSource.split('  const C = ')[1].split(';\n  window.CM_PTPT = ')[0]);
const unchangedTokens=new Set(['Salvar','Nova mudança','SLA Incidentes','SLA SOC','Áreas','Calendários','Usuários']); // fixtures + documented import schema
async function assertNoKnownMixedText(page,lang){
 if(!['en','es'].includes(lang))return;
 const words=await page.locator('body').evaluate(el=>{const out=[],w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))if(!n.parentElement.closest('script,style,pre,code,[data-lang-switch]')&&n.parentElement.getClientRects().length)out.push(n.nodeValue.trim());return out;});
 const attributes=await page.locator('[aria-label],[placeholder],[title]').evaluateAll(es=>es.filter(e=>e.getClientRects().length&&!e.closest('code,pre,[data-lang-switch]')).flatMap(e=>['aria-label','placeholder','title'].map(a=>e.getAttribute(a)).filter(Boolean)));
 const bad=untranslatedSourceLabels(words.concat(attributes),catalogue,lang,unchangedTokens);
 assert.deepEqual(bad,[],lang+' untranslated source literals in '+page.url());
}
const SDK=MOCK+`const fb=window.firebase;fb.SDK_VERSION='13.4.0';fb.apps.length=0;fb.apps.push({name:'[DEFAULT]',auth:()=>fb.auth()});
const db=fb.database(),raw=db.ref.bind(db);db.ref=p=>{const r=raw(p);for(const n of ['orderByKey','orderByChild','limitToLast','limitToFirst','startAt','endAt','equalTo'])if(!r[n])r[n]=()=>r;return r};
export const firebase=fb;export const sdk={getAuth:()=>({}),isSignInWithEmailLink:()=>false,GoogleAuthProvider:function(){},OAuthProvider:function(){},signInWithPopup:()=>Promise.reject(Error('mock'))};export function getApp(){return {}};`;
const MAIL='admin@cm.test',KEY='admin@cm,test';
const SEED={admins:{},workspaces:{w:{info:{name:'Salvar',owner:KEY,ownerEmail:MAIL,area:'general'},members:{},boards:{b1:{title:'Salvar',template:'blank'}},plannings:{p:{title:'Salvar',method:'kanban'}},itsm:{c:{title:'Salvar'}}}},userWorkspaces:{[KEY]:{w:{name:'Salvar',owner:true}}},boards:{b1:{info:{title:'Salvar',ws:'w',template:'blank',createdBy:MAIL},data:{meta:{template:'blank-v1'},stickies:{s:{id:'s',type:'sticky',x:10,y:10,w:190,h:130,text:'Nova mudança',color:'#F2D585',z:1}}}}},planning:{p:{info:{title:'Salvar',ws:'w',method:'kanban',createdBy:MAIL}}},itsm:{c:{info:{title:'Salvar',ws:'w',owner:KEY,createdBy:MAIL}}},orgs:{o:{info:{name:'Salvar',adminWs:'w',plan:'team'},admins:{[KEY]:'owner'},workspaces:{w:{name:'Salvar'}},settings:{}}},userOrgs:{[KEY]:{o:true}},entitlements:{ws:{w:{itsm:{on:true},sst:{on:true},game:{on:true}}}}};
const langNames={pt:{queue:'Fila',new:'Novo',change:'Nova mudança',report:'Relatórios',exec:'Executivo',settings:'Administração'},'pt-pt':{queue:'Fila',new:'Novo',change:'Nova alteração',report:'Relatórios',exec:'Executivo',settings:'Administração'},en:{queue:'Queue',new:'New',change:'New change',report:'Reports',exec:'Executive',settings:'Administration'},es:{queue:'Cola',new:'Nuevo',change:'Nuevo cambio',report:'Informes',exec:'Ejecutivo',settings:'Administración'}};
const browser=await chromium.launch();let count=0;
try{for(const lang of Object.keys(langNames)){
 const ctx=await browser.newContext({viewport:{width:1366,height:860},serviceWorkers:'block'});
 await ctx.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/,r=>r.fulfill({status:204,body:''}));
 await ctx.route(/\/assets\/js\/mfa\/sdk\.mjs/,r=>r.fulfill({contentType:'text/javascript',body:SDK}));
 await ctx.addInitScript(({seed,mail,lang})=>{if(!localStorage.getItem('mockdb'))localStorage.setItem('mockdb',JSON.stringify(seed));localStorage.setItem('mockuser',mail);localStorage.setItem('cmcollab:lang',lang);localStorage.setItem('cmcollab:itsm:help','1');}, {seed:SEED,mail:MAIL,lang});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));const names=langNames[lang];
 await p.goto(BASE+'/itsm/?id=c&lang='+lang);await p.getByRole('heading',{name:'Salvar',exact:true}).waitFor();
 // Help may be shown on a fresh context. Dismiss without altering test data.
 const help=p.getByRole('dialog');if(await help.count()){const buttons=help.getByRole('button');await buttons.last().click();}
 await p.getByRole('button',{name:names.queue,exact:true}).waitFor();
 if(lang==='es')await p.getByRole('searchbox',{name:'Buscar por clave, título o solicitante',exact:true}).waitFor();
 assert.equal(await p.locator('h1').innerText(),'Salvar','user title must not be translated');
 assert.equal(await p.locator('[data-lang-switch] button').count(),4,'language picker must be reachable inside ITSM');
 const sections=await p.locator('nav.it-tabs button').count();
 assert.ok(sections >= 14); for(let i=0;i<sections;i++){await p.locator('nav.it-tabs button').nth(i).click();await p.locator('main').waitFor();await assertNoKnownMixedText(p,lang);}
 // Full title, with locale-specific grammatical gender.
 await p.getByRole('button',{name:names.new,exact:true}).click();
 await p.getByText(lang==='en'?'Change':lang==='es'?'Cambio':lang==='pt-pt'?'Alteração':'Mudança',{exact:true}).last().click();
 await p.getByRole('heading',{name:names.change,exact:true}).waitFor();
 await p.goto(BASE+'/planning/?id=p&lang='+lang);await p.getByRole('heading',{name:'Salvar',exact:true}).waitFor();
 await p.getByRole('button',{name:names.report,exact:true}).click();await p.getByRole('heading',{name:names.exec,exact:true}).waitFor();
 if(lang==='es'){const body=await p.locator('body').innerText();assert.ok(!/Visão executiva|Cycle time \(média\)|Vazão ·|Bloqueados agora|Sem subníveis/.test(body));}
 await p.goto(BASE+'/board/?id=b1&lang='+lang);await p.locator('.txt').filter({hasText:'Nova mudança'}).waitFor();assert.equal(await p.locator('.txt').filter({hasText:'Nova mudança'}).innerText(),'Nova mudança');
 await p.goto(BASE+'/admin/?lang='+lang);await p.locator('main h1').waitFor();await p.getByRole('button',{name:lang==='en'?'Company':lang==='es'?'Empresa':'Empresa',exact:true}).click();
 if(lang==='es'){await p.locator('[data-otab="settings"]').click();await p.getByRole('heading',{name:'Configuración de la empresa',exact:true}).waitFor();assert.ok(!/Admin da empresa|Salvar configurações|Buscar pessoa/.test(await p.locator('body').innerText()));}
 await p.goto(BASE+'/sst/?ws=w&lang='+lang);await p.locator('h1').filter({hasText:'Salvar'}).waitFor();
 if(lang==='es')assert.ok(!/Comece por um template/.test(await p.locator('body').innerText()));
 for(const [url,heading]of [
  ['/itsm/agente.html',{en:'Agent and integration installation guide',es:'Guía de instalación del agente y las integraciones',pt:'Guia de instalação do agente e das integrações','pt-pt':'Guia de instalação do agente e das integrações'}],
  ['/beta/ativar-avisos.html',{en:'Enable new sign-up notifications',es:'Activar avisos de nuevas inscripciones',pt:'Ativar avisos de novas inscrições','pt-pt':'Ativar avisos de novas inscrições'}]
 ]){await p.goto(BASE+url+'?lang='+lang);await p.getByRole('heading',{name:heading[lang],exact:true}).waitFor();await assertNoKnownMixedText(p,lang);}
 assert.deepEqual(errors,[],lang+' page errors');count++;console.log('PASS '+lang+' · ITSM, Planning, board, administration, SST; protected user content');
 await ctx.close();
}
console.log('Four-locale functional regression: '+count+'/4 passed');}finally{await browser.close();}
