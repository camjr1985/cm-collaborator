import fs from "node:fs";
const { chromium } = await import(process.env.PW||"playwright");
const T=new URL("./", import.meta.url).pathname, S=process.env.SHOTS||"/tmp/admin-shots"; fs.mkdirSync(S,{recursive:true});
const MOCK=fs.readFileSync(T+"mock-firebase.js","utf8");
const src=fs.readFileSync(T+"site-root.ui.mjs","utf8"); const STUB=MOCK+src.split("const SDK_STUB = MOCK + `")[1].split("`;")[0];
const key=e=>e.toLowerCase().replace(/\./g,",");const ADMIN="admin@cm.test", AK=key(ADMIN);
const m=(e,n,x)=>({email:e,name:n,role:"editor",expires:x||null});
const W=(name,org,group,mem,b=1)=>({info:{name,owner:AK,ownerEmail:ADMIN,org,orgName:org?"Digital Agil":null,group},members:mem,boards:b?{["b"+name.length]:{title:"Q"}}:{},plannings:{}});
const SEED={admins:{[AK]:true},
 orgs:{da:{info:{name:"Digital Agil",plan:"team",seats:10,adminWs:"w1"},areas:{c1:{name:"Comercial",order:3}},admins:{[AK]:"owner"},workspaces:{w1:{name:"a"},w2:{name:"b"},w3:{name:"c"},w4:{name:"d"}}}},
 workspaces:{w1:W("Mentoring - Valdir Dias","da","Mentoring",{[key("v@x.com")]:m("v@x.com","Valdir")}),w2:W("Management 5.0 - Equipe 1","da","Mentoring",{}),w3:W("Central de teste ITSM","da","Testes ITSM",{[key("v@x.com")]:m("v@x.com","Valdir",Date.now()-1e8)}),w4:W("Artigos – Digital Agile","da","",{}),g1:{info:{name:"Design & UX – Beta test",owner:key("m@o.com"),ownerEmail:"m@o.com"},members:{[key("m@o.com")]:m("m@o.com","Marcos")},boards:{bb:{}}}}};
