const icons={
  build:'M0 0h1v1h10V0h1v2h-1v1H8v2h3v1h-1v5H8V6H4v5H2V6H1V5h3V3H1V2H0ZM5 3v2h2V3Z',
  erase:'M6 1h4v1h1v4h-1v1H9v1H8v1H7v1H6v1H3v-1H2V9H1V6h1V5h1V4h1V3h1V2h1ZM3 6v1H2v1h1v1h1v1h1V9h1V8H5V7H4V6ZM8 10h3v1H8Z',
  undo:'M4 1h1v2h5v1h1v1h1v4h-1v1h-1v1H4V9h6V5H5v2H4V6H3V5H2V4H1V3h1V2h2Z',
  sun:'M5 0h2v2H5ZM1 1h1v1h1v1H1ZM10 1h1v2H9V2h1ZM4 3h4v1h1v4H8v1H4V8H3V4h1ZM0 5h2v2H0ZM10 5h2v2h-2ZM1 9h2v1H2v1H1ZM9 9h2v2h-1v-1H9ZM5 10h2v2H5Z',
  sound:'M4 1h7v8h-1v1H7V7h1V6h2V3H5v7H4v1H1V8h1V7h2Z',
  camera:'M4 1h4v1h1v1h2v1h1v6h-1v1H1v-1H0V4h1V3h2V2h1ZM5 4v1H4v1H3v2h1v1h1v1h2V9h1V8h1V6H8V5H7V4ZM5 5h2v1h1v2H7v1H5V8H4V6h1Z',
  island:'M6 0h1v1h2v1h1v2H9V3H8V2H7v4h2v1h2v2H1V8h1V7h2V6h2V3H5v1H3V3h1V2H2v1H1V2h1V1h3v1h1ZM0 10h3v1H0ZM4 10h5v1H4ZM10 10h2v1h-2Z',
  plus:'M5 1h2v4h4v2H7v4H5V7H1V5h4Z',minus:'M1 5h10v2H1Z'
}
icons.redo=icons.undo
function icon(name){
  const flip=name==='redo'?'transform="translate(12 0) scale(-1 1)"':''
  return '<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path fill-rule="evenodd" '+flip+' d="'+icons[name]+'"/></svg>'
}
const panel=$('panel'),bar=$('bar'),audio=$('audio')
let opened='',category='Nature',timeout
const buttons={}
function note(text){
  clearTimeout(timeout)
  $('note').textContent=text;$('note').classList.add('show')
  timeout=setTimeout(()=>$('note').classList.remove('show'),1900)
}
function button(el,text,action,pressed){
  const b=document.createElement('button')
  b.textContent=text
  b.onclick=action
  if(pressed!==undefined)b.setAttribute('aria-pressed',pressed)
  el.append(b)
  return b
}
function control(el,name,label,action){
  const b=buttons[name]=button(el,'',action)
  b.title=label;b.setAttribute('aria-label',label.split(' (')[0])
  b.innerHTML=icon(name)
}

