const $=id=>document.getElementById(id), view=$('view'), screenCtx=view.getContext('2d')
const scene=canvas(1,1),sc=scene.getContext('2d')
function initialZoom(){return innerWidth<356?1.5:innerWidth<850?2:innerHeight<740?2.5:3}
const homeX=()=>innerWidth<640?5:31
let cx=homeX(),cy=-5,zoom=initialZoom(),dirty=true,clock=16.5,weather='Clear',running=true,autoWeather=true
const clamp=(x,a,b)=>min(b,max(a,x))
const mod=(x,n)=>(x%n+n)%n
const silhouettes=new Map()
function shadow(t,v){
  const key=t+v+season
  if(silhouettes.has(key))return silhouettes.get(key)
  const el=canvas(160,160),c=el.getContext('2d')
  c.drawImage(sprite(t,v),0,0)
  c.globalCompositeOperation='source-in';c.fillStyle='#132244';c.fillRect(0,0,160,160)
  silhouettes.set(key,el);return el
}
function groundProp(t){return t==='Bridge'||t==='Rice'||t==='Stone stairs'}
let sunStep=0,visible=[],activeLights=[],ripples=[],moving=[],moonMask=canvas(1,1)
const shadeLayer=canvas(1,1)
const air=canvas(384,256)
function cloudTexture(){
  const c=air.getContext('2d')
  for(let y=0;y<256;y++)for(let x=0;x<384;x++){
    let n=noise(x/71,y/32)+noise(x/30,y/18)*.6+noise(x/10,y/6)*.2
    c.fillStyle=n>.18?'#1b214332':n>.1&&(x+y)%2?'#1b21432b':n<-.25?'#ffe48022':'#0000'
    c.fillRect(x,y,1,1)
  }
}
cloudTexture()
let left,topY,mouse=null,tool=null
function size(){
  moonMask.width=shadeLayer.width=view.width=scene.width=Math.ceil(innerWidth/zoom)
  moonMask.height=shadeLayer.height=view.height=scene.height=Math.ceil(innerHeight/zoom)
  dirty=true
}
function render(){
  const w=scene.width,h=scene.height
  left=round(cx-w/2);topY=round(cy-h/2)
  sc.setTransform(1,0,0,1,-left,-topY)
  sc.fillStyle='#143459';sc.fillRect(left,topY,w,h)
  sc.drawImage(field,-W/2,-H/2)
  visible=objects.filter(({screen:[x,y,t]})=>!isPaint(t)&&x>=left-145&&x<=left+w+145&&y>=topY-48&&y<=topY+h+118)
  for(const {screen:[x,y,t,v]} of visible)if(groundProp(t))sc.drawImage(sprite(t,v),x-80,y-118)
  // Project silhouettes with the sun and keep overlapping shadows at one density.
  const sh=shadeLayer.getContext('2d')
  sh.setTransform(1,0,0,1,0,0);sh.clearRect(0,0,w,h)
  sh.imageSmoothingEnabled=false
  const slant=clamp((clock-12)*.135,-.82,.82)
  ctx=sc
  for(const {screen:[x,y,t,v]} of visible){
    if(groundProp(t))continue
    const r=shade[t]||10
    if(t!=='Torii')oval(x,y,r*.74,r*.25,'#16143255')
    sh.setTransform(.9,0,-slant,-.28,x-left,y-topY)
    sh.drawImage(shadow(t,v),-80,-118)
  }
  sc.globalAlpha=weather==='Rain'?.18:.39
  sc.drawImage(shadeLayer,left,topY)
  sc.globalAlpha=1
  const mask=moonMask.getContext('2d')
  mask.setTransform(1,0,0,1,-left,-topY)
  mask.clearRect(left,topY,w,h)
  moving=[]
  for(const {screen:[x,y,t,v]} of visible){
    if(groundProp(t))continue
    const img=sprite(t,v)
    sc.drawImage(img,x-80,y-118)
    if(t==='Banner'||t==='Torch'||t==='Watermill')moving.push([x,y,t,v])
    // Only the visible paper screens emit light after dark.
    mask.globalCompositeOperation='destination-out'
    mask.drawImage(img,x-80,y-118)
    if(['Shrine','House','Watermill'].includes(t)){
      mask.globalCompositeOperation='source-over'
      const d=t==='Shrine'?17:13,b=t==='Shrine'?33:23
      for(let i=10;i<b-2;i++){
        if(i%4===0||abs(i-16)<2)continue
        for(let side of [-1,1]){
          const X=x+(v>=6?-1:1)*(i*side-d),Y=round(y+(i*side+d)/2)
          mask.fillStyle='#ffc364'
          mask.fillRect(X,Y-29,1,8);mask.fillRect(X,Y-20,1,4)
        }
      }
    }
  }
  ripples=water.filter(([x,y])=>x>left&&x<left+w&&y>topY-20&&y<topY+h&&wetCell(gridAt(x,y))).map(([x,y,k])=>[x,y-cellHeight(x,y),k])
  for(const c of cells)if(c.paint==='Water'&&c.x>left-16&&c.x<left+w+16&&c.y>topY-38&&c.y<topY+h+38){
    ripples.push([c.x-3,c.y-c.h*STEP,3+sin(c.x)],[c.x+4,c.y-c.h*STEP-2,2+cos(c.y)])
  }
  activeLights=lights.filter(([x,y])=>x>left-48&&x<left+w+48&&y>topY-70&&y<topY+h+38)
  sunStep=round(clock*6);dirty=false
}
function sky(t){
  const c=screenCtx,w=scene.width,h=scene.height
  night=clamp((abs(clock-12.25)-4.75)/2.65,0,1)
  const dawn=clamp(1-abs(abs(clock-12.25)-5.8)/1.55,0,1)
  if(night<1&&zoom>=1){
    const a=mod(round(left-t*(weather==='Windy'?18:4)),air.width),b=mod(topY,air.height)
    c.globalAlpha=(1-night)*.85
    for(let y=topY-b;y<topY+h;y+=air.height)for(let x=left-a;x<left+w;x+=air.width)c.drawImage(air,x,y)
    c.globalAlpha=1
  }
  if(!night)rect(left,topY,w,h,'#3220470f')
  if(dawn)rect(left,topY,w,h,'rgba(255,117,53,'+dawn*.24+')')
  if(night){
    c.globalAlpha=night*.59
    rect(left,topY,w,h,'#0e1a43')
    c.globalAlpha=night*.23;c.globalCompositeOperation='multiply'
    rect(left,topY,w,h,'#2325bd')
    c.globalCompositeOperation='source-over';c.globalAlpha=1
  }
  if(weather==='Rain')rect(left,topY,w,h,'#1c315d58')
  if(weather==='Snow')rect(left,topY,w,h,'#e4efff21')
  c.globalCompositeOperation='lighter'
  for(let [x,y,z] of activeLights){
    const flicker=sin(t*3+x)*.07+cos(t*5-y)*.05
    for(const foot of [true,false]){
      let r=foot?30:13,Y=foot?y+z:y
      c.save();c.translate(x,Y);c.scale(1,foot?.48:1)
      const grd=c.createRadialGradient(0,0,1,0,0,r)
      grd.addColorStop(0,'#ffd48b');grd.addColorStop(.32,foot?'#ffac4999':'#ff984560');grd.addColorStop(1,'#ff681400')
      c.globalAlpha=(foot?.07:.14)+night*((foot?.32:.73)+flicker)
      rect(-r,-r,r*2,r*2,grd);c.restore()
    }
  }
  c.globalAlpha=night*.68;c.drawImage(moonMask,left,topY)
  c.globalAlpha=1;c.globalCompositeOperation='source-over'
}
let night=0
const dust=Array.from({length:1100},()=>[rand(),rand(),rand(),rand()])
function particles(t){
  const w=scene.width,h=scene.height,snow=weather==='Snow',rain=weather==='Rain',wind=weather==='Windy'
  const total=min(1100,round(w*h/(rain?210:snow?525:wind?1260:2650)))
  for(let i=0;i<total;i++){
    let [a,b,z,p]=dust[i],speed=.5+z
    const x=left-10+floor(mod(a*(w+20)-left+t*speed*(rain?-62:wind?61:9)+sin(t*1.5+p*29)*(rain?0:9),w+20))
    const y=topY-10+floor(mod(b*(h+20)-topY+t*speed*(rain?204:snow?18:10)+cos(t+p*13)*4,h+20))
    if(rain)line(x,y,x-1,y+5,'#ccefff72')
    else if(snow)rect(x,y,z+.8,z+.8,'#f5faffd9')
    else if(night>.55&&i%2){
      ctx.globalAlpha=(sin(t*2+i)+1)*.48
      oval(x,y,2,2,'#ffcf4944');px(x,y,'#fffda9')
      ctx.globalAlpha=1
    }else{
      let p=season==='Spring'?blossom:leaves()
      rect(x,y,sin(i+t*4)>.1?2:1,1,p[5+i%3])
      if(z>.75)px(x+1,y-1,p[4])
    }
  }
}
function draw(t){
  if(dirty||round(clock*6)!==sunStep)render()
  ctx=screenCtx
  ctx.setTransform(1,0,0,1,-left,-topY)
  ctx.drawImage(scene,left,topY)
  for(let [x,y,k] of ripples){
    const light=sin(t*2+k*4)
    const dx=round(sin(k+t)*3)
    if(light>.36){
      rect(x+dx,y,1+k*light,1,light>.87?'#e5ffd998':'#aae8da58')
      if(light>.75)rect(x+dx-2,y+2,3,1,'#bcebdd55')
    }
    if(weather==='Rain'&&zoom>1&&k<2){
      const a=mod(t*1.55+k,1)
      ctx.globalAlpha=1-a
      for(const i of [-1,1])rect(x+i*a*5,y,2,1,'#c6e8ef')
      ctx.globalAlpha=1
    }
  }
  // Small animated details share the same low-resolution grid as the scenery.
  for(let [x,y,type,v] of moving){
    if(type==='Watermill'){
      ctx.save();ctx.translate(x,y);ctx.scale(v>=6?-1:1,1);wheel(t*.5)
      if(wetCell(gridAt(x+(v>=6?-29:29),y-5)||{}))for(let j=0;j<12;j++){
        const phase=mod(t*1.7+j*.38,1)
        rect(29+sin(j*12)*phase*13,3-sin(phase*PI)*4,2,1,'#fffae9ad')
      }
      ctx.restore();continue
    }
    if(type==='Torch'){
      line(x,y-26,x+sin(t*7),y-31+2*cos(t*9),'#ffd865',2);continue
    }
    const cloth=sprite(type,v)
    for(let j=0;j<42;j+=2){
      const fold=sin(x+j/9-t*(weather==='Windy'?6:2.8))
      const sourceX=v>=6?65:82
      const shift=round(fold*(weather==='Windy'?2:1))
      ctx.drawImage(cloth,sourceX+1+shift,64+j,10,2,x+sourceX-79,y-54+j,10,2)
      const u=x+(v>=6?-1:1)*(4+round(3*fold))
      rect(u,y+j-54,3,2,'#ffefac27')
      rect(u+4,y+j-54,3,2,'#59153826')
    }
  }
  sky(t);particles(t)
  if(mouse&&tool)drawCursor(...mouse)
}
let last=0,weatherStep=0
function animate(ms){
  if(ms-last>=32||dirty){
    if(running){
      clock=(clock+min(ms-last,100)*.000018)%24
      updateTime()
    }
    const phase=floor(ms/90000)
    if(autoWeather&&phase!==weatherStep){
      weatherStep=phase
      weather=['Clear','Windy','Clear',season==='Winter'?'Snow':'Rain'][phase%4]
      syncWeatherSound()
      if(opened==='sun')timePanel()
      dirty=true
    }
    draw(ms/1000)
    last=ms
  }
  requestAnimationFrame(animate)
}
size();landscape();rebuild();render()