const b=await chromium.launch(); let fails=0;
for(const [w,l] of (process.env.ONLY?[[1280,process.env.ONLY]]:[[1440,"pt"],[390,"pt"],[1280,"es"]])){
 const ctx=await b.newContext({viewport:{width:w,height:900}});
 await ctx.route(/gstatic\.com\/firebasejs\//,r=>r.fulfill({contentType:"text/javascript",body:""}));
 await ctx.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat\.js/,r=>r.fulfill({contentType:"text/javascript",body:MOCK}));
 await ctx.route(/^https?:\/\/(?!localhost)/,r=>r.fulfill({status:204,body:""}));
 await ctx.route(/\/assets\/js\/mfa\/sdk\.mjs/,r=>r.fulfill({contentType:"text/javascript",body:STUB}));
 await ctx.addInitScript(([u,s,l])=>{if(!sessionStorage.getItem("x")){localStorage.clear();localStorage.setItem("mockdb",JSON.stringify(s));sessionStorage.setItem("x",1)}localStorage.setItem("mockuser",u);localStorage.setItem("cmcollab:lang",l);},[ADMIN,SEED,l]);
 const p=await ctx.newPage(); const errs=[]; p.on("pageerror",e=>errs.push(e.message)); p.on("console",x=>{if(x.type()==="error")errs.push(x.text())});
 await p.goto("http://localhost:8766/admin/#empresas"); await p.waitForTimeout(2500);
 const first=await p.evaluate(()=>document.querySelector(".adm-nav [data-sec]")?.dataset.sec);
 const listRows=await p.evaluate(()=>document.querySelectorAll('[data-pane="orgs"] tr.org-row').length);
 await p.fill("#orgQ","Valdir"); await p.waitForTimeout(300); const searchRows=await p.evaluate(()=>document.querySelectorAll('[data-pane="orgs"] tr.org-row').length); await p.fill("#orgQ",""); await p.waitForTimeout(300);
 await p.screenshot({path:`${S}/list-${w}-${l}.png`,fullPage:true});
 await p.click('[data-oexp="da"]'); await p.waitForTimeout(400);
 const tree=await p.evaluate(()=>({ws:document.querySelectorAll('[data-pane="orgs"] .tr-ws').length, areas:[...document.querySelectorAll('[data-pane="orgs"] .tr-area b')].map(x=>x.innerText)}));
 await p.screenshot({path:`${S}/tree-${w}-${l}.png`,fullPage:true});
 await p.click('[data-pane="orgs"] .tr-foot [data-areanew]'); await p.waitForTimeout(200); await p.fill('#fmDlg [name="name"]',"Vendas"); await p.click('#fmDlg button.primary'); await p.waitForTimeout(600);
 const areaMade=await p.evaluate(()=>Object.values(JSON.parse(localStorage.mockdb).orgs.da.areas||{}).some(a=>a.name==="Vendas"));
 await p.click('[data-pane="orgs"] tr[data-oopen="da"] .org-nm'); await p.waitForTimeout(600);
 const info=await p.evaluate(()=>({grp:[...document.querySelectorAll('[data-pane="orgs"] .grp-row th')].map(x=>x.innerText.replace(/\s+/g," ")), tabs:document.querySelectorAll("[data-otab]").length}));
 await p.screenshot({path:`${S}/org-${w}-${l}.png`,fullPage:true});
 await p.click('[data-pane="orgs"] [data-achip="Mentoring"]'); await p.waitForTimeout(300);
 const filt=await p.evaluate(()=>document.querySelectorAll('[data-pane="orgs"] tr[data-wsrow]').length);
 await p.click('[data-pane="orgs"] [data-achip=""]'); await p.waitForTimeout(300);
 await p.click('[data-pane="orgs"] [data-areamenu="Mentoring"]'); await p.waitForTimeout(200);
 await p.click('#kbMenu [data-kbi="1"]'); await p.waitForTimeout(200); await p.fill('#fmDlg [name="emails"]',"n@x.com"); await p.click('#fmDlg button.primary'); await p.waitForTimeout(700);
 const areaAcc=await p.evaluate(()=>{const d=JSON.parse(localStorage.mockdb).workspaces;return !!(d.w1.members["n@x,com"]&&d.w2.members["n@x,com"])&&!d.w3.members["n@x,com"];});
 // inline rename via kebab
 await p.click('[data-pane="orgs"] [data-wsmenu="w2"]'); await p.waitForTimeout(200);
 await p.screenshot({path:`${S}/menu-${w}-${l}.png`});
 await p.click('#kbMenu [data-kbi="4"]'); await p.waitForTimeout(200);
 await p.fill('[data-wsname="w2"] input',"Equipe 1 renomeada"); await p.keyboard.press("Enter"); await p.waitForTimeout(600);
 const renamed=await p.evaluate(()=>JSON.parse(localStorage.mockdb).workspaces.w2.info.name);
 // people tab: give access via select
 await p.click('[data-otab="people"]'); await p.waitForTimeout(400);
 await p.screenshot({path:`${S}/people-${w}-${l}.png`,fullPage:true});
 await p.selectOption('[data-pgive="v@x,com"]',"w2"); await p.waitForTimeout(600);
 const granted=await p.evaluate(()=>!!JSON.parse(localStorage.mockdb).workspaces.w2.members["v@x,com"]);
 await p.click('[data-otab="ws"]'); await p.waitForTimeout(300);
 await p.click('[data-pane="orgs"] [data-wsmenu="w4"]'); await p.waitForTimeout(200);
 await p.click('#kbMenu .danger-t'); await p.waitForTimeout(300);
 const dlg=await p.evaluate(()=>document.querySelector("#cfDlg")?.innerText.replace(/\s+/g," "));
 await p.click('#cfDlg [data-cf="1"]'); await p.waitForTimeout(700);
 const db=await p.evaluate(()=>JSON.parse(localStorage.mockdb)); const deleted=!db.workspaces.w4 && !(db.orgs.da.workspaces||{}).w4;
 await p.click('[data-oback]'); await p.waitForTimeout(300); await p.click('[data-pane="orgs"] tr[data-oopen="~global"]'); await p.waitForTimeout(400);
 const glob=await p.evaluate(()=>document.querySelectorAll('[data-pane="orgs"] tr[data-wsrow]').length);
 await p.screenshot({path:`${S}/global-${w}-${l}.png`,fullPage:true});
 const ok= tree.ws===4 && tree.areas.includes("Comercial") && areaMade && areaAcc && first==="orgs" && listRows===2 && searchRows===1 && filt===2 && renamed==="Equipe 1 renomeada" && granted && deleted && glob===1;
 const hs=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
 console.log(w,l,JSON.stringify({ok,tree,areaMade,areaAcc,first,listRows,searchRows,info,filt,renamed,granted,dlg:dlg&&dlg.slice(0,90),deleted,glob,hs,errs:errs.slice(0,3)}));
 if(!ok||errs.length||hs[0]>hs[1]+1) fails++;
 await ctx.close();}
await b.close(); console.log(fails?"FAIL "+fails:"OK");
