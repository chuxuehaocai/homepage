const paths = {
  external: 'M6 18 18 6M7 6h11v11',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5',
  globe: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM2.5 12h19M12 2.5c-5.3 5-5.3 14 0 19 5.3-5 5.3-14 0-19Z',
  search: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM16 16l5 5',
  close: 'M6 6l12 12M6 18 18 6',
  rss: 'M4 5a15 15 0 0 1 15 15M4 11a9 9 0 0 1 9 9M6.5 19a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Z',
  copy: 'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM16 5q0-2-2-2H5q-2 0-2 2v9q0 2 2 2',
  check: 'm4 12 5 5L20 6',
  github: 'M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.86c-2.78.61-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.64.35-1.08.64-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.56 4.93.36.31.68.92.68 1.86v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z',
};

export function icon(name) {
  return `<svg class="icon icon-${name}" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
}

export function moonIcon() {
  return `<svg class="icon icon-moon" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24">
    <path d="M10.2 2.35a.8.8 0 0 1 .87 1.19A8.1 8.1 0 0 0 20.5 15a.8.8 0 0 1 .96 1.09A10 10 0 1 1 10.2 2.35Z"/>
    <path class="moon-star" d="M17.5 2.35c.18 0 .33.12.38.31.6 2.6 1.24 3.24 3.84 3.84a.39.39 0 0 1 0 .76c-2.6.6-3.24 1.24-3.84 3.84a.39.39 0 0 1-.76 0c-.6-2.6-1.24-3.24-3.84-3.84a.39.39 0 0 1 0-.76c2.6-.6 3.24-1.24 3.84-3.84.05-.19.2-.31.38-.31Z"/>
  </svg>`;
}

const emblems = {
  blog: `<g transform="rotate(-9 120 120)">
    <path class="back-plane" fill="url(#base)" d="M10 66Q10 53 24 53Q83 48 120 74Q157 48 216 53Q230 53 230 66V182Q230 195 216 195Q155 191 133 206Q120 215 107 206Q85 191 24 195Q10 195 10 182Z"/>
    <path class="front-plane" fill="url(#front)" d="M120 69Q83 37 42 34Q29 33 29 46V155Q29 167 41 168Q86 171 120 199Z"/>
    <path class="turn-plane" fill="url(#fold)" d="M120 69Q156 37 198 34Q211 33 211 46V155Q211 167 199 168Q154 171 120 199Z"/>
    <g class="details" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round">
      <path pathLength="1" d="M56 79q22 4 38 15"/><path pathLength="1" d="M56 110q22 4 38 15"/>
      <path pathLength="1" d="M146 94q16-11 38-15"/><path pathLength="1" d="M146 125q10-7 20-10"/>
    </g>
  </g>`,
  images: `<g transform="rotate(9 120 120)">
    <g transform="rotate(-23 120 120) translate(12 -22)">
      <rect class="back-plane" fill="url(#base)" x="18" y="38" width="184" height="156" rx="36"/>
    </g>
    <g class="front-plane">
      <clipPath id="frame"><rect x="40" y="46" width="186" height="156" rx="36"/></clipPath>
      <g clip-path="url(#frame)">
        <rect x="40" y="46" width="186" height="156" fill="url(#front)"/>
        <path class="turn-plane" fill="url(#fold)" d="m40 174 41-43q12-13 26 0l19 19 41-41q13-14 27 0l36 37v65H40Z"/>
        <path fill="#c1ffba" opacity=".65" d="m40 174 41-43q12-13 26 0l73 73H40Z"/>
        <circle class="light" fill="#fff" cx="102" cy="90" r="17"/>
      </g>
    </g>
  </g>`,
  retro: `<g transform="rotate(-12 120 120)">
    <path class="back-plane" fill="url(#base)" d="M19 106Q25 57 72 57h96q47 0 53 49l12 65c6 36-34 51-53 28l-27-32H87l-27 32c-19 23-59 8-53-28Z"/>
    <rect class="front-plane" x="20" y="48" width="200" height="116" rx="58" fill="url(#front)"/>
    <circle class="turn-plane" cx="162" cy="106" r="58" fill="url(#fold)"/>
    <g class="details" fill="none" stroke="white" stroke-linecap="round" stroke-width="15">
      <path pathLength="1" d="M51 106h46"/><path pathLength="1" d="M74 83v46"/>
    </g>
    <g class="light" fill="white"><circle cx="150" cy="119" r="11"/><circle cx="177" cy="92" r="11"/></g>
  </g>`,
};

function illustration(section) {
  return `<div class="orbit" aria-hidden="true">
    <svg class="emblem" viewBox="0 0 240 240" width="240" height="240">
      <defs>
        <linearGradient id="base" x2=".85" y2="1">
          <stop stop-color="var(--high)"/><stop offset=".55" stop-color="var(--core)"/><stop offset="1" stop-color="var(--deep)"/>
        </linearGradient>
        <radialGradient id="front" cx=".85" cy=".95" r="1.1">
          <stop stop-color="var(--flare)"/><stop offset=".55" stop-color="var(--core)"/><stop offset="1" stop-color="var(--high)"/>
        </radialGradient>
        <radialGradient id="fold" cx="0" cy=".85" r="1">
          <stop stop-color="var(--flare)"/><stop offset=".5" stop-color="var(--deep)"/><stop offset="1" stop-color="var(--core)"/>
        </radialGradient>
      </defs>
      ${emblems[section]}
    </svg>
  </div>`;
}

export function masthead(section, title, subject) {
  return `<div class="masthead">
    <div class="masthead-copy">
      <h1 data-i18n>${title}</h1>
      <search class="search" hidden>
        ${icon('search')}
        <input type="search" placeholder="搜索${subject}" aria-label="搜索${subject}" data-i18n aria-keyshortcuts="/" autocomplete="off" />
        <kbd aria-hidden="true">/</kbd>
        <button type="button" class="icon-button" aria-label="清空搜索" data-i18n hidden>${icon('close')}</button>
      </search>
    </div>
    ${illustration(section)}
  </div>`;
}
