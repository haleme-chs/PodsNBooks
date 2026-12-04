// Run inside Sketch with context.repository set; context.output optionally exports PNGs.
// Builds design/spotifeur-skibidisong.sketch: three 1080 × 1920 stories (free accounts, Skibidisong mode, matching).
(() => {
const sketch=require('sketch/dom');
const root=context.repository;
if (!root) throw new Error('Pass the repository path in --context as {"repository":"/path/to/Spotifeur"}');
Mocha.sharedRuntime().loadFrameworkWithName_inDirectory('CoreText','/System/Library/Frameworks');
CTFontManagerRegisterFontsForURL(NSURL.fileURLWithPath(root+'/app/src/main/res/font/gflex_variable.ttf'),1,null);
// Night blue palette: a deep version of the player screenshot's dynamic color (#101083).
// The brand green stays for the accents.
const C = {
  background: '#05061C', surface: '#0D0F33', raised: '#1A1D4A',
  container: '#14177A', deep: '#080A3A', outline: '#2C3170', bezel: '#474C86',
  jade: '#6FE3A6', bright: '#B4F7D1',
  text: '#ECEEFB', secondary: '#B7BBDD',
};
const VERSION = 'v1.7.0';
const doc = new sketch.Document();
doc.colorSpace = sketch.Document.ColorSpace.sRGB;
const page = doc.pages[0];
page.name = 'Skibidisong';
Object.keys(C).forEach(name => doc.colors.push({name, color: C[name]}));

const R = (x, y, width, height) => new sketch.Rectangle(x, y, width, height);

function rectangle(parent, name, x, y, w, h, radius, fill, extra) {
  return new sketch.ShapePath({parent, name, frame: R(x,y,w,h),
    style: Object.assign({fills: [fill], borders: [], corners: {radii: radius}}, extra || {})});
}
function gradient(a, b) {
  return {fillType: 'Gradient', gradient: {gradientType: 'Linear', from: {x:0,y:0},
    to: {x:1,y:1}, stops: [{position:0,color:a},{position:1,color:b}]}};
}
function cookie(parent, name, x, y, size, a, b) {
  const points = [];
  const count = 144;
  for (let i=0; i<count; i++) {
    const angle = i * Math.PI * 2 / count;
    const r = size * (0.45 + 0.043 * Math.cos(9*angle));
    points.push({x:size/2+r*Math.cos(angle), y:size/2+r*Math.sin(angle)});
  }
  let path = 'M '+points[0].x+' '+points[0].y;
  for (let i=0; i<count; i++) {
    const p0=points[(i-1+count)%count], p1=points[i], p2=points[(i+1)%count], p3=points[(i+2)%count];
    path += ' C '+(p1.x+(p2.x-p0.x)/6)+' '+(p1.y+(p2.y-p0.y)/6)+' '+
      (p2.x-(p3.x-p1.x)/6)+' '+(p2.y-(p3.y-p1.y)/6)+' '+p2.x+' '+p2.y;
  }
  const shape = sketch.ShapePath.fromSVGPath(path+' Z');
  shape.parent=parent; shape.name=name; shape.frame=R(x,y,size,size);
  shape.style={fills:[gradient(a,b)],borders:[],shadows:[{color:'#00000024',blur:44,x:0,y:20}]};
  return shape;
}
function text(parent, name, value, x, y, size, color, weight, width, align) {
  const layer = new sketch.Text({parent,name,text:value,frame:R(x,y,width || 1000,size*1.5),
    fixedWidth: Boolean(width),style:{fontFamily:'Google Sans Flex',fontSize:size,
      textColor:color,alignment:align || 'left',kerning: size>=70 ? -size*0.025 : 0}});
  const axes=layer.style.fontAxes;
  if (!axes) throw new Error('Google Sans Flex was not loaded');
  axes.Roundness.value=100; axes.Weight.value=weight || 500;
  axes['Optical Size'].value=Math.min(size,144);
  layer.style.fontAxes=axes;
  if (!width) layer.adjustToFit();
  layer.name=name;
  return layer;
}
function logo(parent,x,y,size) {
  const vector=sketch.createLayerFromData(NSData.dataWithContentsOfFile(root+'/design/logo.svg'),'svg');
  vector.parent=parent;vector.name='Logo / Original vector';vector.frame=R(x,y,size,size);
}
function board(name,x) {
  const b=new sketch.Group({parent:page,name,groupBehavior:sketch.GroupBehavior.Frame,
    frame:R(x,0,1080,1920),style:{fills:[C.background]},
    exportFormats:[{fileFormat:'png',size:'1x'},{fileFormat:'png',size:'2x'}]});
  const mask=rectangle(b,'Canvas mask',0,0,1080,1920,0,C.background);
  mask.masksSiblings=true;
  mask.maskMode=sketch.Layer.MaskMode.Outline;
  const shapes=new sketch.Group({parent:b,name:'Background / Expressive shapes'});
  cookie(shapes,'Cookie / Top right',800,-190,460,C.container,C.deep);
  rectangle(shapes,'Night pill',-300,1180,1600,560,280,gradient(C.container,C.deep)).transform.rotation=-24;
  cookie(shapes,'Cookie / Bottom left',-170,1650,380,C.container,C.deep);
  return b;
}
function phone(parent,name,file,x,y,screenWidth) {
  const bezel=12, h=Math.round(screenWidth*2410/1080);
  const g=new sketch.Group({parent,name:'Phone / '+name,frame:R(x,y,screenWidth+24,h+24)});
  rectangle(g,'Frame',0,0,screenWidth+24,h+24,58,C.raised,{
    borders:[{color:C.bezel,thickness:2,position:'Inside'}],
    shadows:[{color:'#00000066',blur:38,x:0,y:22}]});
  rectangle(g,'Inner bezel',4,4,screenWidth+16,h+16,54,'#04051A');
  const clip=rectangle(g,'Screen mask',bezel,bezel,screenWidth,h,46,'#000000');
  clip.masksSiblings=true;clip.maskMode=sketch.Layer.MaskMode.Outline;
  new sketch.Image({parent:g,name:'Screenshot / '+file,
    image:root+'/design/screens/'+file,frame:R(bezel,bezel,screenWidth,h)});
  return g;
}
// Cards are flat: one surface color, no gradient.
function card(parent,name,x,y,w,h) {
  return rectangle(parent,'Card / '+name,x,y,w,h,40,C.surface,{
    borders:[{color:C.outline,thickness:2,position:'Inside'}],
    shadows:[{color:'#00000059',blur:40,x:0,y:18}]});
}
// The same signal for both rows, so the Spotify excerpt lines up with part of the YouTube Music one.
function signal(t) {
  return Math.sin(t*0.9)*0.55 + Math.sin(t*2.3+1)*0.3 + Math.sin(t*5.1+2)*0.15;
}
function wave(parent,name,x,y,width,height,from,to,color) {
  const steps=180;
  let path='';
  for (let i=0;i<=steps;i++) {
    const t=from+(to-from)*i/steps;
    path+=(i?' L ':'M ')+(width*i/steps)+' '+(height/2-signal(t)*height/2);
  }
  const shape=sketch.ShapePath.fromSVGPath(path);
  shape.parent=parent; shape.name='Wave / '+name; shape.frame=R(x,y,width,height);
  shape.style={fills:[],borders:[{color,thickness:6,position:'Center'}],borderOptions:{lineEnd:'Round',lineJoin:'Round'}};
  return shape;
}
function line(parent,name,x,y,height,color) {
  const shape=sketch.ShapePath.fromSVGPath('M 0 0 L 0 '+height);
  shape.parent=parent; shape.name=name; shape.frame=R(x,y,2,height);
  shape.style={fills:[],borders:[{color,thickness:3,position:'Center'}],borderOptions:{dashPattern:[10,10],lineEnd:'Round'}};
  return shape;
}
function header(b) {
  logo(b,82,128,64);
  text(b,'Brand','Spotifeur',166,131,44,C.text,750);
  text(b,'Version',VERSION,698,141,32,C.jade,600,300,'right');
}

// 1. Free accounts: two sentences on the background, nothing else.
const free=board('story-01-free-accounts',0);
text(free,'Statement','Until now, Spotify playback didn’t work with free accounts.',82,620,88,C.text,750,916);
text(free,'Fix','This is now fixed.',82,1060,88,C.jade,750,916);

// 2. What Skibidisong does.
const what=board('story-02-skibidisong',1240);
header(what);
text(what,'Introducing','Introducing',82,280,44,C.jade,600);
text(what,'Title','Skibidisong',82,340,96,C.text,750,916);
text(what,'Subtitle','Realtime fallback conversion Spotify/YTB Music',82,476,40,C.secondary,500,916);
phone(what,'Player','player-sin-city.jpg',82,690,420);
card(what,'Audio',566,946,432,300);
text(what,'Audio label','Audio',606,982,30,C.secondary,500);
text(what,'Audio value','YouTube Music\nrecording',606,1032,44,C.text,650,360);
wave(what,'Audio',606,1178,352,40,0,9,C.jade);
text(what,'Detail','Turns on when Spotify stops playback, or when the account’s plan shows it will.',
  566,1293,30,C.secondary,500,432);

// 3. How a recording is chosen.
const how=board('story-03-matching',2480);
header(how);
text(how,'Title','Matched by ear',82,539,96,C.text,750,916);
text(how,'Description',
  'The first seconds of the Spotify track are compared with the first seconds of each YouTube Music result, at every offset.',
  82,675,40,C.secondary,500,916);
card(how,'Spotify excerpt',82,966,916,230);
text(how,'Spotify label','Spotify · first 8 s',122,1000,32,C.secondary,550);
wave(how,'Spotify',586,1066,372,90,6,14,C.jade);
card(how,'YouTube Music excerpt',82,1226,916,230);
text(how,'YouTube label','YouTube Music · first 15 s',122,1260,32,C.secondary,550);
wave(how,'YouTube Music',122,1326,836,90,-4,14,C.bright);
line(how,'Alignment / Start',586,1046,410,C.text);
line(how,'Alignment / End',958,1046,410,C.text);

doc.selectedLayers.clear();
const file=root+'/design/spotifeur-skibidisong.sketch';
doc.save(file,err=>{
  if(err)throw err;
  if (context.output) page.canvasLevelFrames.forEach(b=>sketch.export(b,{output:context.output,formats:'png',scales:'1',overwriting:true}));
  // Embed Google Sans Flex so the document opens with the right font on a Mac without it installed.
  const task=NSTask.launchedTaskWithLaunchPath_arguments('/usr/bin/python3',[root+'/design/embed-font.py',file]);
  task.waitUntilExit();
  if (task.terminationStatus()!=0) throw new Error('design/embed-font.py failed');
  doc.close();
  console.log('Saved three stories.');
});
})();
