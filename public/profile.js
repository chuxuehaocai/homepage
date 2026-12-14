const links = [...document.querySelectorAll('.chapters a:not(.up)')];
const sections = links.map(link => document.querySelector(link.hash));
const side = document.querySelector('.profile-side');
const character = side.querySelector('.character');
const animal = character.querySelector('.animal');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const characters = [
  ['frog', '54CA31'],
  ['spider', 'FF7B00'],
  ['fish', '328FF2'],
  ['owl', '328FF2'],
  ['rabbit', 'FFFFFF'],
];
let chapter = 0;
let current = 0;

function showCharacter(index) {
  if (current === index) return;
  current = index;
  const [name, color] = characters[index];
  side.style.setProperty('--ink', '#' + color);
  animal.setAttribute('href', `/art/characters.svg#${name}`);
  side.querySelector('.animal-name').textContent = name;
  side.querySelector('.animal-color').textContent = color;
  if (motion.matches) {
    animal.animate([{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], {
      duration: 250, easing: 'cubic-bezier(.2,.8,.25,1)',
    });
  }
}

function followReading() {
  const next = sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .35);
  if (next < 0 || chapter === next) return;
  links[chapter].removeAttribute('aria-current');
  links[next].setAttribute('aria-current', 'location');
  chapter = next;
  showCharacter(chapter);
}

character.disabled = false;
character.addEventListener('click', () => showCharacter((current + 1) % characters.length));
window.addEventListener('scroll', followReading, { passive: true });
window.addEventListener('resize', followReading);
followReading();