function refresh(){
  options()
  const active={build:opened==='build'||!!tool&&tool!=='Eraser',erase:tool==='Eraser',sun:opened==='sun',island:opened==='island'}
  for(let key in active)buttons[key].setAttribute('aria-pressed',active[key])
  buttons.undo.disabled=!changes.length;buttons.redo.disabled=!redo.length
  buttons.plus.disabled=zoom>=6;buttons.minus.disabled=zoom<=.5
  $('scale').textContent=zoom+'×'
  view.className=tool?tool==='Eraser'?'erase':'edit':''
}
function closePanel(){
  opened='';panel.hidden=true;panel.replaceChildren();refresh()
}
function select(type){
  tool=type;orientation=design=0;brush=1;mouse=null
  if(type==='Eraser')closePanel()
  else if(innerWidth<=640){closePanel();note(titleOf(type)+' · '+toolHelp())}
  else{build();refresh()}
}
function toggle(name){
  const same=opened===name
  if(name!=='build'||tool==='Eraser')tool=null
  closePanel()
  if(same)return
  opened=name;panel.hidden=false
  if(name==='build')build()
  if(name==='sun')timePanel()
  if(name==='island')manage()
  refresh()
}
const categories={
  Paths:['Dirt','Stone','Gravel','Steps','Planks'],Terrain:['Raise','Lower','Flatten','Water','Sand','Grass','Stone stairs'],
  Nature:['Cherry','Maple','Pine','Cedar','Bamboo','Bush','Flowers','Rock','Rice'],
  Houses:['House','Storehouse','Watermill','Shrine','Torii'],Decor:['Stone lamp','Tea bench','Well','Fence','Bridge','Banner','Fox'],
  Lights:['Lantern','Lantern string','Torch','Garden light']
}
function block(parent,cls){
  const div=document.createElement('div')
  div.className=cls;parent.append(div);return div
}
function build(){
  panel.replaceChildren()
  const tabs=block(panel,'tabs'),grid=block(panel,'grid')
  for(let key in categories)button(tabs,key,()=>{category=key;tool=null;build();refresh()},category===key)
  for(let t of categories[category]){
    const btn=button(grid,titleOf(t),()=>select(t),tool===t)
    const v=tool===t?currentVariant():0
    const s=sprite(t,v)
    const thumb=canvas(124,98),c=thumb.getContext('2d')
    c.imageSmoothingEnabled=false
    const bounds=s.getContext('2d').getImageData(0,0,s.width,s.height).data
    let x0=160,y0=160,x1=0,y1=0
    for(let i=3;i<bounds.length;i+=4)if(bounds[i]){
      let x=(i>>2)%160,y=floor(i/640)
      x0=min(x0,x);y0=min(y0,y);x1=max(x1,x);y1=max(y1,y)
    }
    const scale=min(3.4,110/(x1-x0+1),90/(y1-y0+1))
    c.translate(62,49);c.scale(scale,scale)
    c.drawImage(s,-(x0+x1)/2,-(y0+y1)/2)
    if(t==='Watermill'){c.save();c.translate(80-(x0+x1)/2,118-(y0+y1)/2);if(v>=6)c.scale(-1,1);const prev=ctx;ctx=c;wheel(0);ctx=prev;c.restore()}
    btn.prepend(thumb)
  }
  panel.scrollTop=0
}
function updateTime(){
  if(!$('clock'))return
  const minutes=floor(clock*60)
  $('clock').value=minutes
  $('readout').textContent=[floor(minutes/60),minutes%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function timePanel(){
  panel.replaceChildren()
  function row(label){
    const r=block(panel,'row')
    r.innerHTML='<label>'+label+'</label>'
    return r
  }
  const r=row('Time')
  r.insertAdjacentHTML('beforeend','<input id="clock" aria-label="Time" type="range" min="0" max="1439"><output id="readout"></output>')
  updateTime()
  $('clock').oninput=e=>{
    clock=+e.target.value/60;running=false
    play.setAttribute('aria-pressed',false);updateTime()
  }
  $('clock').onchange=save
  const presets=row('')
  for(let [label,h] of Object.entries({Dawn:6,Noon:12,Dusk:18.3,Night:22}))button(presets,label,()=>{clock=h;running=false;save();timePanel()})
  const play=button(presets,'Let time pass',()=>{running=!running;save();timePanel()},running)
  const weathers=row('Weather'),seasons=row('Season')
  button(weathers,'Auto',()=>{autoWeather=true;weatherStep=-1;save();timePanel()},autoWeather).title='Automatic weather'
  for(let w of ['Clear','Rain','Snow','Windy'])button(weathers,w,()=>{autoWeather=false;weather=w;syncWeatherSound();dirty=true;save();timePanel()},!autoWeather&&weather===w)
  if(autoWeather)weathers.querySelector('button').textContent='Auto · '+weather.toLowerCase()
  for(let s of Object.keys(colors))button(seasons,s,()=>{
    if(season!==s){season=s;rebuild(true);save();timePanel()}
  },season===s)
}
const key='komorebi.v1'
function state(){return {version:2,changes,strokes,weather,autoWeather,season,clock,running}}
let canSave=true
function save(){
  try{localStorage.setItem(key,JSON.stringify(state()))}
  catch{canSave=false;note('Storage unavailable · Save a file instead')}
}
function restore(data){
  const old=data.version===1
  const baseSize=old?2045:base.length
  const valid=(o,i)=>Number.isInteger(o)?o>=0&&o<baseSize+i:
    Array.isArray(o)&&o.length===4&&Number.isInteger(o[0])&&abs(o[0])<=W/2&&Number.isInteger(o[1])&&abs(o[1])<=H/2&&
    typeof o[2]==='string'&&(Object.hasOwn(drawings,o[2])||isPaint(o[2]))&&Number.isInteger(o[3])&&o[3]>=0&&o[3]<12
  if(![1,2].includes(data.version)||!Array.isArray(data.changes)||data.changes.length>25000||!data.changes.every(valid)||
    typeof data.season!=='string'||!Object.hasOwn(colors,data.season)||!['Clear','Rain','Snow','Windy'].includes(data.weather)||
    !Number.isFinite(data.clock)||data.clock<0||data.clock>=24)throw Error('Invalid island')
  const lengths=old?data.changes.map(()=>1):data.strokes
  if(!Array.isArray(lengths)||!lengths.every(n=>Number.isInteger(n)&&n>0)||lengths.reduce((a,b)=>a+b,0)!==data.changes.length)throw Error('Invalid strokes')
  const repaint=season!==data.season
  changes=data.changes.map(o=>typeof o==='number'&&o>=baseSize?o+base.length-baseSize:o)
  strokes=lengths
  ;({season,clock,weather}=data)
  terrainDirty=true;running=!!data.running;autoWeather=!!data.autoWeather
  syncWeatherSound();redo=[];rebuild(repaint);closePanel()
}
function download(blob,name){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download=name;a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function picture(){
  closePanel();mouse=null;draw(performance.now()/1000)
  const photo=canvas(view.width*max(1,zoom),view.height*max(1,zoom)),c=photo.getContext('2d')
  c.imageSmoothingEnabled=false;c.drawImage(view,0,0,photo.width,photo.height)
  photo.toBlob(blob=>download(blob,'komorebi.png'))
  note('Picture saved')
}
function home(){
  cx=homeX();cy=-5;zoom=initialZoom()
  size();closePanel()
}
function confirmReplace(action){
  panel.replaceChildren()
  const content=block(panel,'manage')
  content.innerHTML='<p>Replace your current island? Save a file first to keep a copy.</p>'
  button(content,'Cancel',manage)
  button(content,'Replace island',action).classList.add('danger')
}
function manage(){
  panel.replaceChildren()
  const m=block(panel,'manage')
  m.innerHTML=canSave?'<p>Your island saves automatically in this browser.</p>':'<p>Save a file to keep your changes in this browser.</p>'
  button(m,'Return to shrine',home)
  button(m,'Save to a file',()=>download(new Blob([JSON.stringify(state())],{type:'application/json'}),'komorebi.json'))
  button(m,'Open a file',()=>$('file').click())
  button(m,'Start over',()=>confirmReplace(()=>{
    restore({version:2,weather:'Clear',season:'Spring',clock:16.5,changes:[],strokes:[],autoWeather:true,running:true});home();save()
  })).classList.add('danger')
}
$('file').onchange=async e=>{
  const f=e.target.files[0];e.target.value=''
  if(!f)return
  const contents=f.size<=2000000?await f.text():''
  confirmReplace(()=>{
    try{restore(JSON.parse(contents));save();home();note('Island opened')}
    catch{note('Invalid island file');manage()}
  })
}
function syncWeatherSound(){
  const src=weather==='Rain'?'rain.mp3':'forest.mp3'
  if(audio.getAttribute('src')===src)return
  const active=!audio.paused
  audio.src=src
  if(active)audio.play().catch(()=>{syncAudio();note('Tap sound to resume')})
}
function syncAudio(){
  const b=buttons.sound,text=audio.paused?'Turn sound on':'Turn sound off'
  b.title=text+' (M)';b.setAttribute('aria-label',text)
  b.innerHTML=icon('sound')
  if(audio.paused)b.querySelector('svg').insertAdjacentHTML('beforeend','<path d="M0 0L12 12" stroke="#172829" stroke-width="2.5"/><path d="M0 0L12 12" stroke="currentColor" stroke-width="1"/>')
}
audio.onplay=audio.onpause=syncAudio
function sound(){
  syncWeatherSound()
  if(audio.paused)audio.play().catch(()=>{syncAudio();note('Audio unavailable')})
  else audio.pause()
}
control(bar,'build','Build (B)',()=>toggle('build'))
control(bar,'erase','Eraser (E)',()=>tool==='Eraser'?done():select('Eraser'))
control(bar,'undo','Undo (Ctrl Z)',undo)
control(bar,'redo','Redo (Ctrl Y)',again)
bar.append(document.createElement('i'))
control(bar,'sun','Time, weather and season (T)',()=>toggle('sun'))
control(bar,'sound','Turn sound on (M)',sound)
control(bar,'camera','Take a picture (P)',picture)
control(bar,'island','Your island',()=>toggle('island'))
control($('zoom'),'plus','Zoom in (+)',()=>stepZoom(1))
$('zoom').insertAdjacentHTML('beforeend','<span id="scale"></span>')
control($('zoom'),'minus','Zoom out (-)',()=>stepZoom(-1))
syncAudio()


// Each touch gesture starts in screen coordinates. Keep the same point under a pinch.
const pointers=new Map(),steps=[.5,1,1.5,2,2.5,3,4,5,6]
let down=null,pinch=null
function bound(){
  cx=clamp(cx,-W/2+100,W/2-100);cy=clamp(cy,-H/2+100,H/2-100)
  dirty=true
}
function stepZoom(dir,x=innerWidth/2,y=innerHeight/2){
  const next=steps[clamp(steps.indexOf(zoom)+dir,0,steps.length-1)]
  cx+=(x-innerWidth/2)*(1/zoom-1/next)
  cy+=(y-innerHeight/2)*(1/zoom-1/next)
  zoom=next;size();bound();refresh();mouse=null
}
function hit(x,y){
  for(let i=objects.length-1;i>=0;i--){
    const obj=objects[i], [u,v,t,n]=obj.screen
    if(isPaint(t))continue
    if(abs(x-u)>79||y-v>39||y-v< -118)continue
    if(sprite(t,n).getContext('2d').getImageData(x-u+80,y-v+118,1,1).data[3])return obj
  }
}
function point(x,y){
  return [round(cx+(x-innerWidth/2)/zoom),round(cy+(y-innerHeight/2)/zoom)]
}
function gesture(){
  let [[x,y],[u,v]]=[...pointers.values()]
  return {x:(x+u)/2,y:(y+v)/2,d:Math.hypot(x-u,y-v)}
}
view.onpointerdown=e=>{
  view.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,[e.clientX,e.clientY])
  mouse=null
  if(pointers.size===1){
    const dismissed=opened&&!(opened==='build'&&tool)
    if(opened)closePanel()
    const pan=dismissed||e.button!==0||spaceHeld
    down={x:e.clientX,y:e.clientY,cx,cy,drag:!!pan,paint:!pan&&tool&&dragTool()}
    if(down.paint)startStroke(...point(e.clientX,e.clientY))
  }else{stroke=null;down=null;pinch=gesture()}
}
view.onpointermove=e=>{
  if(!pointers.has(e.pointerId)){
    if(e.pointerType!=='touch')mouse=point(e.clientX,e.clientY)
    return
  }
  pointers.set(e.pointerId,[e.clientX,e.clientY])
  if(pointers.size>=2&&pinch){
    const now=gesture()
    cx-=(now.x-pinch.x)/zoom;cy-=(now.y-pinch.y)/zoom
    if(now.d>pinch.d*1.23||now.d<pinch.d*.81)stepZoom(now.d>pinch.d?1:-1,now.x,now.y)
    else now.d=pinch.d
    pinch=now;bound()
  }else if(down){
    if(down.paint){
      mouse=point(e.clientX,e.clientY)
      extendStroke(...mouse);return
    }
    let dx=e.clientX-down.x,dy=e.clientY-down.y
    if(Math.hypot(dx,dy)>5)down.drag=true
    if(down.drag){cx=down.cx-dx/zoom;cy=down.cy-dy/zoom;bound()}
  }
}
view.onpointerleave=()=>mouse=null
view.onpointercancel=view.onpointerup=e=>{
  pointers.delete(e.pointerId)
  if(e.type==='pointerup'&&down&&!down.drag&&tool){
    const pos=point(e.clientX,e.clientY)
    if(!stroke)startStroke(...pos)
    else extendStroke(...pos)
    finishStroke()
  }
  down=null;pinch=null;stroke=null;mouse=null
}
view.oncontextmenu=e=>{e.preventDefault();done()}
let wheelTime=0
view.onwheel=e=>{
  e.preventDefault()
  if(e.timeStamp-wheelTime<65)return
  wheelTime=e.timeStamp;stepZoom(e.deltaY<0?1:-1,e.clientX,e.clientY)
}
window.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase()
  if(e.ctrlKey||e.metaKey){
    if(k==='z'||k==='y'){e.preventDefault();k==='y'||e.shiftKey?again():undo()}
    return
  }
  if(k==='escape'){done();view.focus();return}
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){spaceHeld=true;e.preventDefault()}
  if(tool){
    if(k==='v'&&variants[tool])cycleDesign()
    if(k==='r'&&rotatable.includes(tool))rotate()
    if(k==='['||k===']')resizeBrush(k===']'?1:-1)
  }
  if(e.target.tagName==='INPUT'||e.altKey)return
  const actions={b:'build',e:'erase',t:'sun',p:'camera',m:'sound','+':'plus','=':'plus','-':'minus'}
  if(Object.hasOwn(actions,k))buttons[actions[k]].click()
  const delta=36/zoom
  if(k.startsWith('arrow')){
    cx+=delta*((k==='arrowright')-(k==='arrowleft'))
    cy+=delta*((k==='arrowdown')-(k==='arrowup'));bound()
  }
})
window.addEventListener('keyup',e=>{if(e.code==='Space')spaceHeld=false})
window.addEventListener('blur',()=>{spaceHeld=false})
window.addEventListener('resize',size)
window.addEventListener('pagehide',save)
try{
  const saved=localStorage.getItem(key)
  if(saved)restore(JSON.parse(saved))
}catch(e){if(e.name==='SecurityError')canSave=false;else note('Saved island unavailable')}
refresh();$('loading').remove();requestAnimationFrame(animate)

