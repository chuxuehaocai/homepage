import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { outputDirectory, projectRoot } from '../lib/site.mjs';
import { masthead } from './identity.mjs';
import { pageTemplate } from './layout.mjs';

const games = [
  ['solar.jsdos', '日落飞驰', 'Solar Drift'],
  ['bloom.jsdos', '月下花开', 'Moon Bloom'],
  ['freedoom.jsdos', 'Freedoom', 'Phase 1'],
  ['starfall.nes', '星雨', 'Starfall'],
  ['orchard.nes', '果园', 'Orchard'],
];

const icons = {
  solar: 'M4 3h8v2H4zM3 5h2v3H3zm8 0h2v3h-2zM1 8h14v5H1zM2 9v2h3V9zm9 0v2h3V9zM2 13h3v2H2zm9 0h3v2h-3z',
  bloom: 'M6 1h4v3h3v2h2v4h-3v3h-2v2H6v-3H3v-2H1V6h3V3h2zM6 6v4h4V6z',
  freedoom: 'M5 1h6v2h2v2h2v8h-3v2H4v-2H1V5h2V3h2zM3 6v4h3v2h4v-2h3V6z',
  starfall: 'M7 1h2v3h2v2h4v2h-2v2h-2v2h2v3h-3v-2H6v2H3v-3h2v-2H3V8H1V6h4V4h2z',
  orchard: 'M8 1h5v2h-2v1H8zM3 5h4v1h2V5h4v2h2v5h-2v2h-2v1H5v-1H3v-2H1V7h2zM4 7v3h2V7z',
};

function card([file, title, alias]) {
  return `<button class="game" data-file="${file}" data-search="${title} ${alias}">
    <span class="game-art"><svg aria-hidden="true" width="32" height="32" viewBox="0 0 16 16"><path fill="currentColor" fill-rule="evenodd" d="${icons[file.split('.')[0]]}"/></svg></span>
    <strong data-i18n="retro" class="game-name">${title}</strong>
    <span class="play" aria-hidden="true"></span>
  </button>`;
}

const content = `<main data-i18n="retro" class="arcade" aria-label="游戏列表">
  ${masthead('retro', '复古游戏厅', '游戏')}
  <div class="result-count" role="status" data-unit="games" hidden></div>
  <section class="dos"><div class="section-heading"><h2>DOS</h2></div>
    <div class="games">${games.filter(([file]) => file.endsWith('.jsdos')).map(card).join('')}</div>
    <form id="machine">
      <div class="machine-row"><strong>DOSBox</strong>
        <button data-i18n="retro" class="outline" type="submit" aria-label="启动 DOSBox">启动</button></div>
      <details id="drives"><summary data-i18n="retro">启动设置</summary>
        <div class="drive-grid">
          <label data-i18n="retro">A: 软盘 <input type="file" name="floppyA" accept=".img,.ima,.dsk,.vfd" /></label>
          <label data-i18n="retro">B: 软盘 <input type="file" name="floppyB" accept=".img,.ima,.dsk,.vfd" /></label>
          <label data-i18n="retro">C: 文件 <input type="file" multiple name="files" /></label>
          <label data-i18n="retro">C: 目录 <input type="file" multiple webkitdirectory name="folder" /></label>
          <label data-i18n="retro">D: 光盘 <input type="file" name="iso" accept=".iso" /></label>
          <label data-i18n="retro">启动方式 <select name="boot"><option data-i18n="retro" value="dos">内置 DOS</option><option data-i18n="retro" value="floppy">从 A: 引导</option></select></label>
          <label data-i18n="retro">内存 <select name="memory"><option>16</option><option>32</option><option>64</option><option>4</option></select> MB</label>
          <label data-i18n="retro">CPU 周期 <select name="cycles"><option data-i18n="retro" value="auto">自动</option><option>3000</option><option>12000</option><option>30000</option><option data-i18n="retro" value="max">最大</option></select></label>
        </div>
        <label data-i18n="retro"><input type="checkbox" name="blank" /> A: 为空时创建 1.44 MB 软盘</label>
        <p data-i18n="retro">文件仅在本机使用，合计最多 256 MB。从 A: 引导时，虚拟 C: 和 D: 不可用。</p>
        <button data-i18n="retro" type="reset">重置</button><button data-i18n="retro" type="submit">按设置启动</button>
      </details>
      <p role="alert" id="setup-error"></p>
    </form>
  </section>
  <section class="fc"><div class="section-heading"><h2>FC</h2></div>
    <div class="games">${games.filter(([file]) => file.endsWith('.nes')).map(card).join('')}</div>
    <div id="drop"><strong data-i18n="retro">拖入 .nes 文件</strong>
      <input hidden type="file" id="rom" accept=".nes" /><button data-i18n="retro" id="choose">选择 ROM</button>
    </div>
  </section>
  <noscript>请启用 JavaScript</noscript>
  <details><summary data-i18n="retro">许可</summary>
    <p data-i18n="retro">ROM 仅在本机运行，部分芯片不兼容。</p>
    <p><a href="https://github.com/freedoom/freedoom/releases/tag/v0.13.0">Freedoom 0.13.0</a> · <a data-i18n="retro" href="/retro/games/freedoom-license.txt">许可</a>　
    <a href="https://www.ibiblio.org/pub/micro/pc-stuff/freedos/files/repositories/1.4/html/en/games/boom/20250409.8/index.html">Boom 2.02a</a> · <a data-i18n="retro" href="/retro/games/boom-source.zip" download>GPL-2.0 源码</a></p>
    <p><a href="https://github.com/js-dos/emulators/tree/e6f4e5449a5b17ae3ea0fdccfd453c8d299e9ea5">js-dos / emulators 8.5.3</a> · <a href="/retro/vendor/emulators.txt">GPL-2.0</a>　
    <a href="https://github.com/bfirsh/jsnes">JSNES</a> · <a href="/retro/vendor/jsnes.txt">Apache-2.0</a></p>
  </details>
</main>
<dialog aria-labelledby="title">
  <div class="bar"><strong id="title"></strong><button data-i18n="retro" id="pause">暂停</button><button data-i18n="retro" id="reset">重来</button><button data-i18n="retro" id="close" autofocus>关闭</button></div>
  <div class="screen"><canvas data-i18n="retro" width="256" height="240" tabindex="0" aria-label="游戏画面"></canvas><div id="status" role="status"></div></div>
  <p id="guide"></p>
  <div data-i18n="retro" id="pad" aria-label="触屏手柄"></div>
  <details id="cheats" hidden>
    <summary data-i18n="retro">金手指</summary>
    <form><input data-i18n="retro" aria-label="金手指代码" placeholder="Game Genie 或 地址:数值" maxlength="16" autocomplete="off" spellcheck="false" required /><button data-i18n="retro">添加</button></form>
    <div role="alert"></div>
    <button class="example" hidden></button>
    <ul></ul>
    <p data-i18n="retro">Game Genie：6 或 8 位。十六进制：AAAA:VV、AAAA:VV?CC、AAAA-01-VV。CC 为原值。</p>
    <p data-i18n="retro">重来保留代码，关闭清空。停用后可能需重来才能恢复数值。</p>
  </details>
  <div id="console-tools" hidden>
    <form id="command"><input data-i18n="retro" aria-label="发送到 DOS 的键盘输入" placeholder="DOS 命令" maxlength="126" autocomplete="off" autocapitalize="off" spellcheck="false" /><button data-i18n="retro">发送</button></form>
    <div class="console-actions"><button id="esc">Esc</button><button data-i18n="retro" id="full">全屏</button><button data-i18n="retro" id="swap">换盘</button><button data-i18n="retro" id="browse">导出</button></div>
    <form id="swap-form" hidden>
      <p data-i18n="retro">请先回到空白的 DOS 提示符。换盘后仍可导出原镜像。</p>
      <select data-i18n="retro" aria-label="软驱"><option>A</option><option>B</option></select>
      <input data-i18n="retro" aria-label="软盘镜像" type="file" required accept=".img,.ima,.dsk,.vfd" /><button data-i18n="retro">挂载</button>
    </form>
    <form id="export" hidden><select data-i18n="retro" aria-label="选择要导出的文件"></select><button data-i18n="retro">下载</button></form>
    <p id="console-note" role="status"></p>
  </div>
</dialog>`;

