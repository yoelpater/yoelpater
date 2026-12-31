// Icons share a 24-unit grid. The logo uses a separate hand-set bitmap alphabet.
const icons = {
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  game: '<path d="M7 5.5h10c2.7 0 3.3 1.4 4 4.3l1.1 6.3c.5 3-2.3 4-4.1 2.1l-2.6-2.8H8.6L6 18.2c-1.8 1.9-4.6.9-4.1-2.1L3 9.8c.7-2.9 1.3-4.3 4-4.3ZM6 10.6h4M8 8.6v4M15 11.7h.1M17.4 9.5h.1"/>',
  purr: '<path d="M4 10V3l5 3.5a11 11 0 0 1 6 0L20 3v7c4 5-1 11-8 11S0 15 4 10ZM7 13l2-1 1 1m4 0 1-1 2 1m-6 3h2"/>',
  back: '<path d="M19 12H5l6-6m-6 6 6 6"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v1"/>',
  timer: '<circle cx="12" cy="14" r="8"/><path d="M9.5 2h5M12 2v3m6 2 1.8-1.8M12 14l3-4"/>',
  sliders: '<path d="M5 3v6m0 4v8M12 3v11m0 4v3m7-18v2m0 4v12"/><circle cx="5" cy="11" r="2.1"/><circle cx="12" cy="16" r="2.1"/><circle cx="19" cy="7" r="2.1"/>',
  expand: '<path d="M8.5 4H4v4.5M15.5 4H20v4.5m0 7V20h-4.5m-7 0H4v-4.5"/>',
  shrink: '<path d="M4 8.5h4.5V4M20 8.5h-4.5V4m0 16v-4.5H20M8.5 20v-4.5H4"/>',
  heart: '<path d="M12 20.7C10.1 19 3 14.5 3 8.9A5 5 0 0 1 12 5.8a5 5 0 0 1 9 3.1c0 5.6-7.1 10.1-9 11.8Z"/>',
  queue:'<path d="M3 5h18M3 11h11M3 17h9"/><path d="m17 14 5 3.5-5 3.5Z" fill="currentColor"/>',
  shuffle: '<path d="M3 6h2c6 0 8 12 14 12h2M3 18h2c2.1 0 3.8-1.6 5.1-3.2m3.8-5.6C15.4 7 17 6 19 6h2m-3-3 3 3-3 3m0 6 3 3-3 3"/>',
  repeat: '<path d="M7 18H6a3 3 0 0 1-3-3v-1m14-8h1a3 3 0 0 1 3 3v1M3 10V9a3 3 0 0 1 3-3h11l-3-3m3 3-3 3m7 5v1a3 3 0 0 1-3 3H7l3 3m-3-3 3-3"/>',
  one:'<path d="M4 10V9c0-2 1-3 3-3h12l-3-3m3 3-3 3m4 5v1c0 2-1 3-3 3H5l3 3m-3-3 3-3m3-4 1.5-1v4.5"/>',
  play:'<path fill="currentColor" stroke="none" d="M5.6 4.7a1.8 1.8 0 0 1 2.8-1.5l11.2 7.3a1.8 1.8 0 0 1 0 3L8.4 20.8a1.8 1.8 0 0 1-2.8-1.5Z"/>',
  pause:'<g fill="currentColor" stroke="none"><rect x="5" y="4" width="5" height="16" rx="1.3"/><rect x="14" y="4" width="5" height="16" rx="1.3"/></g>',
  next:'<path stroke="none" fill="currentColor" d="M4 5.6A1.4 1.4 0 0 1 6.1 4.4L16.5 11V5.6a1.6 1.6 0 0 1 3.2 0v12.8a1.6 1.6 0 0 1-3.2 0V13L6.1 19.6A1.4 1.4 0 0 1 4 18.4Z"/>',
  volume: '<path d="M3 9h4l5-4v14l-5-4H3Zm13 0a4.5 4.5 0 0 1 0 6m2.6-9a8 8 0 0 1 0 12"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3Zm13 1 5 5m0-5-5 5"/>',
  map: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  rain:'<path d="M6 15a5 5 0 1 1 .3-10A6 6 0 0 1 17 8a4 4 0 1 1 1 7M9 14l-2 5m6-5-3 7m7-7-2 5"/>',
  night:'<path d="M10 3a9 9 0 1 0 11 11A8 8 0 0 1 10 3Zm7 0v4m-2-2h4"/>',
  vinyl:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M6.7 12A5.3 5.3 0 0 1 12 6.7M17.3 12a5.3 5.3 0 0 1-5.3 5.3"/>',
  music:'<path d="M9 17V5l11-2v12M9 9l11-2"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="15" rx="3" ry="2.5"/>',
  check:'<path d="m4 12 5 5L20 6"/>'
};
icons.prev = '<g transform="translate(24 0) scale(-1 1)">' + icons.next + '</g>';
export function icon(id) {
  return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[id] + '</svg>';
}
export function drawLogo() {
  // Two-pixel stems with notched corners.
  const glyphs = {
    T:['11111111','11111111','00011000','00011000','00011000','00011000','00011000','00011000','00011000'],
    a:['0000000','0000000','0111110','0000011','0111111','1100011','1100011','1100011','0111111'],
    i:['11','00','11','11','11','11','11','11','11'],
    p:['0000000','0000000','1111110','1100011','1100011','1100011','1100011','1100011','1111110','1100000','1100000'],
    e:['0000000','0000000','0111110','1100011','1100011','1111111','1100000','1100000','0111111'],
    F:['1111111','1111111','1100000','1100000','1111110','1111110','1100000','1100000','1100000'],
    M:['110000011','111000111','111101111','110111011','110010011','110000011','110000011','110000011','110000011']
  };
  let x = 0, paths = '';
  for (const char of 'Taipei FM') {
    if (char === ' ') { x+=3; continue; }
    const rows = glyphs[char];
    let path = '';
    rows.forEach((row, y) => [...row].forEach((p,i) => {
      if (p === '1') path += 'M'+(x+i)+' '+y+'h1v1h-1z';
    }));
    paths += '<path d="'+path+'" fill="'+('FM'.includes(char)?'#ffabb6':'#fff8e9')+'"/>';
    x += rows[0].length + 1.4;
  }
  return '<svg viewBox="0 0 '+x+' 11" aria-hidden="true">'+paths+'</svg>';
}
