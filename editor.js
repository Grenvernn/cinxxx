let brush=1,orientation=0,design=0,stroke=null,strokes=[],spaceHeld=false
const scatterTypes=['Cherry','Cedar','Pine','Bamboo','Maple','Flowers','Bush','Rock']
const hasBrush=()=>scatterTypes.includes(tool)||isPaint(tool)||tool==='Eraser'
const dragTool=()=>isPaint(tool)||(hasBrush()&&brush>1)
const currentVariant=()=>design+orientation*6
function done(){tool=null;stroke=null;mouse=null;closePanel()}
function cycleDesign(){design=(design+1)%variants[tool];reselect()}
function rotate(){orientation=1-orientation;reselect()}
function resizeBrush(n){if(hasBrush()){brush=clamp(brush+n,1,5);options()}}
function reselect(){if(opened==='build')build();options()}
function toolHelp(){
  if(tool==='Eraser')return brush>1?'Drag to erase':'Tap to erase'
  if(isPaint(tool))return 'Drag to paint'
  if(brush>1)return 'Drag to scatter'
  return innerWidth<=640?'Tap to place':'Click to place'
}
function options(){
  const el=$('selected')
  el.hidden=!tool
  el.replaceChildren()
  if(!tool)return
  const label=document.createElement('span')
  label.textContent=opened?toolHelp():titleOf(tool)
  el.append(label)
  function option(txt,title,fn){
    const b=button(el,txt,fn)
    b.title=title;b.setAttribute('aria-label',title.split(' (')[0])
    return b
  }
  if(rotatable.includes(tool))option(innerWidth<640?'↻':'↻  R','Rotate (R)',rotate)
  if(variants[tool])option((innerWidth<=640?'V ':'V · Design ')+(design+1)+'/'+variants[tool],'Another design (V)',cycleDesign)
  if(hasBrush()){
    option('−','Smaller brush ([)',()=>resizeBrush(-1)).disabled=brush===1
    const n=document.createElement('output')
    n.textContent=brush;el.append(n)
    option('+','Larger brush (])',()=>resizeBrush(1)).disabled=brush===5
  }
  option('×','Done (Esc)',done)
}
const footprint={Shrine:37,House:27,Watermill:33,Storehouse:25,Torii:17,Bridge:16,Well:12,Rice:30,'Tea bench':11}
function obstacle(c,t){
  const {x,y}=c
  if(wetCell(c)&&!isPaint(t)&&t!=='Bridge'&&t!=='Watermill')return 'Choose dry land'
  if(isPaint(t)&&wetCell(c)&&!['Grass','Sand','Water','Raise','Flatten'].includes(t))return 'Fill the water first'
  const r=footprint[t]||3
  for(const {a:[u,v,k]} of objects){
    if(isPaint(k)||k==='Flowers')continue
    const dist=abs(x-u)+abs(y-v)*2
    const radius=footprint[k]||5
    if(dist<r+radius&&!(t==='Stone stairs'&&k==='Bridge'))return titleOf(k)+' in the way'
  }
  return ''
}
function visitBrush(c,visit){
  const radius=brush-1
  for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
    if(i*i+j*j>radius*(radius+.5))continue
    const cell=loc.get((c.u+i)*1024+c.v+j)
    if(cell&&abs(cell.x)<W/2&&abs(cell.y)<H/2)visit(cell)
  }
}
function startStroke(x,y){
  stroke={x,y,level:pickCell(x,y)?.h??0,seen:new Set(),remove:new Set(),pending:[],error:''}
  dab(x,y)
}
function extendStroke(x,y){
  if(!stroke)return
  const {x:a,y:b}=stroke
  const count=max(1,Math.ceil(Math.hypot(x-a,y-b)/6))
  for(let i=1;i<=count;i++)dab(round(a+(x-a)*i/count),round(b+(y-b)*i/count))
  stroke.x=x;stroke.y=y
}
function dab(x,y){
  const c=pickCell(x,y)
  if(!c){stroke.error='Outside the island map';return}
  if(tool==='Eraser'&&brush===1){
    const id=hit(x,y)?.id??c.edit
    if(id!=null)stroke.remove.add(id)
    else stroke.error='Nothing to erase here'
    return
  }
  if(stroke.lastCell===c.id)return
  stroke.lastCell=c.id
  visitBrush(c,cell=>{
    if(stroke.seen.has(cell.id))return
    stroke.seen.add(cell.id)
    const {x,y,h,edit}=cell
    if(tool==='Eraser'){
      if(edit!=null)stroke.remove.add(edit)
      for(const o of objects)if(!isPaint(o.a[2])&&gridAt(o.a[0],o.a[1])===cell)stroke.remove.add(o.id)
      return
    }
    const block=obstacle(cell,tool)
    if(block){stroke.error=block;return}
    let v=currentVariant()
    if(terrainTools.includes(tool)){
      const level=tool==='Flatten'?stroke.level:h+(tool==='Raise'?1:-1)
      if(level>4||level< -3){stroke.error='Height limit reached';return}
      if(h===level)return
      v=level+3
    }else if(isPaint(tool)){
      if(cell.paint===tool)return
    }else if(brush>1){
      if(cell!==c&&Math.random()>.35)return
      if(stroke.pending.some(([a,b])=>abs(a-x)+2*abs(b-y)<(tool==='Flowers'?14:44)))return
      v=floor(Math.random()*(variants[tool]||1))
    }
    stroke.pending.push([x,y,tool,v])
  })
}
function finishStroke(){
  const actions=[...stroke.pending,...stroke.remove]
  if(!actions.length){if(stroke.error)note(stroke.error);return}
  if(changes.length+actions.length>25000){note('Island edit limit reached');return}
  changes.push(...actions)
  strokes.push(actions.length)
  redo=[];applyChanges(actions)
}
function applyChanges(batch){
  if(batch.some(a=>typeof a==='number'||isPaint(a[2])))terrainDirty=true
  rebuild();refresh();save()
}
function undo(){
  if(strokes.length){
    const batch=changes.splice(-strokes.pop())
    redo.push(batch);applyChanges(batch)
  }
}
function again(){
  if(redo.length){
    const batch=redo.pop()
    changes.push(...batch);strokes.push(batch.length);applyChanges(batch)
  }
}
function outlineCell(c,col,fill){
  const x=c.x,y=c.y-c.h*STEP
  if(fill)diamond(x,y,16,8,fill)
  for(let s of [-1,1])for(let d of [-1,1])line(x,y+8*s,x+16*d,y,col)
  for(let s of [-1,1])rect(x+16*s-1,y-1,3,3,'#fff8da')
}
function drawCursor(x,y){
  const cell=pickCell(x,y)
  if(!cell)return
  ctx.save()
  if(stroke){
    ctx.globalAlpha=.68
    for(const [u,v,t,n] of stroke.pending){
      const c=gridAt(u,v)
      if(isPaint(t))diamond(u,v-c.h*STEP,16,8,tiles[t]||'#bce488')
      else ctx.drawImage(sprite(t,n),u-80,v-118-c.h*STEP)
    }
    for(const id of stroke.remove){
      const o=objects.find(o=>o.id===id)
      if(o)diamond(o.screen[0],o.screen[1],16,8,'#ff6537')
    }
    ctx.globalAlpha=1
  }
  if(tool==='Eraser'){
    const o=hit(x,y)
    if(o&&brush===1){
      const [a,b,t,n]=o.screen
      ctx.globalAlpha=.6
      ctx.drawImage(shadow(t,n),a-80,b-118);ctx.globalAlpha=1
      outlineCell(gridAt(a,o.a[1]),'#ff8f65','#ff5e4a70')
    }else visitBrush(cell,c=>outlineCell(c,'#ff8860','#ff65443d'))
  }else{
    const blocked=obstacle(cell,tool)
    visitBrush(cell,c=>outlineCell(c,blocked?'#ff774b':'#c7ff87',blocked?'#e941323b':'#bdfb6932'))
    if(!isPaint(tool)&&brush===1){
      ctx.globalAlpha=blocked?.35:.74
      ctx.drawImage(sprite(tool,currentVariant()),cell.x-80,cell.y-cell.h*STEP-118+(tool==='Stone stairs'?STEP/2:0))
    }
  }
  ctx.restore()
}

