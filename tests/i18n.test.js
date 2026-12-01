/* Regression: locale routing, static HTML safety, grammatical titles and legacy CSV contracts. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..');
test('mixed-language guard catches new Portuguese phrases outside the catalogue',async()=>{
 const {untranslatedSourceLabels}=await import('./mixed-language.mjs');
 const unknown='Antes de gravar, mostramos uma mensagem nova.';
 assert.deepEqual(untranslatedSourceLabels([unknown],{},'es'),[unknown]);
 assert.deepEqual(untranslatedSourceLabels(['Salvar','SLA Incidentes'],{},'en',new Set(['Salvar','SLA Incidentes'])),[]);
 assert.deepEqual(untranslatedSourceLabels(['Register the employees'],{},'en'),[]);
});
function load(locale){const doc={documentElement:{},readyState:'loading',addEventListener(){}};
 const w={};const c={window:w,document:doc,navigator:{language:'en'},location:{search:'?lang='+locale},localStorage:{getItem(){return null;},setItem(){}},URLSearchParams,URL};
 vm.createContext(c);for(const f of ['i18n-es.js','i18n-ui.js','i18n.js','itsm-core.js'])vm.runInContext(fs.readFileSync(path.join(root,'assets/js',f),'utf8'),c);return c;}
test('ITSM respects all four choices and keeps workflow identifiers invariant',()=>{
 const expected={en:['New','Request','Change'],es:['Nuevo','Solicitud','Cambio'],pt:['Novo','Requisição','Mudança'],'pt-pt':['Novo','Pedido','Alteração']};
 for(const [locale,labels]of Object.entries(expected)){const c=load(locale),w=c.window,I=w.ITSM;
 assert.equal(I.status('incident','new').name,labels[0]);assert.equal(I.KINDS.request.name,labels[1]);assert.equal(I.KINDS.change.name,labels[2]);
 assert.equal(I.status('incident','new').id,'new');assert.equal(I.priority('medium','high'),'P2');assert.equal(c.document.documentElement.lang,locale==='pt'?'pt-BR':locale==='pt-pt'?'pt-PT':locale);
 }
});
test('Spanish reports and administration no longer fall back to Portuguese',()=>{
 const w=load('es').window;
 assert.equal(w.MBL('Cycle time (avg)','Cycle time (média)'),'Tiempo de ciclo medio');
 assert.equal(w.MBL('Find a person or workspace','Buscar pessoa ou workspace'),'Buscar persona o espacio de trabajo');
 assert.equal(w.MBL('Watch the presentation of','Ver a apresentação de'),'Ver la presentación de');
 assert.equal(w.MBL('A future missing message','Uma mensagem em falta'),'A future missing message');
});
test('every literal L/LL message in the shared modules has an explicit Spanish entry',()=>{
 const w=load('es').window,missing=[];
 for(const name of fs.readdirSync(path.join(root,'assets/js')).filter(n=>n.endsWith('.js')&&!/^(game|i18n)/.test(n))){
  const src=fs.readFileSync(path.join(root,'assets/js',name),'utf8');
  for(const m of src.matchAll(/\b(?:L|LL)\(\s*("(?:\\.|[^"\\])*")\s*,/g)){
   const key=JSON.parse(m[1]);if(!Object.hasOwn(w.MB_ES,key))missing.push(name+': '+key);
  }
 }
 assert.deepEqual(missing,[]);
});
test('PT-PT uses reviewed phrases before vocabulary replacement; PT-BR grammar is corrected',()=>{
 const pp=load('pt-pt').window,br=load('pt').window;
 assert.equal(pp.MBL('Register the employees','Cadastre os colaboradores'),'Registe os colaboradores');
 assert.equal(pp.MBt('Fit board (Shift+1)'),'Ajustar ao ecrã (Shift+1)');
 assert.equal(br.MBt('Fit board (Shift+1)'),'Ajustar à tela (Shift+1)');
 assert.equal(pp.MBptpt('Treinamentos NR'),'Formação NR');
});
test('only trusted static fragments change; user values and machine attributes stay untouched',()=>{
 const w=load('es').window;
 const a=w.CMUI.literal('<label>Responsável<input name="assignee" value="Salvar" placeholder="Sem responsável"></label>');
 assert.match(a,/>Responsable</);assert.match(a,/name="assignee"/);assert.match(a,/value="Salvar"/);assert.match(a,/placeholder="Sin responsable"/);
 assert.equal(w.CMUI.literal('<label>Nome da central<input name="title" value="'),'<label>Nombre de la central<input name="title" value="');
 const user='<span class="no-i18n">Salvar &lt;script&gt;</span>';
 const render=w.CMUI.literal('<h2>Comentários</h2>')+user;
 assert.ok(render.endsWith(user));assert.match(render,/<h2>Comentarios<\/h2>/);
 assert.equal(w.CMUI.literal('<span title="A &amp; B">Custom text</span>'),'<span title="A &amp; B">Custom text</span>');
});
test('new-record titles carry their own gender and translation',()=>{
 const s=load('es').window,p=load('pt').window;
 assert.equal(s.CMUI.literal('Nova mudança'),'Nuevo cambio');assert.equal(s.CMUI.literal('Nova requisição'),'Nueva solicitud');assert.equal(p.CMUI.literal('Nova mudança'),'Nova mudança');
 const src=fs.readFileSync(path.join(root,'assets/js/itsm.js'),'utf8');assert.ok(!src.includes('UI(" Novo ") + esc(x.name.toLowerCase())'));
});
test('all entry points load the catalogues; ITSM cannot force Portuguese',()=>{
 for(const page of ['index.html','pricing/index.html','workspaces/index.html','admin/index.html','board/index.html','planning/index.html','itsm/index.html','game/index.html','sst/index.html','feedback/index.html','beta/index.html','conta/seguranca/index.html']){
 const h=fs.readFileSync(path.join(root,page),'utf8');assert.ok(h.indexOf('i18n-es.js')<h.indexOf('i18n-ui.js'));assert.ok(h.indexOf('i18n-ui.js')<h.indexOf('i18n.js'));assert.doesNotMatch(h,/window\.MB_LANG = "pt"/);
 }
});
test('ITSM SLA export remains re-importable using its established schema',()=>{
 const src=fs.readFileSync(path.join(root,'assets/js/itsm.js'),'utf8'),a=src.indexOf('function exportSlaCsv()'),b=src.indexOf('\n  function ',a+10),block=src.slice(a,b);
 assert.ok(block.includes('["Tipo", "Área", "Serviço", "Prioridade", "1ª resposta ou triagem", "Contenção", "Resolução", "Unidade", "Nome"]'));
 assert.ok(!block.includes('UI('));
});
