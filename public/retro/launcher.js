import { bindTranslations } from '../language.js';
import { ArcadeError, t } from './i18n.js';

bindTranslations('[data-i18n="retro"]', t);

const $ = selector => document.querySelector(selector);
let launching = false;
let setupError;

function renderError() {
  $('#setup-error').textContent = setupError?.message ?? '';
}

function clearError() {
  setupError = null;
  renderError();
}

document.addEventListener('localechange', renderError);

// Native file input captions follow the browser locale, even after switching languages.
for (const input of document.querySelectorAll('#drives input[type=file], #swap-form input[type=file]')) {
  const picker = document.createElement('span');
  picker.className = 'file-picker';
  const caption = document.createElement('span');
  caption.setAttribute('aria-hidden', 'true');
  input.before(picker);
  picker.append(input, caption);

  function renderCaption() {
    const { files } = input;
    if (files.length > 1) caption.textContent = t('已选 {count} 个文件', { count: files.length });
    else if (files.length) caption.textContent = files[0].name;
    else if (input.hasAttribute('webkitdirectory')) caption.textContent = t('选择目录');
    else caption.textContent = t(input.multiple ? '选择多个文件' : '选择文件');
  }
  input.addEventListener('change', renderCaption);
  input.form.addEventListener('reset', () => setTimeout(renderCaption, 0));
  document.addEventListener('localechange', renderCaption);
  renderCaption();
}

async function launch(game) {
  if (launching) return;
  launching = true;
  clearError();
  try {
    if (game.form) {
      const consoleModule = await import('./dosbox.js');
      game.machine = consoleModule.settings(game.form);
      game.keyboard = consoleModule.dosKeys;
      game.connect = consoleModule.connectConsole;
    }
    const { start } = await import('./player.js');
    await start(game);
  } catch (cause) {
    setupError = cause instanceof ArcadeError ? cause : new ArcadeError('播放器加载失败，请刷新后重试。');
    renderError();
  } finally {
    launching = false;
  }
}

$('#machine').onsubmit = event => {
  event.preventDefault();
  launch({ title: 'DOSBox', form: event.target });
};
$('#machine').onreset = clearError;
for (const button of document.querySelectorAll('.game')) {
  button.onclick = () => launch({ file: button.dataset.file, title: button.querySelector('strong').textContent });
}
function openRom(rom) {
  if (rom) launch({ rom, title: rom.name });
}
$('#choose').onclick = () => $('#rom').click();
$('#rom').onchange = event => {
  openRom(event.target.files[0]);
  event.target.value = '';
};
const drop = $('#drop');
drop.ondragover = event => { event.preventDefault(); drop.classList.add('over'); };
drop.ondragleave = () => drop.classList.remove('over');
drop.ondrop = event => {
  event.preventDefault();
  drop.classList.remove('over');
  openRom(event.dataTransfer.files[0]);
};
