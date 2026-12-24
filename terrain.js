// One diamond spans 32 by 16 pixels. The owner buffer maps a pixel on a
// ledge or a cliff face back to the cell the pointer is actually over.
const STEP=10, field=canvas(W,H), fctx=field.getContext('2d')
const fieldImage=fctx.createImageData(W,H), surface=new Uint32Array(fieldImage.data.buffer)
const owners=new Uint16Array(W*H),cells=[],loc=new Map()
let flatPixels,terrainDirty=true
const indexOfPoint=(x,y)=>round(x)+W/2+(round(y)+H/2)*W
function gridAt(x,y){
  const u=round((x+y*2)/32), v=round((y*2-x)/32)
  return loc.get(u*1024+v)
}
function pickCell(x,y){
  if(abs(x)>=W/2||abs(y)>=H/2)return
  return cells[owners[indexOfPoint(x,y)]]||gridAt(x,y)
}
function cellHeight(x,y){
  return (gridAt(x,y)?.h||0)*STEP
}
function initCells(){
  if(cells.length)return
  for(let y=-H/2;y<=H/2;y+=8){
    for(let x=-W/2+((y/8+W/32)&1)*16;x<=W/2;x+=32){
      const u=(x+2*y)/32,v=(2*y-x)/32
      const i=indexOfPoint(clamp(x,-W/2,W/2-1),clamp(y,-H/2,H/2-1))
      const wet=terrain[i]<7
      // A terraced shrine above the lowlands and two wooded ridges.
      const r=abs(x-6)/335+abs(y+55)/206
      const b=abs(y-bank(x))
      let h=-2
      if(!wet&&terrain[i]>=9&&b>45){
        if(r<1.35)h=-1
        if(r<=1.02&&b>60)h=0
        if(x>0&&y>0&&x+2*y>=272)h=min(h,-1)
        if(x>0&&y>0&&x+2*y>=336)h=-2
        if(y< -135||x< -315||x>390&&y<60){
          let n=noise(x/330,y/155)+noise(x/131,y/89)*.36
          if(b>100&&terrain[i]>9)h=max(h,clamp(floor(6*n-.95),-2,2))
        }
      }
      const cell={x,y,u,v,id:cells.length,level:h,h,wet,paint:null,edit:null}
      cells.push(cell);loc.set(u*1024+v,cell)
    }
  }
}
function updateCells(){
  for(const c of cells){c.h=c.level;c.paint=c.edit=null}
  for(const {a:[x,y,t,k],id} of objects){
    if(!isPaint(t))continue
    const c=gridAt(x,y)
    if(!c)continue
    c.edit=id
    if(tiles[t]){
      c.paint=t

    }else{
      c.h=clamp(k-3,-3,4)
      if(c.paint==='Water'||c.wet&&!c.paint)c.paint='Grass'
    }
  }
  rebuildField()
}
const earth=palette('3b2338 50273a 72383c 894534 ab6041 543945 3a2838 415b33').map(x=>rgba(x.slice(1)))
const tints={
  Stone:'776173 b59791 c9aea1 b9a19d e2c9ab',Dirt:'955536 be794c c68754 cd9361 dea86b',
  Planks:'643342 ad6946 b87448 ca8951 e5a566',Steps:'43434a 65606a 958b83 aba296 c8b6a4',
  Gravel:'9d877c c6b4a3 c8b9a6 ceC0ae e0d2b7',Sand:'d4945f e9b475 ecbf85 f7cb8f fdd79b',
  Water:'1c455e 235675 276385 32718b 5497a2'
}
function rebuildField(){
  const paints={}
  for(const [key,val] of Object.entries(tints))paints[key]=val.split(' ').map(rgba)
  paints.Grass=colors[season].split(' ').slice(2,7).map(rgba)
  surface.fill(rgba('143459'))
  for(const c of cells){
    const {x,y,h,paint,id}=c, z=h*STEP
    const p=paints[paint]
    for(let dx=-16;dx<16;dx++){
      const X=x+dx
      if(X< -W/2||X>=W/2)continue
      const dy=8-floor(abs(dx+.5)/2)
      const side=dx>=0
      const next=loc.get((c.u+(side?1:0))*1024+c.v+(side?0:1))
      const drop=max(0,h-(next?.h??h))*STEP
      let i=indexOfPoint(X,y-dy-z)
      for(let d=-dy;d<dy;d++,i+=W){
        if(i<0||i>=surface.length)continue
        let color=flatPixels[i+z*W]
        if(p){
          const Y=y+d
          const a=X+2*Y,b=2*Y-X
          const n=table[(X+Y*317)&65535]+.5
          let k=n<.12?1:n>.88?3:2
          if(paint==='Stone')k=(a&15)<2||((b+(a&16))&31)<2?0:(a&15)<4?4:2
          if(paint==='Planks')k=(b&7)<2?0:(b&7)<4?4:2
          if(paint==='Gravel'&&(a&7)<2)k=4
          if(paint==='Steps'&&(dx*dx+4*d*d>64))color=paints.Grass[k]
          else color=p[k]
        }
        surface[i]=color;owners[i]=id
      }
      for(let j=0;j<drop;j++,i+=W){
        if(i<0||i>=surface.length)continue
        const n=table[(X*5+j*23)&65535]
        let k=j===0?7:j<3?1:j>=drop-2?0:(side?2:3)+(n>.25?1:n<-.38?-1:0)
        if(j%9===6&&n<.23)k=1
        surface[i]=earth[k];owners[i]=id
      }
    }
  }
  fctx.putImageData(fieldImage,0,0)
  terrainDirty=false
}
function wetCell(c){return c.paint?c.paint==='Water':c.wet}

