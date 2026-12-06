/* MA12 · Die 7 Holzkugeln der Lehrkraft, nach Foto nachgezeichnet (SVG) */
(function(){
const KUGELN = [
  {id:'gelb',   name:'gelb'},
  {id:'gelbrot',name:'gelb-rot'},
  {id:'blau',   name:'blau'},
  {id:'muster', name:'blau gemustert'},
  {id:'rot',    name:'rot'},
  {id:'orange', name:'orange'},
  {id:'gruen',  name:'blau-grün'}
];
let n = 0;
function holz(farbe, dunkel, uid){
  // feine Holzmaserung als gebogene Linien
  let s = '';
  for (let i = 0; i < 9; i++){
    const y = 10 + i*10;
    s += `<path d="M0 ${y} Q50 ${y+ (i%2?7:-6)} 100 ${y+2}" stroke="${dunkel}" stroke-width="${i%3?0.8:1.3}" fill="none" opacity=".28"/>`;
  }
  return `<rect width="100" height="100" fill="${farbe}"/>` + s;
}
function muster(id, uid){
  switch(id){
    case 'gelb':
      return holz('#F2B624', '#B87A06', uid);
    case 'gelbrot':
      return holz('#F3BC2C', '#B87A06', uid) +
        `<path d="M0 74 Q50 86 100 70 L100 100 L0 100 Z" fill="#D9342B"/>`;
    case 'blau':
      return `<rect width="100" height="100" fill="#2F64B4"/>
        <path d="M0 57 Q50 66 100 55" stroke="#173D7A" stroke-width="2.4" fill="none"/>
        <path d="M0 60 Q50 69 100 58" stroke="#6E95D2" stroke-width="1" fill="none" opacity=".6"/>`;
    case 'muster': {
      let sp = '';
      for (let i = 0; i < 14; i++){
        const a = i * Math.PI * 2 / 14, b = a + Math.PI*2/14*0.62;
        const r1 = 11, r2 = 30, cx = 56, cy = 54;
        const p = (r,w)=>`${(cx + r*Math.cos(w)).toFixed(1)} ${(cy + r*Math.sin(w)).toFixed(1)}`;
        sp += `<path d="M${p(r1,a)} L${p(r2,a)} A${r2} ${r2} 0 0 1 ${p(r2,b)} L${p(r1,b)} A${r1} ${r1} 0 0 0 ${p(r1,a)} Z" fill="#9CC3EC"/>`;
      }
      return `<rect width="100" height="100" fill="#1F45A8"/>
        <path d="M14 0 Q4 50 16 100" stroke="#C9CED6" stroke-width="5" fill="none"/>
        ${sp}<circle cx="56" cy="54" r="7" fill="#1F45A8"/>`;
    }
    case 'rot': {
      const d = [[30,32,7,'#F4E4D6'],[62,22,5,'#F3A065'],[44,58,8,'#F4E4D6'],[78,48,5,'#F3A065'],
                 [22,62,4,'#F3A065'],[60,78,5,'#F3A065'],[84,72,4,'#F4E4D6'],[38,84,4,'#F3A065'],[14,40,3,'#F3A065'],[70,62,3,'#F4E4D6']];
      return `<rect width="100" height="100" fill="#D92B22"/>` +
        d.map(([x,y,r,f])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity=".9"/>`).join('');
    }
    case 'orange':
      return `<rect width="100" height="100" fill="#F39A2E"/>
        <ellipse cx="60" cy="38" rx="15" ry="13" fill="#7A4A12"/>
        <ellipse cx="61" cy="39" rx="11" ry="9.5" fill="#C98B3A"/>`;
    case 'gruen': {
      // Stern mit 8 Zacken
      let st = '';
      for (let i = 0; i < 16; i++){
        const r = i % 2 ? 7 : 18, w = i * Math.PI / 8 - Math.PI/2;
        st += `${i?'L':'M'}${(62 + r*Math.cos(w)).toFixed(1)} ${(55 + r*Math.sin(w)).toFixed(1)} `;
      }
      return `<rect width="100" height="100" fill="#B5D334"/>
        <path d="M0 0 L22 0 Q8 50 24 100 L0 100 Z" fill="#2B8FB5"/>
        <circle cx="62" cy="55" r="29" fill="none" stroke="#8EC3E6" stroke-width="8"/>
        <circle cx="62" cy="55" r="22" fill="#D9E64A"/>
        <path d="${st}Z" fill="#2350A8"/>
        <path d="${st}Z" fill="#7FB2E5" transform="translate(62 55) scale(.45) translate(-62 -55)"/><circle cx="62" cy="55" r="3" fill="#E8EEF5"/>`;
    }
  }
}
function svg(id, groesse){
  const uid = 'k' + (n++);
  const g = groesse || 60;
  return `<svg class="kugel-svg" viewBox="0 0 100 100" width="${g}" height="${g}" role="img" aria-label="Kugel ${KUGELN.find(k=>k.id===id).name}">
    <defs>
      <clipPath id="${uid}c"><circle cx="50" cy="50" r="46"/></clipPath>
      <radialGradient id="${uid}l" cx="35%" cy="30%" r="75%">
        <stop offset="0" stop-color="#fff" stop-opacity=".55"/>
        <stop offset=".25" stop-color="#fff" stop-opacity=".12"/>
        <stop offset=".7" stop-color="#000" stop-opacity="0"/>
        <stop offset="1" stop-color="#000" stop-opacity=".38"/>
      </radialGradient>
    </defs>
    <ellipse cx="52" cy="96" rx="32" ry="3.5" fill="#000" opacity=".15"/>
    <g clip-path="url(#${uid}c)">${muster(id, uid)}</g>
    <circle cx="50" cy="50" r="46" fill="url(#${uid}l)"/>
    <circle cx="50" cy="50" r="46" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="1"/>
  </svg>`;
}
window.KUGELN = KUGELN;
window.kugelSVG = svg;
})();
