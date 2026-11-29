// Prepara o jogo para o app de Windows:
// 1) separa as imagens e sons (base64) num arquivo de dados;
// 2) embaralha o código do jogo (javascript-obfuscator), mantendo os nomes globais;
// 3) monta app/index.html carregando os dois arquivos.
// Uso: node build.js            (com embaralhamento)
//      NO_OBF=1 node build.js   (sem embaralhamento, para testes)
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'index.html');
const OUT = path.join(__dirname, 'app');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const html = fs.readFileSync(SRC, 'utf8');
const m = html.match(/<script>([\s\S]*)<\/script>/);
if (!m) throw new Error('script principal não encontrado');
const before = html.slice(0, m.index);
const after = html.slice(m.index + m[0].length);
let code = m[1];

// 1) dados de mídia
const assets = [];
code = code.replace(/(["'`])(data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+)\1/g, (all, q, uri) => {
  assets.push(uri);
  return '__RLA[' + (assets.length - 1) + ']';
});
fs.writeFileSync(path.join(OUT, 'data.js'), 'var __RLA=' + JSON.stringify(assets) + ';');
console.log('mídias separadas:', assets.length, '| código:', (code.length / 1048576).toFixed(2), 'MB');

// 2) embaralhar
if (!process.env.NO_OBF) {
  const JO = require('javascript-obfuscator');
  const t0 = Date.now();
  code = JO.obfuscate(code, {
    compact: true,
    target: 'browser',
    renameGlobals: false,
    identifierNamesGenerator: 'hexadecimal',
    stringArray: true,
    stringArrayEncoding: ['base64'],
    stringArrayThreshold: 0.75,
    stringArrayCallsTransform: false,
    stringArrayWrappersCount: 1,
    rotateStringArray: true,
    shuffleStringArray: true,
    splitStrings: false,
    transformObjectKeys: false,
    unicodeEscapeSequence: false,
    controlFlowFlattening: false,
    deadCodeInjection: false,
    selfDefending: false,
    debugProtection: false,
    disableConsoleOutput: false,
    numbersToExpressions: false,
    simplify: true,
    sourceMap: false
  }).getObfuscatedCode();
  console.log('código embaralhado em', ((Date.now() - t0) / 1000).toFixed(1), 's');
}
fs.writeFileSync(path.join(OUT, 'game.js'), code);

// 3) página
fs.writeFileSync(path.join(OUT, 'index.html'), before + '<script src="data.js"></script><script src="game.js"></script>' + after);
fs.copyFileSync(path.join(__dirname, 'build', 'icon.png'), path.join(OUT, 'icon.png'));
console.log('app pronto em', OUT);
