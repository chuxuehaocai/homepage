import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { outputDirectory, projectRoot } from '../lib/site.mjs';
import { masthead } from './identity.mjs';
import { pageTemplate } from './layout.mjs';

const games = [
  ['solar.jsdos', '日落飞驰', 'Solar Drift', '左右变道，避开路障，收集能量。'],
  ['bloom.jsdos', '月下花开', 'Moon Bloom', '移动弹板，让小球击碎所有花砖。'],
  ['freedoom.jsdos', 'Freedoom', 'Phase 1', '探索迷宫，找到出口。约 10 MB。'],
  ['starfall.nes', '星雨', 'Starfall', '驾驶飞船接住星星，小心陨石。'],
  ['orchard.nes', '果园', 'Orchard', '带小蛇吃苹果，别撞到围墙和自己。'],
];

const icons = {
  solar: 'M4 3h8v2H4zM3 5h2v3H3zm8 0h2v3h-2zM1 8h14v5H1zM2 9v2h3V9zm9 0v2h3V9zM2 13h3v2H2zm9 0h3v2h-3z',
  bloom: 'M6 1h4v3h3v2h2v4h-3v3h-2v2H6v-3H3v-2H1V6h3V3h2zM6 6v4h4V6z',
  freedoom: 'M5 1h6v2h2v2h2v8h-3v2H4v-2H1V5h2V3h2zM3 6v4h3v2h4v-2h3V6z',
  starfall: 'M7 1h2v3h2v2h4v2h-2v2h-2v2h2v3h-3v-2H6v2H3v-3h2v-2H3V8H1V6h4V4h2z',
  orchard: 'M8 1h5v2h-2v1H8zM3 5h4v1h2V5h4v2h2v5h-2v2h-2v1H5v-1H3v-2H1V7h2zM4 7v3h2V7z',
};

function card([file, title, english, hint]) {
  return `<button class="game" data-file="${file}">
    <span class="game-art"><svg aria-hidden="true" width="32" height="32" viewBox="0 0 16 16"><path fill="currentColor" fill-rule="evenodd" d="${icons[file.split('.')[0]]}"/></svg></span>
    <span class="game-name"><strong>${title}</strong> <small lang="en">${english}</small></span>
    <span class="hint">${hint}</span>
    <span class="play" aria-hidden="true"></span>
  </button>`;
}

