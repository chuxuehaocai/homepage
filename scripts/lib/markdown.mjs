import { highlightCode } from './highlight.mjs';
import { escapeAttribute, escapeHtml } from './html.mjs';
import { imageBankUrl, warnings } from './site.mjs';

const templateTick = String.fromCharCode(96);

function normalizeImageSource(value) {
  const source = String(value ?? '').trim();

  if (!source) return null;
  if (/^data:image\//i.test(source)) return source;
  if (/^https?:\/\//i.test(source) || source.startsWith('//')) return source;
  if (source.startsWith('/')) return source;

  // Markdown 位于 content/posts/，图床目录是 content/posts/images/，
  // 于是 images/x.jpg、./images/x.jpg、../images/x.jpg 都映射到站点根部的 /images/x.jpg。
  const bankMatch = source.replace(/\\/g, '/').match(/(?:^|\/)images\/(.+)$/i);

  if (bankMatch) return imageBankUrl + '/' + bankMatch[1];

  return null;
}

function renderImageTag({ src, alt = '', title = '', className = '' }) {
  const normalized = normalizeImageSource(src);

  if (!normalized) {
    if (src) warnings.add('图片路径无法解析，已按原文输出：' + src);
    return null;
  }

  if (/^https?:\/\//i.test(normalized)) {
    warnings.add('引用了站外图片，部署环境的 CSP 会拦截它，建议放进 content/posts/images/：' + normalized);
  }

  const attributes = [
    'class="' + escapeAttribute(['post-image', className].filter(Boolean).join(' ')) + '"',
    'src="' + escapeAttribute(normalized) + '"',
    'alt="' + escapeAttribute(alt) + '"',
    'loading="lazy"',
    'decoding="async"',
  ];

  if (title) attributes.push('title="' + escapeAttribute(title) + '"');

  return '<img ' + attributes.join(' ') + ' />';
}

const allowedTags = new Set([
  'a',
  'br',
  'code',
  'del',
  'div',
  'em',
  'figcaption',
  'figure',
  'hr',
  'img',
  'p',
  'span',
  'strong',
  'sub',
  'sup',
]);
// 这些标签独占一段时整体作为原始 HTML 块输出，不再包进 <p>。
const blockContainers = ['figure', 'div', 'p'];
const voidTags = new Set(['br', 'hr', 'img']);
const allowedAttributes = new Set([
  'align',
  'alt',
  'class',
  'decoding',
  'height',
  'href',
  'id',
  'lang',
  'loading',
  'rel',
  'src',
  'target',
  'title',
  'width',
]);
const alignmentClasses = new Map([
  ['center', 'post-image--center'],
  ['left', 'post-image--left'],
  ['right', 'post-image--right'],
]);

function safeUrl(value) {
  const url = String(value);
  return /^(https?:\/\/|\/|#)/i.test(url) ? url : '#';
}

function collectTagAttributes(tagName, attributeSource) {
  const attributes = new Map();
  const classes = [];
  const pattern = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s"'=<>`]+))?/g;
  let match;

  while ((match = pattern.exec(attributeSource)) !== null) {
    const key = match[1].toLowerCase();

    if (key.startsWith('on') || !allowedAttributes.has(key)) continue;

    const rawValue = match[2] ?? '';
    const value = rawValue
      ? (/^["']/.test(rawValue) ? rawValue.slice(1, -1) : rawValue)
      : '';

    if (!value) continue;

    if (key === 'src') {
      if (tagName !== 'img') continue;

      const normalized = normalizeImageSource(value);

      if (!normalized) {
        warnings.add('图片路径无法解析，已跳过该 <img>：' + value);
        return null;
      }

      if (/^https?:\/\//i.test(normalized)) {
        warnings.add('引用了站外图片，部署环境的 CSP 会拦截它，建议放进 content/posts/images/：' + normalized);
      }

      attributes.set('src', normalized);
      continue;
    }

    if (key === 'href') {
      const safe = safeUrl(value);

      if (safe === '#') warnings.add('链接地址不在允许范围内，已替换为 #：' + value);

      attributes.set('href', safe);
      continue;
    }

    if (key === 'align') {
      const alignment = value.toLowerCase();
      const imageClass = alignmentClasses.get(alignment);

      if (imageClass) {
        // img 的 align 无法真正居中，改写成 margin 类；其余标签交给 text-align。
        classes.push(tagName === 'img' ? imageClass : 'text-' + alignment);
      }

      continue;
    }

    if (key === 'class') {
      classes.push(...value.replace(/[^a-zA-Z0-9 _-]/g, ' ').split(/\s+/).filter(Boolean));
      continue;
    }

    if (key === 'target') {
      if (value === '_blank') attributes.set('target', '_blank');
      continue;
    }

    if (key === 'width' || key === 'height') {
      if (/^\d{1,4}(px|%)?$/.test(value)) attributes.set(key, value);
      continue;
    }

    attributes.set(key, value);
  }

  return { attributes, classes };
}

function sanitizeTag(rawTag) {
  const match = rawTag.match(/^<\s*(\/?)\s*([a-zA-Z][a-zA-Z0-9-]*)([\s\S]*?)>$/);

  if (!match) return '';

  const closing = match[1] === '/';
  const name = match[2].toLowerCase();
  const attributeSource = match[3].replace(/\/\s*$/, '');

  if (!allowedTags.has(name)) {
    warnings.add('已忽略不支持的 HTML 标签：<' + name + '>');
    return '';
  }

  if (closing) return '</' + name + '>';

  const collected = collectTagAttributes(name, attributeSource);

  if (collected === null) return '';

  const { attributes, classes } = collected;

  if (name === 'img') {
    if (!attributes.has('src')) {
      warnings.add('发现没有 src 的 <img>，已跳过');
      return '';
    }

    classes.unshift('post-image');

    if (!attributes.has('alt')) attributes.set('alt', '');
    if (!attributes.has('loading')) attributes.set('loading', 'lazy');
    if (!attributes.has('decoding')) attributes.set('decoding', 'async');
  }

  if (name === 'a' && attributes.has('target') && !attributes.has('rel')) {
    attributes.set('rel', 'noopener noreferrer');
  }

  const serialized = [];

  if (classes.length) {
    serialized.push('class="' + escapeAttribute([...new Set(classes)].join(' ')) + '"');
  }

  for (const [key, value] of attributes) {
    serialized.push(key + '="' + escapeAttribute(value) + '"');
  }

  const markup = '<' + name + (serialized.length ? ' ' + serialized.join(' ') : '') + ' />';

  if (voidTags.has(name)) return markup;
  return markup.replace(/ \/>$/, '>');
}

/* ------------------------------------------------------------------ *
 * 内联与块级 Markdown 渲染
 * ------------------------------------------------------------------ */

function renderInline(value) {
  const source = String(value).replace(/<!--[\s\S]*?-->/g, '');
  const placeholders = [];
  const codePattern = new RegExp(templateTick + '([^' + templateTick + ']*)' + templateTick, 'g');

  // 占位符统一用「哨兵 + 序号 + 哨兵」，最后一步统一还原，避免转义顺序互相踩踏。
  const hold = (markup, sentinel) => {
    placeholders.push({ markup, sentinel });
    return sentinel + (placeholders.length - 1) + sentinel;
  };

  let html = source.replace(codePattern, (_, code) =>
    hold('<code>' + escapeHtml(code.replaceAll('\n', ' ')) + '</code>', '\u0000'),
  );

  // 写作时用 [<图片说明>] 占位，先整块保护起来，否则会被当成 HTML 标签吃掉。
  html = html.replace(/\[<[^\]>]*>\]/g, (span) => hold(escapeHtml(span), '\u0004'));

  // HTML 标签先抽出来单独消毒，剩下的文本再转义，避免 <img> 被当成普通文字。
  html = html.replace(/<\/?[a-zA-Z][^>]*>/g, (tag) => hold(sanitizeTag(tag), '\u0001'));

  // Markdown 图片 / 链接必须在转义前处理，否则 "title" 里的引号会变成 &quot; 导致匹配失败。
  html = html.replace(
    /!\[([^\]]*)\]\(\s*([^)\s]+)(?:\s+"([^"]*)")?\s*\)/g,
    (whole, alt, src, title) => {
      const markup = renderImageTag({ src, alt, title });
      return markup === null ? whole : hold(markup, '\u0002');
    },
  );
  html = html.replace(
    /\[([^\]]+)\]\(([^\s)]+)(?:\s+"([^"]*)")?\)/g,
    (_, label, url, title) => {
      const titleAttribute = title ? ' title="' + escapeAttribute(title) + '"' : '';
      return hold(
        '<a href="' + escapeAttribute(safeUrl(url)) + '"' + titleAttribute + '>' +
        renderInline(label) + '</a>',
        '\u0003',
      );
    },
  );

  html = escapeHtml(html);
  html = html.replace(/(\\+|[ \t]*)\n/g, (_, ending) => {
    if (ending.startsWith('\\')) {
      const literal = '\\'.repeat(Math.floor(ending.length / 2));
      return literal + (ending.length % 2 === 1 ? '<br />' : ' ');
    }
    return ending.endsWith('  ') ? '<br />' : ' ';
  });
  // 转义的波浪号作为正文保留，只有独立的双波浪号才能配对。
  html = html.replace(/\\~/g, () => hold('~', '\u0004'));
  html = html.replace(/(?<!~)~~(?!~)(.+?)(?<!~)~~(?!~)/g, (whole, text) =>
    text.trim() ? '<del>' + text + '</del>' : whole,
  );
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  html = html.replace(/_([^_]+)_/g, '<em>$1</em>');

  return html.replace(/([\u0000-\u0004])(\d+)\1/g, (whole, sentinel, index) => {
    const entry = placeholders[Number(index)];
    return entry && entry.sentinel === sentinel ? entry.markup : whole;
  });
}

