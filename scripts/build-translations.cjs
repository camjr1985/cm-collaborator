/* Maintain the additive legacy catalogue without dependencies or a framework migration. */
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),file=path.join(root,'assets/js/i18n-ui.js'),doc=path.join(root,'Translate-CM-Collaborator');
let src=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
function readRows(name){return fs.readFileSync(path.join(doc,name),'utf8').split(/\r?\n/).filter(x=>x&&!x.startsWith('#')).map(x=>x.split('|').map(v=>v.replaceAll('\\n','\n')));}
function section(start,end){const a=src.indexOf(start)+start.length,b=src.indexOf(end,a);if(a<start.length||b<0)throw Error('Missing catalogue markers');return {a,b,value:JSON.parse(src.slice(a,b))};}
const c=section('  const C = ',';\n  window.CM_PTPT = '),pp=section('  window.CM_PTPT = ',';\n  window.MB_ES = Object.assign'),es=section('window.MB_ES || {}, ',');\n  const own');
const spanish=Object.fromEntries(readRows('spanish.psv'));
Object.assign(es.value,spanish);
Object.assign(pp.value,Object.fromEntries(readRows('pt-PT.psv')));
for(const[pt,en,sp,portugal]of readRows('portuguese-source.psv')){if(!pt||!en||!sp)throw Error('Incomplete translation: '+pt);c.value[pt]=[en,sp,portugal||null];if(portugal)pp.value[pt]=portugal;}
for(const v of Object.values(c.value))if(spanish[v[0]])v[1]=spanish[v[0]];
for(const part of [es,pp,c].sort((a,b)=>b.a-a.a))src=src.slice(0,part.a)+JSON.stringify(part.value,null,2)+src.slice(part.b);
const before=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
if(process.argv.includes('--check')){if(src!==before){console.error('Run node scripts/build-translations.cjs and commit i18n-ui.js');process.exitCode=1;}}
else fs.writeFileSync(file,src);
console.log(JSON.stringify({staticMessages:Object.keys(c.value).length,spanishAdditions:Object.keys(es.value).length,ptPTPhrases:Object.keys(pp.value).length,check:process.argv.includes('--check')}));
