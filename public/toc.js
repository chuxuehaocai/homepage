const nav = document.getElementById('post-toc');
const trigger = document.querySelector('.toc-trigger');
const list = nav.querySelector('.toc-links');
const links = [...list.querySelectorAll('a')];
const sections = links.map(link => document.getElementById(link.hash.slice(1)));
let current = links[0];

function revealCurrent(animate = false) {
  if (!list.clientHeight) return;
  const top = current.offsetTop;
  const height = current.offsetHeight;
  list.style.setProperty('--current-top', top + 'px');
  list.style.setProperty('--current-height', height + 'px');

  if (top < list.scrollTop || top + height > list.scrollTop + list.clientHeight) {
    list.scrollTo({
      top: top - (list.clientHeight - height) / 2,
      behavior: animate ? 'auto' : 'instant',
    });
  }
}

function followReading() {
  const nearEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const threshold = Math.min(innerHeight * .25, 160);
  const index = nearEnd ? sections.length - 1 :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold);
  const next = links[Math.max(0, index)];
  if (next === current) return;
  current.removeAttribute('aria-current');
  current = next;
  current.setAttribute('aria-current', 'location');
  revealCurrent(true);
}

function syncLayout() {
  nav.toggleAttribute('popover', getComputedStyle(trigger).display !== 'none');
  followReading();
  revealCurrent();
}

trigger.hidden = !('popover' in nav);
nav.addEventListener('toggle', () => revealCurrent());
nav.addEventListener('click', event => {
  if (event.target.closest('a') && nav.hasAttribute('popover')) nav.hidePopover();
});
window.addEventListener('scroll', followReading, { passive: true });
window.addEventListener('resize', syncLayout);
window.addEventListener('pageshow', syncLayout);
document.addEventListener('localechange', syncLayout);
document.fonts.ready.then(syncLayout);
new ResizeObserver(followReading).observe(document.querySelector('.post-column'));
syncLayout();
