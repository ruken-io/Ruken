// Mockup helpers: drawn stand-ins for game clips (no real clips are used) and the icon set.
const ICONS = {
  heart: '<path d="M12 20s-7-4.4-9.2-8.6C1.4 8.6 3 5 6.4 5c2 0 3.2 1 5.6 3.4C14.4 6 15.6 5 17.6 5 21 5 22.6 8.6 21.2 11.4 19 15.6 12 20 12 20z"/>',
  save: '<path d="M6 3.5h12v17l-6-4.2-6 4.2z"/>',
  repost: '<path d="M4 10V8a3 3 0 0 1 3-3h11"/><path d="M15 2l3 3-3 3"/><path d="M20 14v2a3 3 0 0 1-3 3H6"/><path d="M9 22l-3-3 3-3"/>',
  share: '<path d="M21 3L10 14"/><path d="M21 3l-7 18-4-7-7-4z"/>',
  taste: '<path d="M4 7h10"/><path d="M18 7h2"/><circle cx="16" cy="7" r="2"/><path d="M4 17h2"/><path d="M10 17h10"/><circle cx="8" cy="17" r="2"/>',
  muted: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5"/><path d="M21 9.5l-5 5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  play: '<path d="M7 4.5v15l13-7.5z"/>',
  home: '<path d="M3.5 11L12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/>',
  you: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1.2-4 4-6 7.5-6s6.3 2 7.5 6"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
};
function icon(name, cls = '') {
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
}

// A bright platformer frame: the kind of busy, colourful clip the glass has to read over.
const SCENES = {
  moss: `<svg viewBox="0 0 820 1180" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd3ff"/><stop offset=".55" stop-color="#ffe2a8"/><stop offset="1" stop-color="#ffb37a"/></linearGradient>
      <radialGradient id="sun" cx=".72" cy=".22" r=".2"><stop offset="0" stop-color="#fff7d6"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="820" height="1180" fill="url(#sky)"/>
    <rect width="820" height="1180" fill="url(#sun)"/>
    <circle cx="590" cy="260" r="70" fill="#fff4c9"/>
    <path d="M0 640 Q150 520 300 600 T620 560 T820 600 V1180 H0z" fill="#6fbf73"/>
    <path d="M0 760 Q200 660 420 740 T820 700 V1180 H0z" fill="#3f9a5b"/>
    <path d="M0 900 Q260 820 520 890 T820 860 V1180 H0z" fill="#23734a"/>
    <g fill="#8b5a2b"><rect x="120" y="800" width="160" height="36" rx="8"/><rect x="430" y="690" width="200" height="36" rx="8"/><rect x="250" y="560" width="140" height="36" rx="8"/></g>
    <g fill="#4caf50"><rect x="120" y="790" width="160" height="14" rx="7"/><rect x="430" y="680" width="200" height="14" rx="7"/><rect x="250" y="550" width="140" height="14" rx="7"/></g>
    <g fill="#ffd23f" stroke="#c98d00" stroke-width="4"><circle cx="300" cy="500" r="16"/><circle cx="345" cy="500" r="16"/><circle cx="480" cy="630" r="16"/><circle cx="525" cy="630" r="16"/><circle cx="570" cy="630" r="16"/></g>
    <g transform="translate(470 600)"><rect x="0" y="0" width="56" height="64" rx="16" fill="#e8455f"/><circle cx="18" cy="22" r="8" fill="#fff"/><circle cx="40" cy="22" r="8" fill="#fff"/><circle cx="20" cy="24" r="4" fill="#111"/><circle cx="42" cy="24" r="4" fill="#111"/><rect x="6" y="-14" width="44" height="18" rx="8" fill="#2a7de1"/></g>
    <g fill="#ffffff" opacity=".85"><ellipse cx="160" cy="200" rx="80" ry="26"/><ellipse cx="210" cy="180" rx="60" ry="30"/><ellipse cx="660" cy="420" rx="70" ry="22"/></g>
    <g fill="#1f5e3c"><circle cx="60" cy="980" r="70"/><circle cx="760" cy="1000" r="90"/></g>
    <g fill="#9b6bff" transform="translate(180 735)"><path d="M0 50 Q20 0 40 50z"/><circle cx="20" cy="30" r="6" fill="#fff"/></g>
  </svg>`,
};

function mountScenes() {
  document.querySelectorAll('[data-scene]').forEach((el, i) => {
    el.innerHTML = SCENES[el.dataset.scene].replace(/id="(\w+)"/g, `id="$1${i}"`).replace(/url\(#(\w+)\)/g, `url(#$1${i})`);
  });
  document.querySelectorAll('[data-icon]').forEach((el) => { el.outerHTML = icon(el.dataset.icon, el.className); });
}
document.addEventListener('DOMContentLoaded', mountScenes);
