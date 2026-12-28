/* Every little picture on screen, as SVG. Each one has its own shape, so nobody has to rely on colour. */
(function () {
  'use strict';
  const ST = window.ST, K = '#2a170c', w = (s, b = 24) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b} ${b}" fill="none" stroke="${K}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${s}</svg>`;
  const disc = (c, s) => w(`<circle cx="12" cy="12" r="10.4" fill="${c}"/>${s}`), box = (c, s) => w(`<rect x="1.8" y="1.8" width="20.4" height="20.4" rx="5" fill="${c}"/>${s}`), P = '#fbf1d8';
  ST.ICONS = {
    scale: w('<rect x="2.6" y="3" width="18.800" height="18" rx="4.500" fill="#7fb2cc"/><path d="M6.800 11.500a5.600 5.600 0 0 1 10.400 0Z" fill="#fbf1d8" stroke-width="1.700"/><path d="M12 11.300l2-3.200M8 17h8" stroke-width="1.900"/>'),
    gym: w('<circle cx="12" cy="12" r="10.4" fill="#1f7f86"/><path d="M8.600 12h6.800" stroke-width="3"/><path d="M5.400 9v6M8 7.400v9.200M16 7.400v9.200M18.600 9v6" stroke="#fbf1d8" stroke-width="2.500"/>'),
    mog: w('<circle cx="12" cy="12" r="10.4" fill="#7a4fb0"/><path d="M5.600 16.600 4.800 8.200l4 3.400L12 6.400l3.200 5.200 4-3.400-.8 8.400Z" fill="#f3b429" stroke-width="1.700"/>'),
    chute: w('<circle cx="12" cy="12" r="10.4" fill="#2f6fb0"/><path d="M4.800 11.400a7.200 6.600 0 0 1 14.400 0q-1.800-1.500-3.600 0q-1.800-1.500-3.600 0q-1.800-1.500-3.600 0q-1.800-1.500-3.600 0Z" fill="#fbf1d8" stroke-width="1.500"/><path d="M5.200 11.600L12 18.400l6.800-6.800M12 11.600v6.800" fill="none" stroke-width="1.300"/>'),
    tackle: w('<circle cx="12" cy="12" r="10.4" fill="#2f7f6f"/><path d="M3.900 12.400c2.300-3.700 8.200-4.700 11.900-.6l3.900-2.900v7l-3.900-2.900c-3.700 4.100-9.600 3.100-11.900-.6Z" fill="#fbf1d8" stroke-width="1.500"/><path d="M7.600 11.500v.2" stroke-width="2.200"/>'),
    leaf: w('<circle cx="12" cy="12" r="10.4" fill="#2c7a45"/><path d="M12 19.600v-4.200M12 15.400C10.600 11.500 10.900 7.500 12 4.400c1.100 3.100 1.400 7.100 0 11ZM12 15.400C9 14 7 11 6.400 7.700 9.400 9.300 11.400 12 12 15.400ZM12 15.400c3-1.400 5-4.400 5.600-7.700-3 1.600-5 4.300-5.600 7.700ZM12 15.400c-2.600.9-5.200.4-7.300-1.200 2.600-1 5.200-.5 7.300 1.200ZM12 15.400c2.600.9 5.200.4 7.300-1.200-2.600-1-5.200-.5-7.300 1.200Z" fill="#fbf1d8" stroke-width="1.200"/>'),
    spa: w('<circle cx="12" cy="12" r="10.4" fill="#d8577a"/><path d="M12 17.400c-3-2.200-3-7.600 0-11 3 3.400 3 8.800 0 11z" fill="#fff8e6" stroke-width="1.300"/><path d="M11 17.300c-3.800 0-6.400-2.300-6.900-6 2.800-.1 5 1.200 6 3.300M13 17.300c3.800 0 6.400-2.300 6.900-6-2.800-.1-5 1.200-6 3.300" fill="#ffd9e6" stroke-width="1.300"/>'),
    hoop: w('<circle cx="12" cy="12" r="10.4" fill="#e8742c"/><path d="M12 1.600v20.800M1.600 12h20.800M4.700 4.700c3.900 3.600 3.900 11 0 14.600M19.300 4.700c-3.900 3.600-3.900 11 0 14.600" fill="none" stroke-width="1.500"/>'),
    skate: w('<circle cx="12" cy="12" r="10.4" fill="#7a4ac0"/><path d="M4.600 9.200c.7 1.600 1.700 2.300 3.400 2.300h8c1.700 0 2.700-.7 3.400-2.300" fill="none" stroke="#fbf1d8" stroke-width="2.600"/><circle cx="8.700" cy="14.800" r="1.700" fill="#f3b429" stroke-width="1.300"/><circle cx="15.300" cy="14.800" r="1.700" fill="#f3b429" stroke-width="1.300"/>'),
    fish: w('<path d="M1.600 12c3.200-6.200 11.200-7.600 15.700-1l5-4v10l-5-4c-4.500 6.600-12.500 5.200-15.700-1Z" fill="#5fb0a0"/><path d="M6.400 10.600v.2" stroke-width="2.600"/><path d="M10.400 8.600q1.700 3.400 0 6.800" fill="none" stroke-width="1.600"/>'),
    gun: w('<circle cx="12" cy="12" r="10.4" fill="#b9242c"/><path d="M4.6 8h14.800v3.600h-6.400l-.6 2.400H9.600l-1 3.800H5.800l1.200-6.200H4.600Z" fill="#fbf1d8" stroke-width="1.600"/>'),
    mission: w('<path d="M12 1.4 22.6 12 12 22.6 1.4 12Z" fill="#f3b429"/><path d="M12 6.4v6.6M12 16.8v.2" stroke-width="3.2"/>'),
    boat: w('<path d="M2 13h20l-3.4 7.4H6Z" fill="#d8323a"/><path d="M12 13V2.6L19 10.600h-7M12 5 6.4 10.600H12" fill="#fbf1d8"/>'),
    car: w('<path d="M2 12.6 5.4 11 8 6h8.4l3 5 2.6 1.4v5H2Z" fill="#d8323a"/><path d="M7.4 11 9.2 8h3v3Zm7 0V8h1.2l1.6 3Z" fill="#cfe6f0" stroke-width="1.2"/><circle cx="7" cy="17.6" r="2.4" fill="#fbf1d8"/><circle cx="17" cy="17.6" r="2.4" fill="#fbf1d8"/>'),
    bike: w('<circle cx="5.6" cy="16" r="4" fill="#fbf1d8"/><circle cx="18.4" cy="16" r="4" fill="#fbf1d8"/><path d="M5.6 16 9 9h6.4l3 7M9 9l3 7h-6.4M12 16l3.4-7L14.6 6h3M7.4 7.4h3" stroke="#1f7f86" stroke-width="2.4"/>'),
    bag: w('<path d="M3.5 8.4h17l-1.2 13H4.7Z" fill="#f0792b"/><path d="M8 11V6.4a4 4 0 0 1 8 0V11"/>'),
    house: w('<path d="M12 2.4 22 11h-2.6v10H4.6V11H2Z" fill="#8fc2dc"/><path d="M9.8 21v-6h4.4v6" fill="#fbf1d8"/>'),
    hospital: box('#c9302c', `<path d="M8 6.6v10.8M16 6.6v10.8M8 12h8" stroke="${P}" stroke-width="3"/>`),
    police: box('#24262e', `<path d="M9 18V6.4h3.8a3.3 3.3 0 0 1 0 6.8H9" stroke="${P}" stroke-width="3"/>`),
    food: disc('#f3d08a', '<path d="M8 5v4.4M6 5v3.4a2 2 0 0 0 4 0V5M8 10.6V19M15.4 19v-5.6c-2-.6-2.6-2.4-2.2-4.6C13.5 6.6 14.4 5 15.4 5Z" stroke-width="2.2"/>'),
    shirt: w('<path d="M8.4 3 2 6.600l2 4.6 2.4-1V21h11.200V10.200l2.4 1 2-4.600L15.6 3a3.7 3.7 0 0 1-7.2 0Z" fill="#c79be0"/>'),
    wrench: w('<path d="M20.4 6.2 16.8 9.8 14.2 7.2 17.8 3.600a5.8 5.8 0 0 0-7.4 7.600L3 18.6 5.4 21l7.4-7.400a5.8 5.8 0 0 0 7.6-7.400Z" fill="#b9c0c4"/>'),
    idcard: w('<path d="M9 5V2h6v3"/><rect x="4" y="5" width="16" height="17" rx="2.4" fill="#fbf1d8"/><path d="M4 9.500h16V7.400A2.400 2.400 0 0 0 17.600 5H6.400A2.400 2.400 0 0 0 4 7.400Z" fill="#8f2c3a"/><circle cx="9.400" cy="13.800" r="2.100" fill="#c98a55"/><path d="M14 13h3M14 16h3M7 19h10"/>'),
    note: w('<path d="M8.6 17V5l10.8-2.400v12" /><ellipse cx="6" cy="17.6" rx="3.4" ry="2.8" fill="#e58aa5"/><ellipse cx="16.8" cy="15.2" rx="3.4" ry="2.8" fill="#e58aa5"/>'),
    dice: w('<rect x="3" y="3" width="18" height="18" rx="4" fill="#fbf1d8"/><path d="M8 8h.01M16 16h.01M12 12h.01M16 8h.01M8 16h.01" stroke-width="3.2"/>'),
    race: w('<path d="M5 22V3h15v10H5" fill="#fbf1d8"/><path d="M5 3h5v5H5zM15 3h5v5h-5zM10 8h5v5h-5z" fill="#2a170c"/>'),
    train: w('<rect x="4.4" y="2" width="15.2" height="16" rx="4" fill="#5fa88a"/><path d="M4.4 11h15.200M8 14.600h.01M16 14.600h.01M7 21.6 9 18M17 21.6 15 18"/>'),
    flag: w('<path d="M5 22V3h14l-3 5 3 5H5" fill="#fbf1d8"/><path d="M9 3v5h5v5M9 8H5M14 3v5"/>'),
    pistol: w('<path d="M2.4 6h18.800v5h-9.600l-1 3.600H8.400L7 20.600H3L4.6 11H2.400Z" fill="#7d838c"/>'),
    pin: w('<path d="M12 22.400C8 17 4.6 13.4 4.6 9.200a7.4 7.4 0 0 1 14.8 0c0 4.2-3.4 7.8-7.4 13.200Z" fill="#8a4fc4"/><circle cx="12" cy="9" r="2.6" fill="#fbf1d8"/>'),
    plane: disc('#7fb2cc', '<path d="M12 4.400c1 0 1.5 1.2 1.5 2.600v2.600l5.3 3.400v1.900l-5.3-1.700v3.200l1.8 1.500v1.300L12 18.300l-3.3.9v-1.300l1.8-1.500v-3.200L5.2 14.900V13l5.3-3.400V7c0-1.4.5-2.6 1.5-2.600Z" fill="#fbf1d8" stroke-width="1.5"/>'),
    park: w('<path d="M12 1.6 19 10h-3l4.6 6.400H3.400L8 10H5Z" fill="#6da06a"/><path d="M12 16.400v6" stroke-width="3"/>'),
    peak: w('<path d="M1.5 21 9.5 5.500l4 6.500 2.500-3.500L22.5 21Z" fill="#5f86a6"/><path d="m9.500 5.500 3 5-1.700 1.600-1.500-1.400-1.800 1.700-1.400-1.100Z" fill="#ffffff"/>'),
    tower: w('<path d="M12 1v7M9.6 22 11 8h2l1.4 14" fill="#d9d3c4"/><ellipse cx="12" cy="9.4" rx="5" ry="2.3" fill="#b9c0c4"/>'),
    shop: w('<path d="M3.4 10V21h17.200V10" fill="#fbf1d8"/><path d="M4 3h16l2 6.600a3.2 3.2 0 0 1-6.6 0 3.3 3.3 0 0 1-6.8 0A3.2 3.2 0 0 1 2 9.600Z" fill="#c9302c"/>'),
    drop: w('<path d="M12 1.8 21.4 8v12.200H2.600V8Z" fill="#f0792b"/><path d="M7.4 13.600l3.2 3.2 6-6.4" stroke="#fbf1d8" stroke-width="3"/>'),
    lock: w('<rect x="4" y="10" width="16" height="12" rx="3" fill="#f3b429"/><path d="M7.4 10V7a4.6 4.6 0 0 1 9.2 0v3M12 14.600v3"/>'),
    phone: w('<rect x="5.4" y="1.6" width="13.2" height="20.8" rx="3.4" fill="#1f3a5f"/><rect x="7.6" y="4.6" width="8.8" height="12.6" fill="#cfe3ee" stroke-width="1.6"/><path d="M12 19.800h.01" stroke="#fbf1d8" stroke-width="2.4"/>'),
    pause: w('<path d="M8 5v14M16 5v14" stroke-width="5"/>'), map: w('<path d="M2 5.6 8.6 3l6.8 2.600L22 3v15.400L15.4 21l-6.8-2.600L2 21Z" fill="#a9cfdf"/><path d="M8.6 3v15.400M15.4 5.600V21"/>'),
    camera: w('<path d="M2 7h5l1.6-3h6.800L17 7h5v13H2Z" fill="#fbf1d8"/><circle cx="12" cy="13" r="4.2" fill="#7fb2cc"/>'),
    gear: w('<path d="M12 2v3.400M12 18.600V22M2 12h3.400M18.6 12H22M4.9 4.900l2.4 2.400M16.7 16.700l2.4 2.400M4.9 19.100l2.4-2.400M16.7 7.300l2.4-2.4" stroke-width="3.6"/><circle cx="12" cy="12" r="6" fill="#b9c0c4"/><circle cx="12" cy="12" r="2"/>'),
    chat: w('<path d="M2 4h20v13H11l-5 4.600V17H2Z" fill="#8fd0a0"/><path d="M7 10.500h.01M12 10.500h.01M17 10.500h.01" stroke-width="3"/>'),
    person: w('<circle cx="12" cy="7.6" r="5" fill="#e3a062"/><path d="M2.8 22a9.2 8.6 0 0 1 18.4 0Z" fill="#8f2c3a"/>'),
    stats: w('<path d="M3 21h18"/><path d="M5 21v-7h3.600v7M10.2 21V9h3.600v12M15.4 21V4H19v17" fill="#f3b429"/>'),
    list: w('<rect x="3.6" y="2" width="16.8" height="20" rx="3" fill="#fbf1d8"/><path d="M8 7.400h8M8 12h8M8 16.600h5"/>'),
    star: w('<path d="m12 1.8 3.1 6.7 7.3.9-5.4 5 1.4 7.200L12 18l-6.4 3.600L7 14.400l-5.4-5 7.3-.9Z" fill="#f3b429"/>'),
    close: w('<path d="M5 5l14 14M19 5 5 19" stroke-width="3.6"/>'), plus: w('<path d="M12 4v16M4 12h16" stroke-width="3.6"/>'), minus: w('<path d="M4 12h16" stroke-width="3.6"/>'), me: w('<path d="M12 2 20 21l-8-4.400L4 21Z" fill="#c9302c"/>'),
    speaker: w('<path d="M3 9v6h4.400L14 20V4L7.4 9Z" fill="#fbf1d8"/><path d="M17 8.600a5 5 0 0 1 0 6.800M19.6 5.600a9 9 0 0 1 0 12.8"/>'),
  };
  ST.iconImg = {};
  /** ready to draw on a canvas */
  ST.loadIcons = () => Promise.all(Object.entries(ST.ICONS).map(([k, s]) => new Promise((r) => { const i = new Image(); i.width = i.height = 64; i.onload = i.onerror = () => r(); i.src = 'data:image/svg+xml,' + encodeURIComponent(s); ST.iconImg[k] = i; })));
})();