function renderParagraph(lines) {
  return '<p>' + renderInline(lines.join('\n').trimEnd()) + '</p>';
}

function splitTableRow(line) {
  const row = line.trim();
  const cells = [];
  let start = 0;

  // 跳过行内代码和转义字符，只用独立的竖线分列。首尾竖线可省略。
  for (const match of row.matchAll(/`[^`]*`|\\[\\|]|\|/g)) {
    if (match[0] !== '|') continue;
    if (match.index > 0) cells.push(row.slice(start, match.index));
    start = match.index + 1;
  }

  if (start < row.length) cells.push(row.slice(start));
  return cells.map(cell => cell.trim().replaceAll('\\|', '|'));
}

function renderTable(header, separators, rows) {
  const attributes = separators.map(marker => {
    if (marker.startsWith(':') && marker.endsWith(':')) return ' class="text-center"';
    if (marker.endsWith(':')) return ' class="text-right"';
    if (marker.startsWith(':')) return ' class="text-left"';
    return '';
  });

  const renderRow = (cells, tag) => {
    const scope = tag === 'th' ? ' scope="col"' : '';
    // 按表头列数补齐缺少的单元格，忽略多出的列。
    const content = attributes.map((alignment, index) =>
      `<${tag}${scope}${alignment}>${renderInline(cells[index] ?? '')}</${tag}>`,
    );
    return '<tr>' + content.join('') + '</tr>';
  };

  const head = '<thead>' + renderRow(header, 'th') + '</thead>';
  const body = rows.map(line => renderRow(splitTableRow(line), 'td')).join('\n');
  return '<div class="table-scroll" tabindex="0"><table>' + head +
    (body ? '<tbody>' + body + '</tbody>' : '') + '</table></div>';
}

// 正文和引用共用块边界。分隔行前一行是表头，更早的文字仍是普通段落。
function renderTextBlock(lines) {
  for (let index = 1; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line.includes('|') || !/^[\s:|-]+$/.test(line)) continue;

    const separators = splitTableRow(line);
    if (!separators.length || !separators.every(cell => /^:?-+:?$/.test(cell))) continue;

    const header = splitTableRow(lines[index - 1]);
    if (header.length !== separators.length) continue;

    const prefix = index > 1 ? renderParagraph(lines.slice(0, index - 1)) + '\n' : '';
    return prefix + renderTable(header, separators, lines.slice(index + 1));
  }

  return renderParagraph(lines);
}

function renderQuoteText(texts) {
  const blocks = [];
  let paragraph = [];
  let listType = null;

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push(renderTextBlock(paragraph));
      paragraph = [];
    }
  };

  const closeList = () => {
    if (listType) {
      blocks.push('</' + listType + '>');
      listType = null;
    }
  };

  for (const text of texts) {
    const trimmed = String(text).trim();

    if (!trimmed) {
      flushParagraph();
      closeList();
      continue;
    }

    const unorderedItem = trimmed.match(/^[-*]\s+(.+)$/);
    const orderedItem = trimmed.match(/^\d+\.\s+(.+)$/);

    if (unorderedItem || orderedItem) {
      flushParagraph();
      const nextListType = unorderedItem ? 'ul' : 'ol';

      if (listType !== nextListType) {
        closeList();
        listType = nextListType;
        blocks.push('<' + nextListType + '>');
      }

      blocks.push('<li>' + renderInline((unorderedItem ?? orderedItem)[1]) + '</li>');
      continue;
    }

    closeList();
    paragraph.push(text.trimStart());
  }

  flushParagraph();
  closeList();
  return blocks.join('\n');
}

function renderQuoteLevel(entries, level) {
  const output = [];
  let index = 0;

  while (index < entries.length) {
    if (entries[index].depth < level) {
      index += 1;
      continue;
    }

    if (entries[index].depth === level) {
      const texts = [];

      while (index < entries.length && entries[index].depth === level) {
        texts.push(entries[index].text);
        index += 1;
      }

      output.push(renderQuoteText(texts));
      continue;
    }

    const subtree = [];

    while (index < entries.length && entries[index].depth > level) {
      subtree.push(entries[index]);
      index += 1;
    }

    output.push('<blockquote>' + renderQuoteLevel(subtree, level + 1) + '</blockquote>');
  }

  return output.filter(Boolean).join('\n');
}

function renderQuotes(entries) {
  const inner = renderQuoteLevel(entries, 1);
  return inner ? '<blockquote>' + inner + '</blockquote>' : '';
}

export function renderMarkdown(source, headings = []) {
  const lines = String(source)
    .replace(/\r\n/g, '\n')
    // 代码示例里的 HTML 注释也是源码，只有围栏外的注释需要移除。
    .replace(/^```[^\n]*\n[\s\S]*?^```[ \t]*$|<!--[\s\S]*?-->/gm,
      block => block.startsWith('<!--') ? '' : block)
    .split('\n');
  const html = [];
  let paragraph = [];
  let listType = null;
  let codeLines = null;
  let codeLanguage = '';
  let rawBlock = null;
  let quotes = [];
  const fencePattern = /^```[ \t]*([\w+#-]*)[ \t]*$/;

  const flushParagraph = () => {
    if (paragraph.length) {
      html.push(renderTextBlock(paragraph));
      paragraph = [];
    }
  };

  const flushQuotes = () => {
    if (quotes.length) {
      html.push(renderQuotes(quotes));
      quotes = [];
    }
  };

  const closeList = () => {
    if (listType) {
      html.push('</' + listType + '>');
      listType = null;
    }
  };

  // 一个块开始时把前面攒的段落、列表、引用一起收尾。
  const breakBlocks = () => {
    flushParagraph();
    closeList();
    flushQuotes();
  };

  const flushCode = () => {
    if (codeLines !== null) {
      const languageClass = codeLanguage
        ? ' class="language-' + escapeAttribute(codeLanguage) + '"'
        : '';
      const code = highlightCode(codeLines.join('\n'), codeLanguage);
      html.push('<pre><code' + languageClass + '>' + code + '</code></pre>');
      codeLines = null;
      codeLanguage = '';
    }
  };

  const openingBlockTag = (line) => {
    const match = line.match(/^\s*<([a-zA-Z][a-zA-Z0-9]*)[\s>]/);

    if (!match) return null;

    const tag = match[1].toLowerCase();
    return blockContainers.includes(tag) ? tag : null;
  };

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
    const line = lines[lineIndex];

    // 多行 HTML 块（<p align="center">…</p>、<figure>…</figure>）整体输出，
    // 既不会把块级元素塞进 <p>，也让图片居中生效。
    if (rawBlock !== null) {
      rawBlock.lines.push(line.trim());

      if (new RegExp('</' + rawBlock.tag + '\\s*>', 'i').test(line)) {
        html.push(renderInline(rawBlock.lines.join(' ')));
        rawBlock = null;
      }

      continue;
    }

    if (codeLines !== null) {
      if (line.trimEnd() === '```') flushCode();
      else codeLines.push(line);
      continue;
    }

    const fence = line.match(fencePattern);
    if (fence) {
      breakBlocks();
      codeLines = [];
      codeLanguage = fence[1].toLowerCase();
      continue;
    }

    const isBlank = !line.trim();

    // 引用块：空行之后仍跟着 > 行时继续留在同一个引用里，否则收尾。
    if (!isBlank && !/^\s*</.test(line.trim())) {
      const blockquote = line.match(/^((?:>)+)\s?(.*)$/);

      if (blockquote) {
        // 只收掉段落和列表，引用本身要继续累积，不能整块 flush。
        flushParagraph();
        closeList();
        quotes.push({ depth: blockquote[1].length, text: blockquote[2] });
        continue;
      }
    }

    if (isBlank) {
      const nextNonBlank = lines.slice(lineIndex + 1).find((candidate) => candidate.trim());

      if (quotes.length && nextNonBlank && /^\s*>/.test(nextNonBlank)) {
        continue;
      }

      breakBlocks();
      continue;
    }

    if (/^\s*<figure[\s>]/i.test(line)) {
      breakBlocks();

      if (/<\/figure\s*>\s*$/i.test(line)) {
        html.push(renderInline(line.trim()));
      } else {
        rawBlock = { tag: 'figure', lines: [line.trim()] };
      }
      continue;
    }

    const blockTag = openingBlockTag(line);
    if (blockTag) {
      breakBlocks();

      if (new RegExp('</' + blockTag + '\\s*>', 'i').test(line)) {
        html.push(renderInline(line.trim()));
      } else {
        rawBlock = { tag: blockTag, lines: [line.trim()] };
      }
      continue;
    }

    // 单独占一行的图片 / 分隔线，直接作为块级 HTML 输出。
    if (/^\s*<(?:img|hr|br)\b[^>]*>\s*$/i.test(line)) {
      breakBlocks();
      html.push(renderInline(line.trim()));
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      breakBlocks();
      const level = heading[1].length;
      const id = `section-${headings.length + 1}`;
      const content = renderInline(heading[2]);
      // Keep escaped text without nesting another link inside the TOC link.
      const label = content.replace(/<[^>]+>/g, '').trim() || `小节 ${headings.length + 1}`;
      headings.push({ id, level, label });
      html.push(`<h${level} id="${id}" tabindex="-1">${content}</h${level}>`);
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      breakBlocks();
      html.push('<hr />');
      continue;
    }

    const unorderedItem = line.match(/^[-*]\s+(.+)$/);
    const orderedItem = line.match(/^\d+\.\s+(.+)$/);
    if (unorderedItem || orderedItem) {
      // 只收掉段落和引用；列表本身要继续累积，否则每个列表项都会新开一个 <ul>。
      flushParagraph();
      flushQuotes();
      const nextListType = unorderedItem ? 'ul' : 'ol';
      if (listType !== nextListType) {
        closeList();
        listType = nextListType;
        html.push('<' + listType + '>');
      }
      html.push('<li>' + renderInline((unorderedItem ?? orderedItem)[1]) + '</li>');
      continue;
    }

    // 引用块里的裸文本（含 markdown 列表行）继续归入引用，而不是新段落。
    if (quotes.length && listType === null && !paragraph.length) {
      quotes.push({ depth: 1, text: line });
      continue;
    }

    closeList();
    paragraph.push(line.trimStart());
  }

  if (rawBlock !== null) {
    html.push(renderInline(rawBlock.lines.join(' ')));
  }

  breakBlocks();
  flushCode();
  return html.join('\n');
}
