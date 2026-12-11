// Shared geometry for all eleven career illustrations. No text or company marks.
export const palettes = {
  personio: {start:'#D2ECE0',end:'#D2ECE0',accent:'#186E69',ink:'#154E4B',face:'#A9D8C5',light:'#BFE5D7',depth:'#79B4A0'},
  pebl: {start:'#FFE3A4',end:'#F4AE63',accent:'#A73C24',ink:'#753523',face:'#F5B66A',light:'#FFD18A',depth:'#D98B42'},
  salesforce: {start:'#E1C9F7',end:'#B099DC',accent:'#613BB2',ink:'#46306F',face:'#BCA0E1',light:'#D5BAEF',depth:'#9272BD'},
  docusign: {start:'#B7EAD9',end:'#61A99C',accent:'#176460',ink:'#164C47',face:'#8CD1BB',light:'#AFE3CF',depth:'#559F8B'},
  intuit: {start:'#47846F',end:'#1D574A',accent:'#236442',ink:'#143E32',face:'#79B998',light:'#ABD2AD',depth:'#4B8D6B'},
  webex: {start:'#A85657',end:'#793946',accent:'#895024',ink:'#4E2637',face:'#D38B8F',light:'#E7B0A6',depth:'#AD626D'},
  gotransverse: {start:'#FFB49A',end:'#E77663',accent:'#924438',ink:'#71372F',face:'#ED917B',light:'#FFC0A7',depth:'#C56958'},
  rackspace: {start:'#FAAB99',end:'#DF6A78',accent:'#99505B',ink:'#6C3442',face:'#EC8B91',light:'#F7B5AC',depth:'#C76576'},
  wipro: {start:'#75A5EC',end:'#3D6FC4',accent:'#27528E',ink:'#183E74',face:'#7BA7DF',light:'#A5C7ED',depth:'#507FB9'},
  bristlecone: {start:'#F8D46C',end:'#E4AE56',accent:'#70530C',ink:'#674B12',face:'#E5B54F',light:'#F5D17A',depth:'#C69437'},
  kt: {start:'#D2ECE0',end:'#D2ECE0',accent:'#186E69',ink:'#154E4B',face:'#9DCCBC',light:'#B8DDCD',depth:'#74A996'},
};

export function drawingTools(p, uid) {
  const shadow = `url(#${uid}-contact)`;
  const path = (d, {color=p.ink,width=2.4,opacity=1,dash=''}={}) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round"${dash?` stroke-dasharray="${dash}"`:''}/>`;
  const rect = (x,y,w,h,fill=p.face,radius=4,stroke=p.ink,sw=2.4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const circle = (cx,cy,r,fill=p.face,stroke=p.ink,sw=2.4) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const box = (x,y,w,h,inside='',fill=p.face) => `<g filter="${shadow}">${rect(x+6,y+6,w,h,p.depth,8)}${rect(x,y,w,h,fill,8)}</g>${inside}`;
  const port = (cx,cy,fill=p.accent) => rect(cx-3,cy-3,6,6,fill,0,p.ink,1.6);
  const tick = (x,y,size=16,color=p.ink) => path(`M${x} ${y+size*.5}l${size*.34} ${size*.34} ${size*.66} ${-size*.78}`,{color});
  return {p,path,rect,circle,box,port,tick,shadow};
}
