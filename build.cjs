// Run from any directory with Node 20+ after npm ci.
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const root = __dirname;
const three = path.dirname(path.dirname(require.resolve('three')));
const text = name => fs.readFileSync(path.join(root, name), 'utf8').replaceAll('\r\n','\n');
const readJSON = name => JSON.parse(text(name));
const bytes = name => fs.readFileSync(path.join(root, 'assets', name)).toString('base64');
const modules = readJSON('src/modules.json');
const messages = readJSON('locales/en.json');

// Translate complete phrases at build time. Fail if a new Chinese phrase is unaccounted for.
const phrase = /[一-龥](?:[一-龥，、。？！…「」：·　 ×A-Za-z0-9. /✓↓]*[一-龥，。？！…」✓↓])?/gu;
function english(code) {
  return code.replace(phrase, key => {
    if (!Object.hasOwn(messages, key)) throw Error('Missing in locales/en.json: ' + key);
    return messages[key];
  }).replaceAll('　',' ').replaceAll('、',', ').replaceAll('zh-CN','en')
    .replaceAll('cloudpark.ledger.v1', 'cloudpark.ledger.en.v1')
    .replace("Goodbye'+guide", "Goodbye, '+guide")
    .replace('<span>Highlights</span>', '<span>Tours</span>')
    .replace("isKit(i)?''+felineAt(i)", "isKit(i)?felineAt(i)")
    .replace('R to ride a dragon, F to steer.', 'Press R to ride a dragon and F to steer.');
}

function compile(lang) {
  const localize = lang === 'en' ? english : s => s;
  const code = modules.map(name => {
    if (name === 'postcard') return text('locales/postcard.' + lang + '.js');
    return localize(text('src/' + name + '.js'));
  }).join('\n');
  const diary = readJSON('assets/diary.' + lang + '.json');
  const pack = readJSON('assets/pack.json');
  pack.cloudlight = ['cumulus', bytes('cloudlight.webp')];
  const inserts = {
    STORY_LETTERING: text('locales/lettering.' + lang + '.js'),
    DIARY: JSON.stringify({
      captions:diary.captions, clips:diary.clips, mp3:bytes('voice.'+lang+'.mp3'),
      ...(lang === 'en' ? { whales:bytes('whales.mp3'), dive:diary.dive }
                        : { dive:diary.dive, whales:bytes('whales.mp3') })
    }),
    PLATES: localize(text('assets/cameras.json')),
    SEASIDE_VIEWS: localize(text('assets/seaside.json')),
    TOURS: text('assets/tickets.json'),
    IRONWORK: text('assets/palmhouse.json'),
    FAUNA_ANGLES: text('assets/fauna-angles.json'),
    WILD_THUMBS: text('assets/residents.json'),
    TEXTURE_PACK: JSON.stringify(pack)
  };
  const contents = code.replace(/\/\*([A-Z_]+)\*\//g, (token, key) => inserts[key] ?? token);
  const result = esbuild.buildSync({
    stdin: {contents, resolveDir: path.join(root,'src'), loader:'js'},
    alias: {three: path.join(three,'build/three.module.js'), orbit: path.join(three,'examples/jsm/controls/OrbitControls.js')},
    bundle:true, minify:true, format:'iife', target:'es2020', write:false, legalComments:'none'
  });
  const html = localize(text('src/page.html')).replace('/*THREE*/', () => fs.readFileSync(path.join(three,'LICENSE'),'utf8'));
  const paintings = readJSON('assets/folio.json');
  const urls = Object.entries(paintings).map(([k,url])=>'--'+k+':url("'+url+'")').join(';');
  const style = [':root{'+urls+'}', text('src/scroll.css'), text('src/voyage.css')];
  if (lang === 'en') style.push(text('locales/en.css'));
  const css = esbuild.transformSync(style.join('\n'), {loader:'css', minify:true}).code;
  const dest = path.join(root, 'play', lang);
  fs.mkdirSync(dest, { recursive:true });
  for (const [name,data] of Object.entries({'index.html':html, 'park.js':result.outputFiles[0].text, 'park.css':css})) {
    fs.writeFileSync(path.join(dest,name), data);
    console.log(lang, name, Buffer.byteLength(data));
  }
}
compile('zh');
compile('en');

