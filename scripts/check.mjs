/**
 * 构建自检：验证图床渲染、HTML 消毒与「发布时间取 md 修改时间」的行为。
 *
 *   npm run check
 *
 * 会在 content/posts/ 里临时放一篇文章，跑完自动删除并重建 dist。
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NES } from 'jsnes';
import { settings } from '../public/retro/dosbox.js';
import { createCheats, parseCode } from '../public/retro/cheats.js';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const projectPath = (...parts) => join(projectRoot, ...parts);
const fixtureName = '_self-check.md';
const fixturePath = projectPath('content', 'posts', fixtureName);
const manifestPath = projectPath('content', 'posts', '.publish-times.json');
const codeLanguages = ['Python', 'C', 'C#', 'C++', 'Rust', 'Kotlin', 'Java', 'csharp', 'cpp', 'py', 'rs', 'kt'];

const fixture = [
  '---',
  'title: "构建自检"',
  'slug: "self-check"',
  '---',
  '',
  '# 构建自检',
  '',
  '> “~~写给~~<a href="/blog/">世界</a>的信  ',
  '寄给<a href="/blog/">世界</a>的一封信 & 问候”',
  '',
  '段落软换行',
  '接在同一行。  ',
  '这里另起一行。',
  '',
  '原文~~旧版~~，~~**修订** [说明](/blog/)~~。',
  '',
  '~单个~、~~~三个~~~、\\~\\~转义\\~\\~、`~~代码~~`、~~未闭合',
  '',
  '> <a href="/blog/">第一行  ',
  '第二行\\',
  '> 第三行  ',
  '第四行</a>',
  '',
  '<img src="images/ZkmDefault.png" alt="" align="center">',
  '',
  '![md 语法](images/ZkmCracked.png "标题")',
  '',
  '<img src="images/ZkmDefault.png" alt="绝对" width="480" align="left">',
  '',
  '<figure>',
  '  <img src="images/ZkmCracked.png" alt="fig">',
  '  <figcaption>图注</figcaption>',
  '</figure>',
  '',
  '<div align="center"><img src="images/ZkmDefault.png" alt="div"></div>',
  '',
  '文本里 <img src="images/ZkmCracked.png" alt="inline"> 行内图。',
  '',
  '<script>alert(1)</script><iframe src="x"></iframe>',
  '',
  '- 列表项一',
  '- 列表项二',
  '- 列表项三',
  '',
  '1. 有序一',
  '2. 有序二',
  '',
  '中文编码检查：你好。',
  '',
  '表格前的段落。',
  '| **语言** | 表达式 | 数量 |',
  '| :--- | :---: | ---: |',
  '| [Python](/blog/) | `a | b` | 42 |',
  '| A\\|B | `x\\|y` |',
  '| C | | 0 | 多余的列 |',
  '## 表格后的小节',
  '',
  '> 名称 | 版本',
  '> --- | ---',
  '> Java | 21',
  '',
  '甲 | 乙',
  '|---|',
  '',
  '```',
  '| 示例 |',
  '| --- |',
  '```',
  '',
  ...codeLanguages.flatMap(language => ['```' + language, 'return 42', '```', '']),
  '```python',
  'print("<!-- example --> <script>")',
  '```',
  '',
  '```text',
  'return 42 < 50',
  '```',
  '',
].join('\n');

const results = [];
const record = (name, ok, detail = '') => {
  results.push({ name, ok });
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' — ' + detail : ''));
};

const build = (env = {}) => execFileSync(process.execPath, [projectPath('scripts', 'build.mjs')], {
  cwd: projectRoot,
  encoding: 'utf8',
  env: { ...process.env, ...env },
  stdio: ['ignore', 'pipe', 'pipe'],
});

const readManifest = () => JSON.parse(readFileSync(manifestPath, 'utf8')).posts;

const originalManifest = readFileSync(manifestPath, 'utf8');

mkdirSync(dirname(fixturePath), { recursive: true });
writeFileSync(fixturePath, fixture, 'utf8');

try {
  build();

  const retro = readFileSync(projectPath('dist', 'retro', 'index.html'), 'utf8');
  record('游戏厅标题独立且提供本地 ROM 入口', retro.includes('<title>复古游戏厅</title>') && retro.includes('accept=".nes"'));
  const controls = {
    boot: { value: 'dos' }, memory: { value: '16' }, cycles: { value: 'auto' }, blank: { checked: true },
    floppyA: { files: [] }, floppyB: { files: [] }, files: { files: [] }, folder: { files: [] }, iso: { files: [] },
  };
  const [config, disk] = await settings({ elements: controls }).load();
  record('DOSBox 生成 1.44 MB FAT12 软盘并挂载为 A 盘', config.includes('imgmount a') &&
    disk.contents.length === 1474560 && disk.contents[510] === 85 && disk.contents[511] === 170 &&
    [512, 5120].every(offset => disk.contents.slice(offset, offset + 3).join() === '240,255,255'));
  controls.boot.value = 'floppy';
  controls.floppyA.files.push(new File([disk.contents], 'my disk.img'));
  const [bootConfig] = await settings({ elements: controls }).load();
  record('软盘引导使用固定镜像路径，独立于内置 DOS 挂载', bootConfig.includes('boot c:\\diska.img') && !bootConfig.includes('imgmount'));
  const games = [...retro.matchAll(/data-file="([\w.-]+)"/g)].map(match => match[1]);
  record('游戏厅首屏不引入播放器、游戏包或模拟器', !/(?:src|href)="[^" ]*(?:player\.js|dosbox\.js|engines\.js|\.jsdos|\.nes|\.wasm|vendor\/\w+\.js)"/.test(retro));
  const deployment = JSON.parse(readFileSync(projectPath('vercel.json'), 'utf8'));
  const retroCspRules = deployment.headers.filter(({ headers }) => {
    const csp = headers.find(({ key }) => key.toLowerCase() === 'content-security-policy')?.value ?? '';
    return csp.includes("'wasm-unsafe-eval'") && csp.includes("worker-src 'self' blob:");
  });
  const retroSources = new Set(retroCspRules.map(({ source }) => source));
  record('Retro CSP 覆盖带尾斜杠的入口路径',
    retroSources.has('/retro/') || retroSources.has('/retro/(.*)'));
  record('Retro CSP 覆盖不带尾斜杠的入口路径',
    ['/retro', '/retro/:path*', '/retro/(.*)'].some(source => retroSources.has(source)));
  record('Freedoom 可从 DOS 清单启动', games.includes('freedoom.jsdos'));
  record('DOS 和 FC 均有多款内置游戏', ['.jsdos', '.nes'].every(ext => games.filter(name => name.endsWith(ext)).length >= 2));
  for (const name of games) {
    const bytes = readFileSync(projectPath('dist', 'retro', 'games', name));
    if (name === 'freedoom.jsdos') {
      record('Freedoom 含引擎、关卡和许可文件', ['.jsdos/dosbox.conf', 'BOOM.EXE', 'CWSDPMI.EXE', 'DOOM.WAD', 'freedoom/COPYING.txt'].every(path => bytes.includes(path)));
    } else if (name.endsWith('.jsdos')) {
      record(name + ' 含启动配置', bytes.includes('.jsdos/dosbox.conf') && bytes.includes('GAME.COM'));
    } else {
      let colors;
      const nes = new NES({ onFrame: frame => { colors = new Set(frame).size; } });
      nes.loadROM(bytes);
      for (let i = 0; i < 30; i++) nes.frame();
      record(name + ' 能渲染游戏画面', colors > 3);
      if (name === 'starfall.nes') {
        const cheats = createCheats(nes);
        const apply = code => cheats.update([{ ...parseCode(code), enabled: true }]);
        const original = nes.cpu.read(0x8000);
        const modified = original ^ 0xff;
        for (const compare of [undefined, original]) {
          const code = nes.gameGenie.encode(0, modified, compare);
          apply(code.toLowerCase());
          record(`${code.length} 位 Game Genie 码改变卡带读取值`, nes.cpu.read(0x8000) === modified);
        }
        apply('8000:2A?' + original.toString(16).padStart(2, '0'));
        record('十六进制 ROM 码匹配原值后生效', nes.cpu.read(0x8000) === 42);
        apply('0012-01-03');
        nes.cpu.mem[0x12] = 1;
        cheats.beforeFrame();
        record('锁定 RAM 生命值并移除原有 ROM 码', nes.cpu.mem[0x12] === 3 && nes.cpu.read(0x8000) === original);
        cheats.update([]);
        nes.cpu.mem[0x12] = 2;
        cheats.beforeFrame();
        record('清空金手指后停止锁定 RAM', nes.cpu.mem[0x12] === 2);
        record('拒绝无效代码和不支持的地址', ['BBBBBB', '0012:123', '4016:FF'].every(code => {
          try { parseCode(code); return false; } catch { return true; }
        }));
      }
    }
  }

  const html = readFileSync(projectPath('dist', 'blog', 'self-check', 'index.html'), 'utf8');
  const body = html.slice(html.indexOf('post-content'), html.indexOf('</article>'));
  const imageCount = (body.match(/<img /g) ?? []).length;

  record('引用内的同一链接保留四行文字',
    body.includes('<blockquote><p><a href="/blog/">第一行<br />第二行<br />第三行<br />第四行</a></p></blockquote>'));
  record('普通段落区分软换行和行尾双空格',
    body.includes('<p>段落软换行 接在同一行。<br />这里另起一行。</p>'));
  record('双波浪号支持多处删除线、加粗和链接',
    body.includes('<p>原文<del>旧版</del>，<del><strong>修订</strong> <a href="/blog/">说明</a></del>。</p>'));
  record('普通波浪号、转义、行内代码和未闭合标记保留原文',
    body.includes('<p>~单个~、~~~三个~~~、~~转义~~、<code>~~代码~~</code>、~~未闭合</p>'));
  record('`<img src="images/…" align="center">` 解析为居中图片',
    /class="post-image post-image--center" src="\/images\/ZkmDefault\.png"/.test(body));
  record('Markdown 图片语法与 title 正常',
    /alt="md 语法"[^>]*title="标题"/.test(body));
  record('相对 / 绝对路径统一映射到 /images/',
    /src="\/images\/ZkmCracked\.png"/.test(body) && !/src="images\//.test(body));
  record('align 与 width 保留为样式类与尺寸',
    /post-image--left[^>]*width="480"/.test(body));
  record('figure + figcaption 图注',
    /<figure>[\s\S]*<figcaption>图注<\/figcaption>/.test(body));
  record('div align="center" 转为 text-center',
    /<div class="text-center">/.test(body));
  record('行内图片不被拆成独立段落',
    /文本里 <img class="post-image"[^>]*\/> 行内图。/.test(body));
  record('script / iframe 被丢弃',
    !/<script/i.test(body) && !/<iframe/i.test(body));
  record('表格保留前后段落与标题，表头按列对齐',
    body.includes('<p>表格前的段落。</p>\n<div class="table-scroll"') &&
    body.includes('<thead><tr><th scope="col" class="text-left"><strong>语言</strong></th>' +
      '<th scope="col" class="text-center">表达式</th><th scope="col" class="text-right">数量</th></tr></thead>') &&
    /<\/table><\/div>\n<h2 id="section-\d+" tabindex="-1">表格后的小节<\/h2>/.test(body));
  const sectionId = body.match(/<h2 id="([^"]+)"[^>]*>表格后的小节<\/h2>/)?.[1];
  const toc = html.match(/<nav id="post-toc"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  record('文章目录链接到正文标题，排除评论区，移动端按钮控制同一个目录',
    sectionId && toc?.includes(`href="#${sectionId}"`) && !toc.includes('#post-comments-title') &&
    html.includes('popovertarget="post-toc"'));
  record('表格单元格支持链接、行内代码与转义竖线',
    body.includes('<td class="text-left"><a href="/blog/">Python</a></td>' +
      '<td class="text-center"><code>a | b</code></td><td class="text-right">42</td>') &&
    body.includes('<td class="text-left">A|B</td><td class="text-center"><code>x|y</code></td>'));
  record('表格保留空单元格，缺列补空、多列截断',
    body.includes('<code>x|y</code></td><td class="text-right"></td></tr>') &&
    body.includes('<td class="text-left">C</td><td class="text-center"></td><td class="text-right">0</td></tr>') &&
    !body.includes('多余的列'));
  record('引用里的表格可以省略首尾竖线',
    body.includes('<blockquote><div class="table-scroll"') &&
    body.includes('<tbody><tr><td>Java</td><td>21</td></tr></tbody></table></div></blockquote>'));
  record('列数不匹配的分隔行和围栏代码保留原文',
    body.includes('<p>甲 | 乙 |---|</p>') &&
    body.includes('<pre><code>| 示例 |\n| --- |</code></pre>'));
  record('七种语言及别名均高亮，C# 和 C++ 围栏独立闭合',
    codeLanguages.every(language => body.includes(
      `<pre><code class="language-${language.toLowerCase()}"><span class="hljs-keyword">return</span> <span class="hljs-number">42</span></code></pre>`,
    )));
  record('代码里的 HTML 注释和标签按原文转义',
    body.includes('&lt;!-- example --&gt; &lt;script&gt;'));
  record('纯文本代码块保留原文和转义',
    body.includes('<pre><code class="language-text">return 42 &lt; 50</code></pre>'));
  record('所有图片都带 loading="lazy"',
    imageCount > 0 && imageCount === (body.match(/ loading="lazy"/g) ?? []).length,
    imageCount + ' 张');
  record('文章页含 article:published_time',
    html.includes('article:published_time'));
  record('配置了分类即渲染评论区',
    html.includes('post-comments') && /data-category-id="[^"]+"/.test(html));

  // 提供了分类 id 时才挂 giscus，且属性齐全。
  build({ GISCUS_CATEGORY_ID: 'DIC_test_category' });
  const withComments = readFileSync(
    projectPath('dist', 'blog', 'self-check', 'index.html'),
    'utf8',
  );
  record('配置分类后挂载 giscus',
    withComments.includes('class="giscus-mount"') &&
      withComments.includes('data-category-id="DIC_test_category"') &&
      withComments.includes('data-repo-id="R_kgDOTTfsLQ"') &&
      withComments.includes('data-mapping="pathname"'));
  record('评论区在正文之后、页脚之前',
    withComments.indexOf('post-comments') > withComments.indexOf('post-content') &&
      withComments.indexOf('post-comments') < withComments.indexOf('post-navigation'));
  record('giscus 脚本随页面加载', withComments.includes('src="/giscus.js"'));

  // 正文与 Header 用同一套字体：两者都必须走 --font-sans，不再出现衬线正文。
  const css = ['identity.css', 'blog.css']
    .map(name => readFileSync(projectPath('dist', name), 'utf8'))
    .join('\n');
  const ruleBody = (css.match(/\.post-content\s*\{[^}]*\}/) ?? [''])[0];
  const ruleHeader = (css.match(/\.post-content h2,\s*\.post-content h3\s*\{[^}]*\}/) ?? [''])[0];
  const ruleRoot = (css.match(/:root\s*\{[^}]*--font-sans[^}]*\}/) ?? [''])[0];
  record('.post-content 使用 --font-sans', /font-family:\s*var\(--font-sans\)/.test(ruleBody));
  record('正文标题使用 --font-sans', /font-family:\s*var\(--font-sans\)/.test(ruleHeader));
  record('--font-sans 与 body 同源',
    /--font-sans:/.test(ruleRoot) && /body\s*\{[^}]*font-family:\s*var\(--font-sans\)/.test(css));
  record('正文不再使用衬线字族',
    !/Noto Serif CJK SC|Source Han Serif SC|Songti SC|STSong/.test(css));

  // 列表必须合并成一整个 <ul>/<ol>，不能每项新开一个。
  const ulBlocks = body.match(/<ul>[\s\S]*?<\/ul>/g) ?? [];
  const olBlocks = body.match(/<ol>[\s\S]*?<\/ol>/g) ?? [];
  record('连续无序列表合并为单个 <ul>',
    ulBlocks.length === 1 && (ulBlocks[0].match(/<li>/g) ?? []).length === 3,
    ulBlocks.length + ' 个 ul, ' + (ulBlocks[0]?.match(/<li>/g) ?? []).length + ' 项');
  record('连续有序列表合并为单个 <ol>',
    olBlocks.length === 1 && (olBlocks[0].match(/<li>/g) ?? []).length === 2);

  // 编码回归：中文必须原样出现，且不得有替换字符或 mojibake 特征。
  record('中文按 UTF-8 正确渲染', body.includes('中文编码检查：你好。'));
  record('无 U+FFFD 替换字符', !body.includes('\uFFFD'));
  record('无 mojibake 特征字', !/浣|鎴|鈥|锛|銆|鐨|浠|涓|鏄/.test(body));

  // RSS：链接必须是正式域名，不能把内网地址写进线上 feed。
  const feed = readFileSync(projectPath('dist', 'feed.xml'), 'utf8');
  record('feed 不含 localhost / 127.0.0.1',
    !/localhost|127\.0\.0\.1|\[::1\]/.test(feed));
  record('feed 条目指向正式域名',
    /<link>https:\/\/naominet\.dev\/blog\/self-check\/<\/link>/.test(feed),
    (feed.match(/<link>([^<]+)<\/link>/) ?? [])[1]);
  record('feed 声明 atom:link 自身地址',
    /<atom:link href="https:\/\/naominet\.dev\/feed\.xml" rel="self"/.test(feed));
  record('feed 的中文 slug 已百分号编码',
    /<link>https:\/\/naominet\.dev\/blog\/%E9%9A%8F%E7%AC%94\/<\/link>/.test(feed));
  record('feed 是可解析的 XML（UTF-8 无坏字节）',
    !feed.includes('\uFFFD') && feed.startsWith('<?xml'));

  // canonical 必须与 feed 用同一个站点地址。
  record('canonical 指向正式域名',
    html.includes('<link rel="canonical" href="https://naominet.dev/blog/self-check/" />'));

  const essayPath = '/blog/' + encodeURIComponent('随笔') + '/';
  const archive = readFileSync(projectPath('dist', 'blog', 'index.html'), 'utf8');
  const home = readFileSync(projectPath('dist', 'index.html'), 'utf8');
  record('首页、个人介绍各章节和友链的锚点均有对应目标',
    ['home', 'about', 'traits', 'portrait', 'friends'].every((id) =>
      home.includes(`href="#${id}"`) && home.includes(`id="${id}"`)));
  record('首页保留随机签名、默认文本和插画标注',
    home.includes('src="/signature.js"') && /class="signature"[^>]*><span>[^<]+<\/span>/.test(home) &&
    home.includes('class="animal-name"') && home.includes('class="animal-color"'));
  record('入口保留友链和联系方式', home.includes('href="https://blog.grushtom.com"') &&
    home.includes('href="mailto:chuxue@naominet.dev"') && home.includes('href="https://t.me/chuxue0x"'));
  for (const [name, page] of Object.entries({ 首页: home, 博客: archive, 文章: html, 游戏厅: retro })) {
    const nav = page.match(/<header\b[^>]*>[\s\S]*?<nav\b[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? '';
    record(`${name}页头含状态站链接`, nav.includes('href="https://status.naominet.dev/"'));
  }
  const cards = archive.match(/<article class="post-card"[^>]*>[\s\S]*?<\/article>/g) ?? [];
  const latest = home.match(/<nav class="essays"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? '';
  const latestLinks = [...latest.matchAll(/<a href="([^"]+)"/g)].map(match => match[1]);
  record('首页按文章列表顺序展示最新两篇',
    latestLinks.length === Math.min(cards.length, 2) &&
    latestLinks.every((url, index) => cards[index].includes(`<h2><a href="${url}">`)));
  const fixtureCard = cards.find((card) => card.includes('href="/blog/self-check/"'));
  const viewSlugs = JSON.parse(readFileSync(projectPath('dist', 'blog', 'slugs.json'), 'utf8'));
  record('阅读统计清单与列表中的文章一一对应',
    cards.length === viewSlugs.length && cards.every((card, index) =>
      card.includes(`data-views="${viewSlugs[index]}" hidden`)));
  record('正文与列表使用相同的阅读统计标识', html.includes('data-views="self-check" hidden') &&
    fixtureCard?.includes('data-views="self-check" hidden') && viewSlugs.includes('随笔'));
  record('阅读统计脚本只加载在文章和列表中',
    [html, archive].every(page => page.includes('src="/views.js"')) &&
    [home, retro].every(page => !page.includes('src="/views.js"')));
  record('列表摘要可见且可搜索，保留开头段落、换行和链接文字',
    fixtureCard?.includes('data-search="“写给世界的信 寄给世界的一封信 &amp; 问候”"') &&
    fixtureCard.includes('<p>“写给世界的信<br />寄给世界的一封信 &amp; 问候”</p>'));
  record('文章元描述含完整纯文本摘要',
    html.includes('<meta name="description" content="“写给世界的信 寄给世界的一封信 &amp; 问候”"'));
  const essay = readFileSync(projectPath('dist', 'blog', '随笔', 'index.html'), 'utf8');
  const essayCard = cards.find((card) => card.includes('href="' + essayPath + '"'));
  const essayItem = feed.match(/<item>[\s\S]*?<\/item>/g)?.find((item) => item.includes(essayPath));
  const timestamp = '2026-10-25T13:51:37+08:00';
  const dateMarkup = 'datetime="' + timestamp + '"';
  record('随笔在文章、列表及订阅中使用首次发表时间',
    essay.includes('property="article:published_time" content="' + timestamp + '"') &&
    essay.includes(dateMarkup) && essayCard?.includes(dateMarkup) &&
    essayItem?.includes('<pubDate>' + new Date(timestamp).toUTCString() + '</pubDate>'));

  // 只动 mtime、不动内容：发布时间必须保持不变。
  const hashBefore = createHash('sha256').update(readFileSync(fixturePath)).digest('hex');
  const timeBefore = readManifest()[fixtureName].modified;
  const bumped = new Date(Date.now() + 3_600_000);
  utimesSync(fixturePath, bumped, bumped);
  build();
  const timeAfterMtime = readManifest()[fixtureName].modified;
  record('仅改动 mtime 时发布时间不变', timeBefore === timeAfterMtime,
    timeBefore + ' -> ' + timeAfterMtime);

  writeFileSync(fixturePath, fixture.replaceAll('\n', '\r\n'), 'utf8');
  build();
  const afterCRLF = readManifest()[fixtureName];
  record('切换换行符后日期和内容哈希保持不变',
    afterCRLF.modified === timeBefore && afterCRLF.hash === hashBefore);

  // 内容变化后应改用新的修改时间。
  writeFileSync(fixturePath, fixture + '追加一行。\n', 'utf8');
  const touched = new Date(Date.now() + 7_200_000);
  utimesSync(fixturePath, touched, touched);
  build();
  const timeAfterEdit = readManifest()[fixtureName].modified;
  const hashAfter = createHash('sha256').update(readFileSync(fixturePath)).digest('hex');
  record('内容改动后发布时间更新', timeAfterEdit !== timeAfterMtime,
    timeAfterMtime + ' -> ' + timeAfterEdit);
  record('内容哈希随改动更新', hashAfter !== hashBefore);
} finally {
  rmSync(fixturePath, { force: true });
  writeFileSync(manifestPath, originalManifest, 'utf8');
  build();
}

record('删除文章后发布时间清单同步清理',
  !(fixtureName in readManifest()));

const failed = results.filter((entry) => !entry.ok).length;

console.log(failed === 0 ? '\n全部通过（' + results.length + ' 项）' : '\n' + failed + ' 项失败');
process.exit(failed === 0 ? 0 : 1);
