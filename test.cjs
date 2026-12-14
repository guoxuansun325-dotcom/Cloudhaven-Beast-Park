const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const get = f => fs.readFileSync(path.join(__dirname, f),'utf8');
const whale = fs.readFileSync(path.join(__dirname,'assets/whales.mp3')).toString('base64');
for (const lang of ['en','zh']) {
  const dest = 'play/'+lang+'/';
  const html = get(dest+'index.html');
  const js = get(dest+'park.js');
  const css = get(dest+'park.css');
  assert(Buffer.byteLength(html)<1_000_000);
  assert(!/<style|<script(?! src=)|(?:src|href)="https?:/i.test(html));
  assert(html.includes('href="park.css"') && html.includes('src="park.js"'));
  assert(!/url\(\s*["']?https?:/i.test(css));
  assert(!/\/\*(?:STORY_LETTERING|DIARY|TEXTURE_PACK)\*\//.test(js));
  new vm.Script(js);
  const timeline = JSON.parse(get('assets/diary.'+lang+'.json'));
  assert.equal(timeline.captions.length,29);
  assert.equal(timeline.clips.filter(c=>c[3]).length,6);
  assert(js.includes(whale));
  assert(js.includes(fs.readFileSync(path.join(__dirname,'assets/voice.'+lang+'.mp3')).toString('base64')));
  let end=-1;
  for (const [from,to,line] of timeline.captions) {
    assert(from>=end&&to>from&&line.length>0);
    assert.equal(/\p{Script=Han}/u.test(line),lang==='zh');
    if(lang==='en')assert(timeline.clips.some(([at,,len])=>from===at&&at+len>=to-.001));
    end=to;
  }
  if(lang==='en')assert(!/\p{Script=Han}/u.test(html+css+js.replace(/\\u([0-9a-fA-F]{4})/g,(_,hex)=>String.fromCharCode(parseInt(hex,16)))));
  assert(js.includes(lang==='en'?'cloudpark.ledger.en.v1':'cloudpark.ledger.v1'));
  console.log(lang,'OK');
}