import { writeFileSync } from 'node:fs';

import { palette, skyGradient } from './palette.mjs';

// Draw on a 320 × 92 pixel grid. All motion has a complete static first frame.
const ink = '#20233c', slate = '#6474a7', ice = '#99c8ff', gold = '#ffcf84';
const rect = (x,y,w,h,c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const path = (d,c) => `<path fill="${c}" d="${d}"/>`;
const repeat = (n,fn) => Array.from({length:n}, (_,i) => fn(i)).join('');

function windowView(dark) {
  const colors = palette(dark);
  return [rect(235,0,81,62,ink), rect(238,0,75,58,'url(#sky)'),
    dark ? path('M297 6h3v7h3v3h7v3h-3v2h-8v-2h-3v-3h-2V9h3Z','#fff0bd') +
      repeat(13,i => rect(240+i*4,3+i*17%26,1,1,'white')) :
      path('M296 7h10v3h3v10h-3v3h-10v-3h-3V10h3Z',gold) +
      path('M242 15h6v-4h8v4h5v3h-19zM277 23h4v-3h7v3h5v2h-16z','white'),
    repeat(15,i => {
      const y = 28+(i*13+i*i)%18;
      return rect(238+5*i,y,5,58-y,colors.near) +
        rect(238+5*i,y+9,5,49-y,colors.city) + rect(240+5*i,y+11,1,2,i%2?gold:ice);
    }),rect(269,0,3,58,ink),rect(238,27,75,2,ink),rect(232,58,87,4,ink),
    rect(232,58,87,1,slate)].join('');
}

function panel() {
  // 15 × 9 ping-pong balls. Two alternating frames show a heart and a smile.
  const pixels = (rows,color) => repeat(135,i => {
    const x=i%15, y=Math.floor(i/15);
    return rect(13+x*4,10+y*4,3,3,rows[y]?.[x-3]==='#'?color:'#393d60');
  });
  return rect(10,7,65,41,ink) + rect(11,8,63,1,slate) +
    pixels(['','.##...##.','####.####','#########','.#######.','..#####..','...###...','....#....'],'#ff7967') +
    `<g class="smile">${pixels(['','','..#...#..','..#...#..','','#.......#','.##...##.','...###...'],gold)}</g>`;
}

function screen() {
  const lines = [[12,7,17],[6,18,8],[12,9,12],[6,12,5],[15,6,9],[8,11,8]];
  return [rect(141,56,13,15,ink),rect(131,69,33,3,ink),rect(104,9,87,51,ink),
    rect(106,10,83,1,slate),rect(108,13,79,42,'#2b2e4b'),rect(108,13,79,5,slate),
    rect(110,14,2,2,'#ff7967'),rect(114,14,2,2,gold),rect(118,14,2,2,ice),
    rect(108,18,15,37,'#383e64'),repeat(7,i => rect(111,21+i*4,6+i%4,1,'#7e8ab9')),
    lines.map((row,i) => {
      let x=127+i%3*4;
      return row.map((w,j) => {x+=w+2;return rect(x-w,22+i*4,w,2,[ice,'#c2aeff','#ffc08f'][(i+j)%3]);}).join('');
    }).join(''),path('M127 47h2v2h2v2h-2v2h-2v-2h2v-2h-2Z',ice),
    `<g class="cursor">${rect(133,51,5,2,ice)}</g>`,rect(181,57,4,1,ice),
    rect(115,76,65,9,ink),repeat(3,r=>repeat(12,i=>rect(118+i*5,77+r*2,4,1,i===11?gold:'#b0bce0'))),
    rect(135,83,23,1,ice),rect(186,77,9,7,ink),rect(188,76,5,6,slate)].join('');
}

function studio(dark) {
  const wall = dark ? '#2c2c49' : '#f0e4d9';
  const wood = dark ? '#82586a' : '#c08668';
  const light = dark ? '#cb836c' : '#efb286';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="276" viewBox="0 0 320 92" shape-rendering="crispEdges">
  <style>
    .smile { opacity: 0 }
    @keyframes switch { 50% { opacity: 1 } }
    @keyframes blink { 50% { opacity: 0 } }
    @keyframes spin { to { transform: rotate(360deg) } }
    @media (prefers-reduced-motion: no-preference) {
      .smile { animation: switch 8s steps(1) infinite }
      .cursor { animation: blink 1.3s steps(1) infinite }
      .fan { animation: spin 4s steps(24) infinite; transform-origin: 215px 43px }
    }
  </style>
  ${skyGradient(dark)}
  <defs>
    <linearGradient id="wall" x2="1" y2="0">
      <stop stop-color="${wall}"/><stop offset="1" stop-color="${dark?'#50507e':'#f5e7de'}"/>
    </linearGradient>
    <linearGradient id="beam" x2="0" y2="1">
      <stop stop-color="#ffcf82" stop-opacity="${dark ? .65 : .4}"/>
      <stop offset="1" stop-color="#ffad6a" stop-opacity=".09"/>
    </linearGradient>
  </defs>
  ${rect(0,0,320,92,'url(#wall)')}
  ${rect(0,57,320,9,dark?'#323250':'#ddc9c3')}
  ${windowView(dark)}<g transform="translate(-4 0)">${panel()}</g>
  ${rect(0,65,320,27,ink)}${rect(0,67,320,19,wood)}${rect(0,86,320,2,light)}
  ${repeat(24,i=>rect(i*31%310,69+i*7%16,7+i%5,1,dark?'#704c62':'#ae745c'))}
  <!-- lamp and pool of light -->
  <path fill="url(#beam)" d="M78 37h18l17 42H51Z"/>
  ${path('M68 73V49h5V39h5V23h4v-4h10v7h-4v-3h-6v20h-5v10h-5v20Z',ink)}
  ${rect(61,72,22,4,ink)}${rect(79,36,16,3,'#fff2ae')}
  ${path('M83 25h9v3h4v4h3v4H76v-4h3v-4h4Z',ink)}${rect(81,30,13,4,'#f19760')}
  <!-- books, badge and microcontroller -->
  ${rect(6,69,30,7,ink)}${rect(9,70,25,4,'#ffdca4')}${rect(8,63,30,6,slate)}${rect(10,64,24,3,ice)}
  ${rect(10,56,24,7,'#dd6353')}${rect(13,57,19,4,'#ffcf91')}
  ${rect(41,51,18,25,ink)}${rect(46,49,8,4,'#ff7967')}${rect(43,54,14,16,slate)}
  ${path('M46 60h2v-2h5v2h2v7h-9Z','#ffdbac')}${rect(47,62,2,2,ink)}${rect(52,62,2,2,ink)}${rect(46,72,8,1,ice)}
  ${rect(80,77,23,7,ink)}${rect(81,77,21,5,slate)}${rect(88,77,7,5,ink)}
  <g class="cursor">${rect(83,78,2,2,gold)}</g>
  ${screen()}
  <!-- desk fan -->
  ${rect(213,55,4,17,ink)}${rect(204,71,22,4,ink)}
  <circle cx="215" cy="43" r="16" fill="${ink}"/><circle cx="215" cy="43" r="14" fill="#475078"/>
  <g class="fan">${repeat(4,i=>`<path transform="rotate(${i*90} 215 43)" fill="#c9d3f8" d="M214 43v-7h2v-4h6v5h-2v3h-3v3Z"/>`)}</g>
  ${rect(212,40,6,6,ink)}${rect(214,42,2,2,gold)}
  <!-- sleeping tabby -->
  ${rect(239,76,60,3,ink)}
  ${path('M241 76v-7h3v-4h5v-3h5v-2h17v3h5v-5h3v3h3v3h9v-3h3v-3h3v18Z',ink)}
  ${path('M243 76v-6h3v-4h5v-2h5v-2h13v3h6v9h3V63h2v3h13v-3h2v13Z','#ed8444')}
  ${path('M254 64h3v4h-3zm7-2h3v5h-3zm7 1h3v5h-3zm16 3h3v3h-3zM246 71h21v3h-21Z','#c45c3e')}
  ${path('M279 70h5v1h-5zm10 0h5v1h-5z',ink)}${rect(284,73,5,3,'#ffe2b1')}${rect(265,71,6,3,'#ffe2b1')}
</svg>\n`;
}

for (const dark of [false,true]) {
  writeFileSync(new URL(`../assets/images/workbench${dark?'-dark':''}.svg`,import.meta.url),studio(dark));
}