const content = `<main class="arcade" aria-label="游戏列表">
  ${masthead('retro', '复古游戏厅', '游戏')}
  <div class="result-count" role="status" data-unit="款游戏" hidden></div>
  <section class="dos"><div class="section-heading"><h2>DOS</h2><span>js-dos</span></div>
    <div class="games">${games.filter(([file]) => file.endsWith('.jsdos')).map(card).join('')}</div>
    <form id="machine">
      <div class="machine-row"><div><strong>DOSBox</strong><p>进入 DOS 命令行，或挂载本地磁盘。</p></div>
        <button class="outline" type="submit">启动 DOSBox</button></div>
      <details id="drives"><summary>磁盘与启动设置</summary>
        <div class="drive-grid">
          <label>A: 软盘 <input type="file" name="floppyA" accept=".img,.ima,.dsk,.vfd" /></label>
          <label>B: 软盘 <input type="file" name="floppyB" accept=".img,.ima,.dsk,.vfd" /></label>
          <label>C: 文件 <input type="file" multiple name="files" /></label>
          <label>C: 目录 <input type="file" multiple webkitdirectory name="folder" /></label>
          <label>D: 光盘 <input type="file" name="iso" accept=".iso" /></label>
          <label>启动方式 <select name="boot"><option value="dos">内置 DOS</option><option value="floppy">从 A: 引导</option></select></label>
          <label>内存 <select name="memory"><option>16</option><option>32</option><option>64</option><option>4</option></select> MB</label>
          <label>CPU 周期 <select name="cycles"><option value="auto">自动</option><option>3000</option><option>12000</option><option>30000</option><option value="max">最大</option></select></label>
        </div>
        <label><input type="checkbox" name="blank" /> 空软驱 A: 中创建 1.44 MB 空白软盘</label>
        <p>支持原始软盘镜像和 ISO 光盘。文件仅在本机使用，总计最多 256 MB。从 A: 引导需要可启动软盘，引导后内置 DOS 的虚拟 C: 和 D: 不可用。</p>
        <button type="reset">清空设置</button><button type="submit">按设置启动 →</button>
      </details>
      <p role="alert" id="setup-error"></p>
    </form>
  </section>
  <section class="fc"><div class="section-heading"><h2>FC</h2><span>JSNES</span></div>
    <div class="games">${games.filter(([file]) => file.endsWith('.nes')).map(card).join('')}</div>
    <div id="drop"><div><strong>我的 FC 卡带</strong><p>拖入或选择 .nes 文件，仅在本机运行。</p></div>
      <input hidden type="file" id="rom" accept=".nes" /><button id="choose">选择 ROM</button>
    </div>
  </section>
  <noscript>请启用 JavaScript 来运行模拟器。</noscript>
  <details><summary>模拟器与许可</summary>
    <p>请使用有权使用的 ROM，部分卡带芯片暂不支持。</p>
    <p><a href="https://github.com/freedoom/freedoom/releases/tag/v0.13.0">Freedoom 0.13.0</a> · <a href="/retro/games/freedoom-license.txt">许可</a>　
    <a href="https://www.ibiblio.org/pub/micro/pc-stuff/freedos/files/repositories/1.4/html/en/games/boom/20250409.8/index.html">Boom 2.02a</a> · <a href="/retro/games/boom-source.zip" download>GPL-2.0 源码</a></p>
    <p><a href="https://github.com/js-dos/emulators/tree/e6f4e5449a5b17ae3ea0fdccfd453c8d299e9ea5">js-dos / emulators 8.5.3</a> · <a href="/retro/vendor/emulators.txt">GPL-2.0</a>　
    <a href="https://github.com/bfirsh/jsnes">JSNES</a> · <a href="/retro/vendor/jsnes.txt">Apache-2.0</a></p>
  </details>
</main>
<dialog aria-labelledby="title">
  <div class="bar"><strong id="title"></strong><button id="pause">暂停</button><button id="reset">重来</button><button id="close" autofocus>关闭</button></div>
  <div class="screen"><canvas width="256" height="240" tabindex="0" aria-label="游戏画面"></canvas><div id="status" role="status"></div></div>
  <p id="guide"></p>
  <div id="pad" aria-label="触屏手柄"></div>
  <details id="cheats" hidden>
    <summary>金手指</summary>
    <form><input aria-label="金手指代码" placeholder="Game Genie 或 地址:数值" maxlength="16" autocomplete="off" spellcheck="false" required /><button>添加</button></form>
    <div role="alert"></div>
    <button class="example" hidden></button>
    <ul></ul>
    <p>支持 6 或 8 位 Game Genie 码、十六进制 AAAA:VV、AAAA:VV?CC 和 AAAA-01-VV。CC 为要匹配的原值。</p>
    <p>重来保留代码，关闭后清空。停用会停止修改，已改变的数值可能需要重来才能恢复。</p>
  </details>
  <div id="console-tools" hidden>
    <form id="command"><input aria-label="发送到 DOS 的键盘输入" placeholder="输入命令，如 DIR A:，回车发送" maxlength="126" autocomplete="off" autocapitalize="off" spellcheck="false" /><button>发送</button></form>
    <div class="console-actions"><button id="esc">Esc</button><button id="full">全屏</button><button id="swap">换盘</button><button id="browse">导出磁盘或文件</button></div>
    <form id="swap-form" hidden>
      <p>请先回到空白的 DOS 命令提示符。换盘时会发送卸载和挂载命令，原镜像仍可导出。</p>
      <select aria-label="软驱"><option>A</option><option>B</option></select>
      <input aria-label="软盘镜像" type="file" required accept=".img,.ima,.dsk,.vfd" /><button>挂载</button>
    </form>
    <form id="export" hidden><select aria-label="选择要导出的文件"></select><button>下载</button></form>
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
