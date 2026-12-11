const CURVE = new URLSearchParams(location.search).get("curve"); if (CURVE) document.documentElement.dataset.curve = CURVE;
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
  pause: '<path d="M8 5v14"/><path d="M16 5v14"/>',
  home: '<path d="M3.5 11L12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/>',
  you: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1.2-4 4-6 7.5-6s6.3 2 7.5 6"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  up: '<path d="M5 15l7-7 7 7"/>',
  down: '<path d="M5 9l7 7 7-7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  dl: '<path d="M12 4v11"/><path d="M7 10.5l5 5 5-5"/><path d="M5 20h14"/>',
  block: '<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18"/><path d="M7 15h4"/>',
  full: '<path d="M4 9V4h5"/><path d="M20 9V4h-5"/><path d="M4 15v5h5"/><path d="M20 15v5h-5"/>',
  unfull: '<path d="M9 4v5H4"/><path d="M15 4v5h5"/><path d="M9 20v-5H4"/><path d="M15 20v-5h5"/>',
  restart: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/>',
  flag: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
  nowifi: '<path d="M2 8.5a15 15 0 0 1 20 0"/><path d="M5.5 12a10 10 0 0 1 13 0"/><path d="M9 15.5a5 5 0 0 1 6 0"/><path d="M12 19h.01"/><path d="M3 3l18 18"/>',
  pad: '<rect x="2.5" y="7" width="19" height="10" rx="5"/><path d="M7.5 10v4"/><path d="M5.5 12h4"/><circle cx="15.5" cy="11" r=".9"/><circle cx="17.8" cy="13.2" r=".9"/>',
  sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9a4.5 4.5 0 0 1 0 6"/><path d="M18.5 6.5a8 8 0 0 1 0 11"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
  link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L11.6 6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4L12.4 18"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  del: '<path d="M9 5h11v14H9l-6-7z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
  todo: '<circle cx="12" cy="12" r="8"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="3"/><path d="M4.5 7.5l7.5 5.5 7.5-5.5"/>',
  chat: '<path d="M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-4.5 3.5V17.5H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z"/>',
  film: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M7.5 5v14M16.5 5v14M3.5 9.5h4M3.5 14.5h4M16.5 9.5h4M16.5 14.5h4"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  verified: '<path class="vfill" d="M12 2.5l2.4 1.8 3-.1.9 2.8 2.4 1.8-.9 2.8.9 2.8-2.4 1.8-.9 2.8-3-.1L12 21.5l-2.4-1.8-3 .1-.9-2.8-2.4-1.8.9-2.8-.9-2.8 2.4-1.8.9-2.8 3 .1z"/><path class="vtick" d="M8.3 12.2l2.5 2.5 4.9-5"/>',
  business: '<rect class="vfill" x="3" y="3" width="18" height="18" rx="5"/><path class="vtick" d="M8.3 12.2l2.5 2.5 4.9-5"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  apple: '<path d="M15.5 4.5c-.9 1-2 1.5-3 1.4-.1-1 .4-2.1 1.1-2.8.8-.8 2-1.3 2.9-1.3.1 1-.3 2-1 2.7z"/><path d="M12 7.5c1 0 2-.7 3.3-.7 1 0 2.5.5 3.3 1.9-2.9 1.6-2.4 5.7.5 6.8-.6 1.6-1.6 3.6-3 4.3-1.2.6-2-.3-3.7-.3s-2.6.9-3.8.3C6.4 18.8 4.5 15 4.5 12c0-3 1.9-4.8 4-4.8 1.3 0 2.5.3 3.5.3z"/>',
  gpay: '<path d="M20 12.2c0-.6-.1-1.2-.2-1.7H12v3.3h4.5a4 4 0 0 1-1.7 2.6"/><path d="M14.8 16.4A6.5 6.5 0 1 1 16.6 7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.5v.01"/>',
  noads: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M4 4l16 16"/>',
  devices: '<rect x="2" y="5" width="14" height="10" rx="1.5"/><path d="M1 18h16"/><rect x="18" y="8" width="5" height="11" rx="1"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  laptop: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
  tablet: '<rect x="4.5" y="3" width="15" height="18" rx="2.5"/><path d="M11 18h2"/>',
  bin: '<path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>',
  photo: '<rect x="3" y="7" width="18" height="13" rx="3"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8.5 7l1.5-2.5h4L15.5 7"/>',
  camera: '<rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="M15.5 10.5l6-3.5v10l-6-3.5z"/>',
  live: '<circle cx="12" cy="12" r="2.5"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.9 4.9a10 10 0 0 0 0 14.2M19.1 4.9a10 10 0 0 1 0 14.2"/>',
  games: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  image: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M20.5 16l-5-5-8 8"/>',
  bag: '<path d="M5 8h14l-1.2 12H6.2z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  reply: '<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 0 1 6 6v1"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.6 9.2c-.5-.8-1.5-1.3-2.6-1.3-1.5 0-2.6.8-2.6 2s1.1 1.6 2.6 2 2.7.8 2.7 2.1-1.2 2.1-2.7 2.1c-1.2 0-2.2-.5-2.7-1.4"/><path d="M12 6.2v1.7M12 16.1v1.7"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6"/><path d="M12 16.8v.01"/>',
  bars: '<path d="M5 20V11"/><path d="M10 20V5"/><path d="M15 20v-7"/><path d="M20 20V8"/>',
  code: '<path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5"/>',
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
  // The same platformer, framed wide (16:9), for screens held sideways.
  mossWide: `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd3ff"/><stop offset=".6" stop-color="#ffe2a8"/><stop offset="1" stop-color="#ffb37a"/></linearGradient>
      <radialGradient id="sun" cx=".78" cy=".2" r=".22"><stop offset="0" stop-color="#fff7d6"/><stop offset="1" stop-color="#fff7d6" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1600" height="900" fill="url(#sky)"/>
    <rect width="1600" height="900" fill="url(#sun)"/>
    <circle cx="1250" cy="180" r="70" fill="#fff4c9"/>
    <path d="M0 480 Q250 380 520 450 T1080 420 T1600 450 V900 H0z" fill="#6fbf73"/>
    <path d="M0 580 Q360 500 760 560 T1600 540 V900 H0z" fill="#3f9a5b"/>
    <path d="M0 700 Q420 640 860 690 T1600 670 V900 H0z" fill="#23734a"/>
    <g fill="#8b5a2b"><rect x="180" y="600" width="200" height="36" rx="8"/><rect x="700" y="520" width="240" height="36" rx="8"/><rect x="440" y="400" width="170" height="36" rx="8"/><rect x="1120" y="440" width="200" height="36" rx="8"/></g>
    <g fill="#4caf50"><rect x="180" y="590" width="200" height="14" rx="7"/><rect x="700" y="510" width="240" height="14" rx="7"/><rect x="440" y="390" width="170" height="14" rx="7"/><rect x="1120" y="430" width="200" height="14" rx="7"/></g>
    <g fill="#ffd23f" stroke="#c98d00" stroke-width="4"><circle cx="490" cy="350" r="16"/><circle cx="535" cy="350" r="16"/><circle cx="760" cy="470" r="16"/><circle cx="805" cy="470" r="16"/><circle cx="850" cy="470" r="16"/><circle cx="1180" cy="390" r="16"/><circle cx="1225" cy="390" r="16"/></g>
    <g transform="translate(740 446)"><rect x="0" y="0" width="56" height="64" rx="16" fill="#e8455f"/><circle cx="18" cy="22" r="8" fill="#fff"/><circle cx="40" cy="22" r="8" fill="#fff"/><circle cx="20" cy="24" r="4" fill="#111"/><circle cx="42" cy="24" r="4" fill="#111"/><rect x="6" y="-14" width="44" height="18" rx="8" fill="#2a7de1"/></g>
    <g fill="#ffffff" opacity=".85"><ellipse cx="260" cy="140" rx="90" ry="28"/><ellipse cx="320" cy="120" rx="70" ry="32"/><ellipse cx="980" cy="230" rx="80" ry="24"/></g>
    <g fill="#1f5e3c"><circle cx="80" cy="800" r="80"/><circle cx="1520" cy="820" r="100"/></g>
    <g fill="#9b6bff" transform="translate(250 545)"><path d="M0 50 Q20 0 40 50z"/><circle cx="20" cy="30" r="6" fill="#fff"/></g>
  </svg>`,
  // A night racer: dark, neon, high contrast.
  neon: `<svg viewBox="0 0 820 1180" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b0b3a"/><stop offset=".6" stop-color="#5a1a7a"/><stop offset="1" stop-color="#ff4f9a"/></linearGradient></defs>
    <rect width="820" height="1180" fill="url(#nsky)"/>
    <g fill="#2a0f4f"><rect x="40" y="380" width="90" height="300"/><rect x="150" y="300" width="70" height="380"/><rect x="600" y="340" width="110" height="340"/><rect x="720" y="420" width="80" height="260"/></g>
    <g fill="#ffe66b" opacity=".8"><rect x="60" y="420" width="12" height="12"/><rect x="90" y="470" width="12" height="12"/><rect x="170" y="350" width="12" height="12"/><rect x="630" y="390" width="12" height="12"/><rect x="660" y="450" width="12" height="12"/></g>
    <path d="M410 640 L0 1180 H820z" fill="#140726"/>
    <g stroke="#3df5ff" stroke-width="8"><path d="M410 640 L60 1180"/><path d="M410 640 L760 1180"/></g>
    <g fill="#ff4f9a"><rect x="400" y="700" width="20" height="50"/><rect x="396" y="830" width="28" height="80"/><rect x="390" y="1010" width="40" height="120"/></g>
    <g transform="translate(330 880)"><rect width="160" height="90" rx="22" fill="#3df5ff"/><rect x="20" y="-30" width="120" height="50" rx="16" fill="#1fb5c4"/><circle cx="30" cy="92" r="20" fill="#111"/><circle cx="130" cy="92" r="20" fill="#111"/></g>
  </svg>`,
  // A cosy room: warm and soft, low contrast.
  tavern: `<svg viewBox="0 0 820 1180" preserveAspectRatio="xMidYMid slice">
    <rect width="820" height="1180" fill="#5b3a29"/>
    <rect y="760" width="820" height="420" fill="#8a5a3b"/>
    <g fill="#6b4430"><rect y="760" width="820" height="18"/><rect x="0" y="900" width="820" height="6"/><rect x="0" y="1040" width="820" height="6"/></g>
    <rect x="300" y="200" width="220" height="260" rx="110" fill="#ffcf73"/><rect x="300" y="330" width="220" height="10" fill="#5b3a29"/><rect x="405" y="200" width="10" height="260" fill="#5b3a29"/>
    <g transform="translate(140 600)"><rect width="200" height="30" rx="8" fill="#c98b5b"/><rect x="20" y="30" width="16" height="140" fill="#7a4b2e"/><rect x="164" y="30" width="16" height="140" fill="#7a4b2e"/><circle cx="60" cy="-14" r="18" fill="#f3e6c8"/><circle cx="130" cy="-20" r="24" fill="#e86a4a"/></g>
    <g transform="translate(520 560)"><rect width="110" height="150" rx="30" fill="#7fb36a"/><circle cx="36" cy="54" r="10" fill="#fff"/><circle cx="74" cy="54" r="10" fill="#fff"/><circle cx="38" cy="56" r="5" fill="#222"/><circle cx="76" cy="56" r="5" fill="#222"/><path d="M36 92 Q55 110 74 92" stroke="#2d4a24" stroke-width="6" fill="none"/></g>
    <circle cx="410" cy="330" r="200" fill="#ffcf73" opacity=".12"/>
  </svg>`,
};

function mountScenes() {
  document.querySelectorAll('[data-scene]').forEach((el, i) => {
    el.innerHTML = SCENES[el.dataset.scene].replace(/id="(\w+)"/g, `id="$1${i}"`).replace(/url\(#(\w+)\)/g, `url(#$1${i})`);
  });
  document.querySelectorAll('[data-icon]').forEach((el) => { el.outerHTML = icon(el.dataset.icon, el.className); });
}
document.addEventListener('DOMContentLoaded', mountScenes);
