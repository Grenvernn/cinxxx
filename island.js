const W=2400,H=1472,ground=canvas(W,H),g=ground.getContext('2d')
const base=[],lights=[],water=[],meadow=[]
let changes=[],redo=[],objects=[],terrain
const rand=rng(1218), range=(a,b)=>a+rand()*(b-a)
const table=Float32Array.from({length:65536},()=>rand()-.5)
function noise(x,y){
  let i=floor(x),j=floor(y),u=x-i,v=y-j
  u*=u*(3-2*u);v*=v*(3-2*v)
  const a=(i+j*491)&65535,b=(a+491)&65535
  return (table[a]*(1-u)+table[a+1&65535]*u)*(1-v)+(table[b]*(1-u)+table[b+1&65535]*u)*v
}
function bank(x){return 218-x*.5+sin(x/155)*59-sin(120/155)*59+sin((x-80)/70)*13}
const colors={
 Spring:'204340 2d5642 436b40 577b3c 688c3c 87a440 9cb751 b8ca65',
 Summer:'1c4942 295e40 317546 419045 50a743 77b947 90cb56 bddd64',
 Autumn:'453843 6a4941 895037 a76132 bf8437 ce9d43 e7b74b f7d073',
 Winter:'5b6480 737c99 8c98b0 a4b0c6 bac8da d3dfed e3edf5 fffbf6'
}
function rgba(hex){return (255<<24)+parseInt(hex.slice(4)+hex.slice(2,4)+hex.slice(0,2),16)}
const sea='143459 194467 205475 28728a 339092 53aca3 90c6ae f6d093 e7ac72'
function landscape(){
  // Bake the heightfield once. Seasons only remap its indexed colors.
  if(!terrain){
    terrain=new Uint8Array(W*H)
    for(let y=-H/2,i=0;y<H/2;y++){
      for(let x=-W/2;x<W/2;x++,i++){
        const n=noise(x/61,y/39),m=noise(x/18,y/11),f=noise(x/6,y/4)
        let coast=1-(x/1080)**2-(y/634)**2+.4*noise(x/230,y/160)+.09*n+.04*m
        let river=abs(y-bank(x)+n*14+m*4)-32-10*sin(x/88)
        if(coast<.08||river<0){
          let c=coast<.08?min(8,max(0,floor(7+coast*23+n*2))):min(6,max(2,floor(6+river*.12+n*3+f*.6)))
          terrain[i]=c
          if(c<7&&rand()<.003)water.push([x,y,range(0,6)])
        }else{
          let k=3.6+6*n+1.8*m+f*1.2+noise(x/160,y/108)*3.5+(rand()<.08?range(-1,2):0)
          terrain[i]=9+min(7,max(0,floor(k)))
          if(rand()<.004)meadow.push([x,y])
        }
      }
    }
  }
  if(!base.length){initCells();plant()}
  let p=(sea+' '+colors[season]).split(' ').map(rgba),im=g.createImageData(W,H)
  let data=new Uint32Array(im.data.buffer)
  for(let i=0;i<data.length;i++)data[i]=p[terrain[i]]
  g.setTransform(1,0,0,1,0,0)
  g.putImageData(im,0,0)
  g.setTransform(1,0,0,1,W/2,H/2)
  ctx=g;random=rng(593)
  for(let [x,y] of meadow){
    for(let j=0;j<6;j++)rect(x+ri(-5,5),y+ri(-2,2),ri(1,2),ri(1,3),pick(['#122c383b','#f6ec7f80','#f6ffa12b','#16313550']))
  }
  // Small banks, flecks of foam and submerged stones along the river.
  for(let x=-704;x<1010;x++){
    for(let side of [-1,1]){
      let y=round(bank(x)),l=0
      while(l<60&&terrain[indexOfPoint(x,y+side*l)]<7)l++
      if(l<13||l>=60)continue
      if(random()<.43)rect(x,y+side*(l-1),ri(1,4),1,pick(['#c2ddd4','#7bbfb4','#f2e1bb']))
      if(random()<.07)oval(x,y+side*(l-3),ri(2,5),ri(1,3),pick(['#394350','#5e5e59','#405343']))
    }
  }
  // Paving stones are staggered along the two diagonal axes.
  function paving(x,y,start,end,width,dir=1,style=0){
    for(let v=-width;v<width;v+=6){
      for(let u=start;u<end;u++){
        const seam=(u+(v%12?8:0))%16===0
        let p=style===1?['#8a614d','#d9a169','#d89961']:style===2?['#4d4255','#776a72','#ac9389']:['#74606e','#c3aaa0','#cfb6a7']
        for(let j=0;j<6;j++){
          let X=x+u*dir-(v+j)*dir,Y=y+(u+v+j)/2
          let c=seam||j===0?p[0]:j===1?p[2]:p[1]
          rect(X,Y,2,1,c)
          if(random()<.085)px(X,Y,pick(['#44384f30','#ffefbd44']))
        }
      }
    }
  }
  paving(-84,-2,-295,-16,6,1,1)
  paving(-310,round(bank(-310)),-112,130,6,1,1)
  paving(605,round(bank(605)),-100,118,6,1,1)
  paving(-84,-2,-8,490,12,1)
  paving(-84,-2,-76,10,58,-1)
  paving(-84,-2,-68,10,15,-1,2)
  paving(400,240,-174,249,6,-1,1)
  paving(513,299,-52,260,6,-1,1)
  // Dappled shade across the central clearing.
  for(let y=-170;y<160;y++)for(let x=-235;x<235;x++){
    let n=noise(x/76,y/44)+noise(x/29,y/21)*.48+noise(x/7,y/4)*.16
    if(n<-.11)px(x,y,n<-.26?'#1a1b4370':'#1e204037')
    else if(n>.26)px(x,y,'#ffda7522')
  }
  for(let [x,y] of base.filter(o=>o[2]==='Cherry')){
    for(let i=0;i<107;i++){
      let a=random()*PI*2,b=ri(4,58)
      rect(x+b*cos(a),y+b*.48*sin(a),ri(1,2),1,pick(sakura().slice(3,7)))
    }
  }
  flatPixels=new Uint32Array(g.getImageData(0,0,W,H).data.buffer)
  terrainDirty=true
}
const add=(x,y,t)=>base.push([round(x),round(y),t,floor(rand()*6)])
function plant(){
  for(let j=0;j<4500;j++){
    let x=round(range(-1120,1120)),y=round(range(-650,650))
    if(terrain[x+W/2+(y+H/2)*W]<10)continue
    if(abs(x)<226&&y>-106&&y<195)continue
    if(x>-250&&x<545&&abs(y-x/2-40)<48)continue
    if(x<0&&x>-380&&abs(y-x/2-40)<34)continue
    if(x>190&&x<755&&y>100&&y<440)continue
    if(rand()<.6){add(x,y,['Bush','Flowers','Rock'][j%3]);continue}
    if(base.some(([a,b,t])=>abs(x-a)<26&&abs(y-b)<15&&t!=='Flowers'))continue
    let m=noise(x/120,y/110)
    add(x,y,m<-.21?'Bamboo':m>.24?'Cherry':m<-.13?'Pine':rand()<.25?'Maple':'Cedar')
  }
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)add(654+i*55-j*55,186+i*28+j*28,'Rice')
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    add(292+i*109+j*52,218+i*56-j*46,i===2&&j===1?'Shrine':'House')
    add(255+i*109+j*52,226+i*56-j*46,'Lantern')
  }
  for(let i=0;i<8;i++)add(249+i*42,448-21*i,'Cherry')
  for(let i=0;i<76;i++){
    let x=range(-248,248),y=range(-155,-68)
    if(abs(x)<69&&y>-100)continue
    add(x,y,i%6===0?'Bamboo':'Cedar')
  }
  for(let [t,coords] of Object.entries({
    Pine:[[-197,-20],[148,-29],[95,18],[-162,111],[-146,-78]],
    Cedar:[[64,-59],[79,-32],[106,-48],[151,-68],[175,-46],[167,-19],[195,8],[221,3],[160,11],[144,32],[-191,9],[-223,66],[-168,87],[-142,145],[-109,156],[-95,172],[0,215],[32,221],[57,194],[219,-48]],
    Bamboo:[[-176,-46],[-185,-43],[132,-36],[210,27],[-157,52]],
    Cherry:[[-98,-62],[-151,-30],[153,-100],[217,63],[-197,74],[-104,117],[-48,93],[44,223],[247,216]],
    Bush:[[-103,-51],[-127,-42],[-155,-10],[-163,21],[-128,65],[-126,71],[55,-22],[67,-16],[98,-3],[84,8],[164,39],[172,46],[119,52],[78,39],[-53,119],[11,111],[-9,110],[-138,38],[-136,43],[-49,75],[73,21],[163,40],[67,126],[74,127],[122,68],[149,73],[187,54]],
    Rock:[[-151,-16],[-166,8],[122,121],[149,78],[191,67],[-119,84],[72,-7],[144,49],[93,39],[-40,96],[55,121]],
    Flowers:[[-133,-27],[-163,10],[-147,51],[-124,78],[-71,92],[73,-13],[83,-4],[99,45],[167,51],[154,53],[10,119],[32,108],[-33,100],[44,129],[72,131],[81,124],[128,73],[160,62],[170,66],[15,96],[-58,56],[-137,26],[-22,92],[-64,80],[-148,40],[-130,34],[-109,25],[-39,51],[-8,73],[-6,76],[65,-11],[156,43],[126,32],[-186,35]],
    Shrine:[[0,-46]],Fox:[[-70,-42],[-16,-17]],Banner:[[-140,-6],[-88,41]],
    Torii:[[-34,23],[5,43],[44,62]],Bridge:[[187,134],[-310,bank(-310)],[605,bank(605)]],
    Lantern:[[112,120],[151,90]]
  }))for(let [x,y] of coords)add(x,y,t)
  for(let u of [7,34])add(-123+u,-2+(-u-39)/2,'Stone lamp')
  add(18,-9,'Stone lamp');add(-62,17,'Stone lamp')
  add(-372,-143,'House');add(172,360,'House');add(254,433,'Lantern')
  // Keep the original object numbering intact for saved islands.
  for(let o of base){
    if(o[2]==='House'&&o[0]>300&&o[3]%3===0)o[2]='Storehouse'
    if(o[2]==='Bridge'||o[2]==='Shrine'||o[2]==='Torii'||o[2]==='Banner')o[3]=0
  }
  for(const [x,y] of [[117,-22],[136,-18],[156,-2],[191,17],[119,13],[168,35],[137,33],[260,9],[203,-22],[240,31],[115,66],[193,85],[185,65],[-64,149],[-12,215],[-42,186]]){
    add(x,y,'Cedar')
  }
  base.push([87,83,'Stone stairs',0],[107,93,'Stone stairs',0],[285,139,'Watermill',6],
    [331,275,'Well',0],[372,347,'Lantern string',0],[234,308,'Tea bench',0],
    [294,357,'Garden light',0],[-118,33,'Garden light',0],[-66,52,'Tea bench',0],
    [-101,158,'Cedar',1],[-174,17,'Cherry',0],[132,177,'Cherry',5],[183,52,'Rock',4])
  for(let i=0;i<5;i++)base.push([575+i*32,265+i*16,'Fence',0])
  for(let i=0;i<95;i++){
    const x=round(range(-420,530)),y=round(bank(x)+pickSide(i)*range(44,63))
    if(abs(x-185)<80||abs(x+310)<60||abs(x-605)<70||terrain[indexOfPoint(x,y)]<9)continue
    if(x>-100&&x<150&&y<185&&i%5>2)continue
    add(x,y,['Bush','Rock','Flowers','Cherry','Cedar'][i%5])
  }
  function pickSide(i){return i%2===0?1:-1}
  for(const obj of base){
    const [x,y,t]=obj
    if(x>270&&x<330&&y>104&&y<152&&['Cherry','Cedar'].includes(t)){
      obj[1]=round(bank(x)-55-(x%11))
    }
    if(t==='Bridge'||t==='Watermill'||t==='Rock'||!gridAt(x,obj[1])?.wet)continue
    // Near a river bend, keep roots on the nearest dry bank.
    const side=Math.sign(obj[1]-bank(x))||1
    for(let j=1;j<=12;j++){
      const Y=obj[1]+side*j*6
      if(gridAt(x,Y)&&!gridAt(x,Y).wet){obj[1]=Y;break}
    }
  }
}
const shade={Watermill:28,Storehouse:30,Bush:13,Rock:11,Fox:10,Cedar:16,Cherry:36,Maple:34,Pine:24,Bamboo:15,Shrine:48,House:33,Torii:22,Banner:6,'Stone lamp':8,Lantern:6}
function rebuild(newSeason=false){
  if(newSeason){sprites.clear();silhouettes.clear();landscape()}
  objects=base.map((a,id)=>({a,id}))
  const removed=new Set()
  changes.forEach((entry,i)=>{
    if(Array.isArray(entry))objects.push({a:entry,id:i+base.length})
    else removed.add(entry)
  })
  objects=objects.filter(o=>!removed.has(o.id))
  if(terrainDirty)updateCells()
  for(const o of objects){
    const [x,y,t,v]=o.a
    const z=cellHeight(x,y)
    o.screen=[x,y-z,t,v]
    if(t==='Stone stairs')o.screen[1]+=STEP/2
  }
  const layer=({a:[x,y,t]})=>isPaint(t)?y-H*2:t==='Bridge'||t==='Rice'||t==='Stone stairs'?y-H:y
  objects.sort((a,b)=>layer(a)-layer(b))
  lights.length=0
  for(let {screen:[x,y,t,n]} of objects){
    const dir=n>=6?-1:1
    if(t==='Stone lamp'||t==='Lantern')lights.push([x+(t==='Lantern'?dir*7:0),y-26,26])
    if(t==='Torch')lights.push([x,y-26,26])
    if(t==='Garden light')lights.push([x,y-10,10])
    if(t==='Lantern string')for(let j=-28;j<=28;j+=14)lights.push([x+j*dir,y+j/2-33-8*(j/35)**2,33])
    if(t==='Shrine'||t==='House'||t==='Watermill')for(let i of [-1,1]){
      const u=i*(t==='Shrine'?31:21),v=t==='Shrine'?17:13
      lights.push([x+dir*(u-v-4),y+(u+v+4)/2-32,32])
    }
  }
  dirty=true
}
