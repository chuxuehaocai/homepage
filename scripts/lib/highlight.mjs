import hljs from 'highlight.js/lib/core';
import c from 'highlight.js/lib/languages/c';
import cpp from 'highlight.js/lib/languages/cpp';
import csharp from 'highlight.js/lib/languages/csharp';
import java from 'highlight.js/lib/languages/java';
import kotlin from 'highlight.js/lib/languages/kotlin';
import python from 'highlight.js/lib/languages/python';
import rust from 'highlight.js/lib/languages/rust';
import { escapeHtml } from './html.mjs';

const highlighter = hljs.newInstance();
for (const [name, grammar] of Object.entries({ c, cpp, csharp, java, kotlin, python, rust })) {
  highlighter.registerLanguage(name, grammar);
}
highlighter.registerAliases(['python3', 'py3'], { languageName: 'python' });

export function highlightCode(code, language) {
  if (!highlighter.getLanguage(language)) return escapeHtml(code);
  return highlighter.highlight(code, { language, ignoreIllegals: true }).value;
}
