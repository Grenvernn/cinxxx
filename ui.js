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
$('selected').onclick=()=>{tool=null;closePanel()}
function refresh(){
  $('selected').hidden=!tool
  $('selected').textContent=tool?tool+'   ×':''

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
  tool=tool===type?null:type
  closePanel()
  if(tool)note(tool+' · Tap to '+(tool==='Eraser'?'erase':'place'))
}
function toggle(name){
  const same=opened===name
  tool=null;closePanel()
  if(same)return
  opened=name;panel.hidden=false
  if(name==='build')build()
  if(name==='sun')timePanel()
  if(name==='island')manage()
  refresh()
}
const categories={
  Paths:['Stone','Dirt','Planks','Bridge'],Terrain:['Grass','Water','Sand','Rock'],
  Nature:['Cherry','Maple','Pine','Cedar','Bamboo','Bush','Flowers','Rock','Rice'],
  Houses:['House','Shrine'],Decor:['Torii','Banner','Fox'],Lights:['Stone lamp','Lantern']
}
function block(parent,cls){
  const div=document.createElement('div')
  div.className=cls;parent.append(div);return div
}
function build(){
  panel.replaceChildren()
  const tabs=block(panel,'tabs'),grid=block(panel,'grid')
  for(let key in categories)button(tabs,key,()=>{category=key;build()},category===key)
  for(let t of categories[category]){
    const btn=button(grid,t,()=>select(t)),s=sprite(t)
    let thumb=canvas(112,100)
    const c=thumb.getContext('2d')
    c.imageSmoothingEnabled=false
    const small=['Flowers','Bush','Rock','Fox','Grass','Sand','Water','Stone','Planks','Dirt','Lantern','Stone lamp'].includes(t)
    const scale=['Bush','Rock','Flowers'].includes(t)?3:small?1.7:t==='Bridge'||t==='Shrine'?.77:1
    c.translate(56,scale===3?63:small?77:80)
    c.scale(scale,scale)
    c.drawImage(s,-80,-118)
    btn.prepend(thumb)
  }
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
  for(let w of ['Clear','Rain','Snow','Windy'])button(weathers,w,()=>{weather=w;save();timePanel()},weather===w)
  for(let s of Object.keys(colors))button(seasons,s,()=>{
    if(season!==s){season=s;rebuild(true);save();timePanel()}
  },season===s)
}
const key='komorebi.v1'
function state(){return {version:1,changes,weather,season,clock,running}}
let canSave=true
function save(){
  try{localStorage.setItem(key,JSON.stringify(state()))}
  catch{canSave=false;note('Storage unavailable · Save a file instead')}
}
function restore(data){
  const valid=(o,i)=>Number.isInteger(o)?o>=0&&o<base.length+i:
    Array.isArray(o)&&o.length===4&&Number.isFinite(o[0])&&abs(o[0])<=W/2&&Number.isFinite(o[1])&&abs(o[1])<=H/2&&
    (Object.hasOwn(drawings,o[2])||Object.hasOwn(tiles,o[2]))&&typeof o[2]==='string'&&Number.isInteger(o[3])&&o[3]>=0&&o[3]<6
  if(data.version!==1||!Array.isArray(data.changes)||data.changes.length>25000||!data.changes.every(valid)||
    typeof data.season!=='string'||!Object.hasOwn(colors,data.season)||!['Clear','Rain','Snow','Windy'].includes(data.weather)||
    !Number.isFinite(data.clock)||data.clock<0||data.clock>=24)throw Error('Invalid island')
  const repaint=season!==data.season
  ;({changes,season,clock,weather}=data)
  running=!!data.running;redo=[];rebuild(repaint);closePanel()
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
  cx=0;cy=-11;zoom=initialZoom()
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
    restore({version:1,weather:'Clear',season:'Spring',clock:16.5,changes:[]});home();save()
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
function syncAudio(){
  const b=buttons.sound,text=audio.paused?'Turn sound on':'Turn sound off'
  b.title=text+' (M)';b.setAttribute('aria-label',text)
  b.innerHTML=icon('sound')
  if(audio.paused)b.querySelector('svg').insertAdjacentHTML('beforeend','<path d="M0 0L12 12" stroke="#172829" stroke-width="2.5"/><path d="M0 0L12 12" stroke="currentColor" stroke-width="1"/>')
}
audio.onplay=audio.onpause=syncAudio
function sound(){
  if(audio.paused)audio.play().catch(()=>{syncAudio();note('Audio unavailable')})
  else audio.pause()
}
function edit(entry){
  changes.push(entry);redo=[];applyChanges()
}
function applyChanges(){
  rebuild();refresh();save()
}
function undo(){
  if(changes.length){redo.push(changes.pop());applyChanges()}
}
function again(){
  if(redo.length){changes.push(redo.pop());applyChanges()}
}
control(bar,'build','Build (B)',()=>toggle('build'))
control(bar,'erase','Eraser (E)',()=>select('Eraser'))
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
    const obj=objects[i], [u,v,t,n]=obj.a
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
  pointers.set(e.pointerId,[e.clientX,e.clientY]);mouse=null
  if(pointers.size===1){
    down={x:e.clientX,y:e.clientY,cx,cy,drag:!!opened||e.button!==0}
    if(opened)closePanel()
  }else{down=null;pinch=gesture()}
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
    let dx=e.clientX-down.x,dy=e.clientY-down.y
    if(Math.hypot(dx,dy)>5)down.drag=true
    if(down.drag){cx=down.cx-dx/zoom;cy=down.cy-dy/zoom;bound()}
  }
}
view.onpointerleave=()=>mouse=null
view.onpointercancel=view.onpointerup=e=>{
  pointers.delete(e.pointerId)
  if(e.type==='pointerup'&&down&&!down.drag&&tool){
    let [x,y]=point(e.clientX,e.clientY)
    if(tool==='Eraser'){
      const obj=hit(x,y)
      if(obj)edit(obj.id)
    }else if(abs(x)<W/2&&abs(y)<H/2)edit([x,y,tool,0])
    else note('Outside the island map')
  }
  down=null;pinch=null
}
view.oncontextmenu=e=>{e.preventDefault();tool=null;closePanel()}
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
  if(k==='escape'){tool=null;closePanel();view.focus();return}
  if(e.target.tagName==='INPUT'||e.altKey)return
  const actions={b:'build',e:'erase',t:'sun',p:'camera',m:'sound','+':'plus','=':'plus','-':'minus'}
  if(Object.hasOwn(actions,k))buttons[actions[k]].click()
  const delta=36/zoom
  if(k.startsWith('arrow')){
    cx+=delta*((k==='arrowright')-(k==='arrowleft'))
    cy+=delta*((k==='arrowdown')-(k==='arrowup'));bound()
  }
})
window.addEventListener('resize',size)
window.addEventListener('pagehide',save)
try{
  const saved=localStorage.getItem(key)
  if(saved)restore(JSON.parse(saved))
}catch(e){if(e.name==='SecurityError')canSave=false;else note('Saved island unavailable')}
refresh();requestAnimationFrame(animate)

