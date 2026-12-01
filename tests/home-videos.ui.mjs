/* Real localized MP4 playback and locale switching. Public page only; no Firebase writes. */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
const PW=process.env.PW||'playwright';
const {chromium}=await import(PW.endsWith('.mjs')?PW:PW+'/index.mjs');
const BASE=process.env.BASE||'http://localhost:8766';
const SHOTS=process.env.SHOTS||path.join(os.tmpdir(),'cm-home-videos');fs.mkdirSync(SHOTS,{recursive:true});
const catalogue=JSON.parse(fs.readFileSync(new URL('../media/modulos/locales.json',import.meta.url),'utf8'));
for(const [locale,items] of Object.entries(catalogue))for(const id of ['overview','colab','planning','itsm','sst','game']){
 const item=items[id];assert.ok(item&&item.transcript.length>200);
 for(const field of ['src','poster','srt','vtt']){assert.ok(item[field].startsWith('media/modulos/'+locale+'/'));const file=new URL('../'+item[field],import.meta.url);assert.ok(fs.existsSync(file));assert.ok(fs.statSync(file).size<25*1024*1024);}
}
const browser=await chromium.launch();let combinations=0;
try{
 for(const width of [1366,390]){
  const ctx=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'});
  await ctx.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/,r=>r.fulfill({status:204,body:''}));
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(BASE+'/?lang=en');
  for(const [code,locale] of [['en','en-GB'],['pt-pt','pt-PT'],['es','es-ES']]){
   if(code!=='en')await p.locator('[data-lang-switch] [data-l="'+code+'"]').click();
   await p.locator('video[data-media-ready="'+locale+'"]').last().waitFor();
   assert.equal(await p.locator('iframe[src*="youtube"]').count(),0,'no original-language embed in localized page');
   const videos=p.locator('video[data-home-video]');assert.equal(await videos.count(),6);
   for(let i=0;i<6;i++){
    const video=videos.nth(i),id=await video.getAttribute('data-home-video');
    assert.ok((await video.getAttribute('src')).includes('/'+locale+'/'+id+'.mp4'));
    const panel=p.locator('[data-video-info="'+id+'"]');await panel.locator('summary').click();
    assert.equal(await panel.locator('.home-video-transcript').innerText(),catalogue[locale][id].transcript);
    assert.equal(await panel.locator('a[download]').getAttribute('href'),catalogue[locale][id].vtt);
    assert.equal(await video.evaluate(v=>v.paused),true,'locale switch never autoplays');
   }
   const first=p.locator('video[data-home-video=overview]'),second=p.locator('video[data-home-video=colab]');
   await first.evaluate(async v=>{v.muted=true;await v.play();});await p.waitForFunction(()=>document.querySelector('[data-home-video=overview]').currentTime>0);
   await second.evaluate(async v=>{v.muted=true;await v.play();});assert.equal(await first.evaluate(v=>v.paused),true,'one audible player at a time');
   await p.screenshot({path:path.join(SHOTS,'home-media-'+locale+'-'+width+'.png')});
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow '+locale);
   combinations++;
  }
  await p.locator('[data-lang-switch] [data-l=pt]').click();await p.locator('video[data-media-ready="pt-BR"]').last().waitFor();
  assert.equal(await p.locator('[data-video-legacy]').isVisible(),true);
  assert.equal(await p.locator('[data-video-localized]').isVisible(),false);
  assert.equal(await p.locator('iframe[src*="youtube-nocookie"]').count(),2);
  assert.ok((await p.locator('[data-home-video=colab] source').getAttribute('src')).endsWith('media/modulos/colab.mp4'));
  await p.locator('[data-lang-switch] [data-l=en]').click();await p.locator('video[data-media-ready="en-GB"]').last().waitFor();
  await p.reload();await p.locator('video[data-media-ready="en-GB"]').last().waitFor();assert.equal(await p.locator('iframe[src*="youtube"]').count(),0);
  assert.deepEqual(errors,[]);await ctx.close();
 }
 const ctx=await browser.newContext({serviceWorkers:'block'});await ctx.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/,r=>r.fulfill({status:204,body:''}));
 await ctx.route('**/media/modulos/locales.json*',r=>r.fulfill({status:503,body:'Unavailable'}));
 const p=await ctx.newPage();await p.goto(BASE+'/?lang=es');await p.getByRole('button',{name:'Volver a intentar',exact:true}).first().waitFor();
 assert.equal(await p.locator('video[data-home-video]:visible').count(),0,'no fallback to wrong audio when catalogue fails');
 await ctx.unroute('**/media/modulos/locales.json*');await p.getByRole('button',{name:'Volver a intentar',exact:true}).first().click();await p.locator('video[data-media-ready="es-ES"]').last().waitFor();
 await ctx.route('**/media/modulos/es-ES/colab.mp4',r=>r.fulfill({status:404,body:''}));
 await p.reload();await p.locator('video[data-media-ready="es-ES"]').last().waitFor();
 const video=p.locator('[data-home-video=colab]');await video.evaluate(v=>{v.muted=true;return v.play().catch(()=>{});});
 const info=p.locator('[data-video-info=colab]');await info.getByRole('button',{name:'Volver a intentar'}).waitFor();
 await ctx.unroute('**/media/modulos/es-ES/colab.mp4');await info.getByRole('button',{name:'Volver a intentar'}).click();await video.evaluate(async v=>{v.muted=true;await v.play();});
 await info.locator('summary').waitFor();assert.equal(await video.evaluate(v=>v.paused),false);await ctx.close();
 console.log('PASS '+combinations+'/6 language/viewport combinations; actual MP4 playback, single-player audio, transcript, persisted preference, PT-BR and failure/retry paths');
}finally{await browser.close();}
