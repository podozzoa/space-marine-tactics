// 테스터에게 파일 하나만 보내면 되도록 index.html에 스크립트를 넣어 playtest.html을 만든다. node build.js
const fs = require('node:fs'), path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
function build() {
  let html = read('index.html');
  const swap = (a, b) => { if (html.split(a).length !== 2) throw new Error(`index.html에 ${a} 가 하나 있어야 합니다`); html = html.replace(a, () => b); };
  for (const f of ['engine.js', 'playtest.js']) swap(`<script src="${f}"></script>`, `<script>\n${read(f)}</script>`);
  swap('<body>', '<body data-playtest>');
  return html;
}
module.exports = { build };
if (require.main === module) fs.writeFileSync(path.join(__dirname, 'playtest.html'), build());