export async function writeRetro() {
  const dir = join(outputDirectory, 'retro');
  const vendor = join(dir, 'vendor');
  await mkdir(vendor, { recursive: true });
  const modules = join(projectRoot, 'node_modules');
  for (const name of ['emulators', 'jsnes']) {
    await copyFile(join(modules, name, 'LICENSE'), join(vendor, name + '.txt'));
  }
  for (const file of ['wdosbox.js', 'wdosbox.wasm']) {
    await copyFile(join(modules, 'emulators/dist', file), join(vendor, file));
  }
  // Keep JSNES's UMD exports separate from the CommonJS globals set by js-dos.
  const nes = await readFile(join(modules, 'jsnes/dist/jsnes.min.js'), 'utf8');
  await writeFile(join(vendor, 'jsnes.js'), `/* Local ES module wrapper */
const exports = {}, module = { exports };
${nes}
export default module.exports;`);
  // Only dosboxWorker is used. It loads its own JS and consumes wasmModule.
  // Skip the extra main-thread loader request and eval used by dosboxDirect.
  const core = await readFile(join(modules, 'emulators/dist/emulators.js'), 'utf8');
  const start = core.indexOf(',h=(0,s.httpRequest)(e,{progress:(e,t)=>{i("Resolving DosBox"');
  const end = core.indexOf('}const a=o();t&&(n.host.globals.compiled[t]=a)', start);
  if (start < 0 || end < start || !core.slice(start, end).includes('eval.call(window,p)')) {
    throw new Error('Review js-dos worker loading after dependency update');
  }
  await writeFile(join(vendor, 'emulators.js'), '/* Local change: worker-only DOSBox loader */\n' +
    core.slice(0, start) + ';return {wasmModule:await WebAssembly.compile(await d)}' + core.slice(end));
  await writeFile(join(dir, 'index.html'), pageTemplate({
    active: 'retro', canonicalPath: '/retro/', title: '复古游戏厅',
    description: '在线玩 DOS 和 FC 小游戏，启动 DOSBox，挂载本地软盘、光盘或载入 NES ROM。', content,
  }));
}
