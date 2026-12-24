const $=id=>document.getElementById(id), view=$('view'), screenCtx=view.getContext('2d')
const scene=canvas(1,1),sc=scene.getContext('2d')
function initialZoom(){return innerWidth<490?1.5:innerWidth<850?2:innerHeight<740?2.5:3}
let cx=0,cy=-11,zoom=initialZoom(),dirty=true,clock=16.5,weather='Clear',running=false
let left,topY,mouse=null,tool=null
function size(){
  view.width=scene.width=Math.ceil(innerWidth/zoom)
  view.height=scene.height=Math.ceil(innerHeight/zoom)
  dirty=true
}
function render(){
  const w=scene.width,h=scene.height
  left=round(cx-w/2);topY=round(cy-h/2)
  sc.setTransform(1,0,0,1,-left,-topY)
  sc.fillStyle='#143459';sc.fillRect(left,topY,w,h)
  sc.drawImage(ground,-W/2,-H/2)
  ctx=sc
  const visible=objects.filter(({a:[x,y]})=>x>=left-90&&x<=left+w+90&&y>=topY-40&&y<=topY+h+118)
  for(let {a:[x,y,t,v]} of visible)if(tiles[t]||t==='Bridge'||t==='Rice')sc.drawImage(sprite(t,v),x-80,y-118)
  ctx=sc
  for(let {a:[x,y,t]} of visible){
    let s=shade[t]
    if(!s)continue
    if(t==='Torii'){
      for(let i of [-19,19])line(x+i-3,y-i/2,x+i+24,y-i/2+5,'#23193770',1,6)
      line(x+1,y+24,x+56,y-4,'#23193770',1,5)
    }else{
      oval(x+round(s*.62),y+2,s+2,round(s*.43),'#16204351')
      oval(x+2,y,s*.73,round(s*.29),'#24163254')
    }
  }
  for(let {a:[x,y,t,v]} of visible)if(!tiles[t]&&t!=='Bridge'&&t!=='Rice')sc.drawImage(sprite(t,v),x-80,y-118)
  flags=visible.filter(({a})=>a[2]==='Banner')
  cacheRipples()
  dirty=false
}
let ripples=[],flags=[],activeLights=[],dawn=0,night=0
const clamp=(x,a,b)=>min(b,max(a,x))
function cacheRipples(){
  const w=scene.width,h=scene.height
  ripples=water.filter(([x,y])=>x>left&&x<left+w&&y>topY&&y<topY+h)
  activeLights=lights.filter(([x,y])=>x>left-38&&x<left+w+38&&y>topY-38&&y<topY+h+38)
}
function sky(t){
  const c=screenCtx,w=scene.width,h=scene.height
  night=clamp((abs(clock-12.25)-4.75)/2.65,0,1)
  dawn=clamp(1-abs(abs(clock-12.25)-5.8)/1.55,0,1)
  if(dawn)rect(left,topY,w,h,'rgba(254,98,29,'+dawn*.24+')')
  if(night){
    c.globalAlpha=night*.61
    rect(left,topY,w,h,'#111039')
    c.globalAlpha=night*.16; c.globalCompositeOperation='multiply'
    rect(left,topY,w,h,'#3635af')
    c.globalCompositeOperation='source-over';c.globalAlpha=1
  }
  if(weather==='Rain')rect(left,topY,w,h,'#1c315d58')
  if(weather==='Snow')rect(left,topY,w,h,'#e4efff21')
  c.globalCompositeOperation='lighter'
  for(let [x,y] of activeLights){
    const r=17+night*13+sin(t*3+x)*1.4+cos(t*5-y)*1.2
    const grd=c.createRadialGradient(x,y,1,x,y,r)
    grd.addColorStop(0,'#ffac49');grd.addColorStop(.23,'#fe762391');grd.addColorStop(1,'#ff651100')
    c.globalAlpha=.14+night*.64;rect(x-r,y-r,r*2,r*2,grd)
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over'
}
const dust=Array.from({length:1100},()=>[rand(),rand(),rand(),rand()])
const mod=(x,n)=>(x%n+n)%n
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
  if(dirty)render()
  ctx=screenCtx
  ctx.setTransform(1,0,0,1,-left,-topY)
  ctx.drawImage(scene,left,topY)
  for(let [x,y,k] of ripples){
    let light=sin(t*2+k*4)
    if(light>.42)rect(x+sin(k+t)*3,y,1+k*light,1,light>.87?'#e5ffd998':'#aae8da58')
  }
  // Let the cloth catch the light in moving folds.
  for(let {a:[x,y]} of flags){
    for(let j=0;j<42;j+=2){
      const fold=sin(x+j/9-t*(weather==='Windy'?6:2.8))
      const u=x+4+round(3*fold)
      rect(u,y+j-54,3,2,'#ffefac27')
      rect(u+4,y+j-54,3,2,'#59153826')
    }
  }
  sky(t);particles(t)
  if(mouse&&tool&&pointers.size===0){
    const [x,y]=mouse
    ctx.globalAlpha=.65
    if(tool==='Eraser'){
      const obj=hit(x,y)
      if(obj){
        const [X,Y,type,v]=obj.a
        diamond(X,Y,18,9,'#ed4c32')
        ctx.globalAlpha=.45;ctx.drawImage(sprite(type,v),X-80,Y-118)
      }
    }else{
      diamond(x,y,16,8,'#fcf3c9')
      ctx.drawImage(sprite(tool,0),x-80,y-118)
    }
    ctx.globalAlpha=1
  }
}
let last=0
function animate(ms){
  if(ms-last>=40||dirty){
    if(running){
      clock=(clock+min(ms-last,100)*.00012)%24
      updateTime()
    }
    draw(ms/1000)
    last=ms
  }
  requestAnimationFrame(animate)
}
size();landscape();rebuild();render()

