// Pixel primitives. Objects share a ground anchor and an isometric 2:1 projection.
const {abs, floor, round, sin, cos, max, min, sqrt, PI} = Math
function rng(seed) {
  return () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296)
}
function canvas(w,h) {
  const el = document.createElement('canvas')
  el.width=w; el.height=h
  return el
}
const sprites = new Map()
let ctx, random, season='Spring'
const ri=(a,b)=>floor(a+random()*(b-a+1)), pick=a=>a[ri(0,a.length-1)]
const palette=s=>s.split(' ').map(c=>'#'+c)
function rect(x,y,w,h,c){
  ctx.fillStyle=c;ctx.fillRect(round(x),round(y),round(w),round(h))
}
const px=(x,y,c)=>rect(x,y,1,1,c)
function line(x,y,u,v,c,w=1,h=1){
  const n=max(1,Math.ceil(max(abs(u-x),abs(v-y))))
  for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,w,h,c)
}
function oval(x,y,w,h,c){
  for(let j=-floor(h);j<=h;j++){
    let dx=round(w*sqrt(1-(j/(h+.3))**2))
    rect(x-dx,y+j,2*dx+1,1,c)
  }
}
function diamond(x,y,w,h,c){
  for(let j=-h;j<=h;j++)rect(x-w+w*abs(j)/h,y+j,2*w-2*w*abs(j)/h+1,1,c)
}
const bark=palette('291e35 46273a 673742 99574a c58159')
const stone=palette('302539 534054 766175 9e8690 c2aa9f e1cbb0 ffe2b1')
const red=palette('301932 621f36 9b2234 c1342b ee502f ff9555')
const leaf=palette('142e39 1c4340 285743 397044 56893e 85ab42 b4c949 e6e57a')
const blossom=palette('522843 772f55 a34067 ca5679 e9798f ff9aa3 ffb3af ffdbbf fff2d6')
const fall=palette('592133 892637 b0392b d54d21 ec7529 ff9e31 ffd153 ffe778')
const frost=palette('263044 404868 636389 828aab a3b3cc c2d5e5 e4f4ff ffffff')
const leaves=()=>season==='Winter'?frost:season==='Autumn'?fall:leaf
const sakura=()=>season==='Spring'?blossom:leaves()
function branch(x,y,u,v,w) {
  for(let i=0;i<w;i++)line(x+i,y,u+i,v,bark[i===0?1:i===1?3:i<w*.55?2:0],1,2)
}
// Clusters of leaflets, individually lit from the upper left.
function crown(x,y,w,h,p,light=0,tuft=1){
  let blobs=[]
  for(let i=0;i<w*h/7+12;i++){
    const a=random()*PI*2,r=sqrt(random()),u=cos(a)*r,v=sin(a)*r
    blobs.push([u,v,ri(2,5)*tuft])
  }
  blobs.sort(([a,b],[c,d])=>c+d-a-b)
  for(let [u,v,r] of blobs){
    let X=x+w*u,Y=y+h*v,k=round(3.2+light-u*1.45-v*2.55+random()*1.45)
    const col=n=>p[max(0,min(p.length-1,k+n))]
    oval(X,Y,r,round(.65*r),col(-1))
    for(let j=0;j<10;j++){
      let dx=ri(-r,r),dy=ri(-r*.6,r*.55)
      rect(X+dx,Y+dy,ri(1,3),ri(1,2),col(dy<0&&dx<1?ri(0,1):ri(-1,0)))
    }
  }
}
function cherry(maple=false){
  const lean=ri(-6,6),p=maple?leaves():sakura()
  for(let j=0;j<6;j++)branch(ri(-8,6),ri(-2,0),-2,-10,3)
  branch(-4,-1,lean-2,-20,7)
  branch(lean-2,-20,-5,-32,6)
  for(let i=-2;i<=2;i++){
    const X=i*13+ri(-3,3)
    branch(lean-1,-16,X*.65,-29,4)
    branch(X*.65,-29,X,-42+ri(-5,2),3)
  }
  for(let [x,y,w,h,l] of [[11,-39,22,9,-1],[-11,-36,21,8,-1],[28,-40,12,7,-.7],[-28,-40,12,7,0],[16,-49,17,9,0],[-13,-47,17,10,0],[3,-56,19,10,.6],[-22,-52,12,8,1],[-5,-61,12,6,1.3],[-6,-42,11,6,.2],[17,-44,8,5,-.4]]){
    crown(x+ri(-3,3),y+ri(-3,3),w,h,p,l)
  }
}
function cedar(){
  const h=ri(65,93),w=ri(13,19)
  const p=season==='Winter'?frost:palette('182139 192e3f 1a3d43 245141 36623c 537538 77933e bacc4c')
  branch(-3,0,-2,-h+6,6)
  for(let y=9;y<h;y+=ri(3,6)){
    let r=w*(1-y/h)**.7+1
    for(let i=0;i<r*4;i++){
      let u=random()*2-1,v=ri(-3,2),dx=r*u,dy=abs(u)*r*.45+v
      let c=round(2.3-u*1.85+y/h*2.2+random()-dy*.34)
      rect(dx-1,dy-y-5,ri(2,4),ri(1,3),p[max(0,min(7,c))])
    }
  }
}
function pine(){
  let x=0,y=0
  for(let j=0;j<6;j++){
    let X=ri(-8,6)
    branch(x,y,X,y-11,6-floor(j/2))
    for(let side of [-1,1]){
      let end=X+side*ri(14,29)*(1-j/8)
      if(j>0){
        branch(X,y-11,end,y-18,3)
        crown(end,y-19,ri(8,14),ri(2,4),season==='Autumn'?leaf:leaves(),j*.31-1,.7)
      }
    }
    x=X;y-=11
  }
  crown(x,y-5,13,4,leaves(),.6,.8)
}
function bamboo(){
  for(let i=0;i<9;i++){
    let x=ri(-13,12),y=ri(-3,3),h=ri(35,70),dx=ri(-4,6)
    for(let j=0;j<h;j++)rect(x+dx*j/h,y-j,2,1,leaf[j%8===0?2:5])
    for(let j=0;j<50;j++){
      let u=ri(-9,9),v=ri(-h,-h+24)
      line(x+dx+u,v+y,x+dx+u*.6,v+y-4,pick(leaf.slice(2)))
    }
  }
}
function bush(){crown(1,-5,10,5,leaves(),0,.8)}
function flowers(){
  for(let i=0;i<21;i++){
    let x=ri(-10,10), y=ri(-3,3), h=ri(3,7)
    line(x,y,x+1,y-h,leaf[ri(1,5)],2)
    if(i%3===0){
      let c=pick(['#fff4cb','#ffede0','#ffa156','#ff7788'])
      rect(x,y-h,3,1,c);rect(x+1,y-h-1,1,3,c);px(x+1,y-h,'#ffb32f')
    }
  }
}
function rock(){
  for(let [x,y,r] of [[1,-2,11],[-9,0,6],[8,2,5]]){
    oval(x,y-4,r,6,stone[1]);oval(x-1,y-6,r-2,6,stone[2])
    oval(x-3,y-8,r*.6,4,stone[3]);oval(x-4,y-9,r*.55,2,stone[5])
    for(let j=0;j<28;j++)rect(x+ri(-r,1),y+ri(-4,0),2,1,leaf[ri(2,5)])
  }
}
function lamp(){
  for(let [y,w,h,l] of [[-2,8,3,2],[-5,6,2,3],[-7,4,12,2],[-19,6,3,2],[-21,8,2,4],[-23,5,7,3],[-30,9,1,2]]){
    rect(-w,y-h,w,h+1,stone[l]);rect(0,y-h,w+1,h+1,stone[l-1])
    diamond(0,y-h,w,round(w/2),stone[l+1])
  }
  rect(-4,-29,4,6,'#eab476');rect(1,-29,3,6,'#bd7651');rect(-3,-28,2,4,'#ffe8a3')
  for(let i=-11;i<=11;i++){
    let y=-30-abs(i)*.42
    line(i,y,i,-40+abs(i)*.55,i<0?stone[3]:stone[1])
    px(i,y,stone[0]);px(i,-40+abs(i)*.55,stone[5])
  }
  rect(-1,-44,3,6,stone[2]);rect(-1,-43,1,4,stone[5])
}
function banner(style=0){
  const cloth=[red,leaf,stone][style%3]
  diamond(0,0,6,3,stone[1]);diamond(0,-2,5,2,stone[4])
  rect(-1,-59,3,57,bark[1]);rect(-1,-59,1,57,bark[4])
  rect(0,-57,17,2,bark[0])
  for(let i=0;i<13;i++){
    let y=-55+round(sin(i/3))
    rect(i+2,y,1,44,cloth[round(3+sin(i/2))]);px(i+2,y+41,red[5])
  }
  for(let i=0;i<5;i++)oval(8+sin(i*1.257)*3,-44-cos(i*1.257)*3,1.6,1.6,'#ffdfa1')
  px(8,-44,red[2])
  for(let [x,y,w,h] of [[5,-35,7,1],[8,-36,1,9],[5,-32,7,1],[6,-30,5,2],[5,-24,7,1],[6,-26,1,6],[10,-26,1,6],[5,-21,7,1]])rect(x,y,w,h,'#ffdfa1')
}
function torii(style=0){
  const r=style===1?bark:style===2?stone:red
  const roof=palette('241c34 36263e 44344b 51445c 79667a')
  for(let x of [-19,19]){
    let y=-x*.5
    diamond(x,y,7,4,stone[0]);diamond(x,y-2,7,3,stone[4])
    for(let i=-4;i<=4;i++){
      rect(x+i,y-52,1,50,r[[1,4,4,3,3,2,2,1,0][i+4]])
      rect(x+i,y-9,1,7,roof[i<0?2:0])
      px(x+i,y-10,r[5])
    }
  }
  for(let x=-27;x<=27;x++){
    let y=-x/2-41
    rect(x,y,1,5,r[2]);rect(x,y,1,1,r[4]);px(x,y+5,r[0])
  }
  for(let x=-34;x<=34;x++){
    let curve=(x/34)**4*5, y=-x/2-57-curve
    rect(x,y,1,8,r[1]);rect(x,y+4,1,3,r[3])
    rect(x,y-1,1,6,roof[0]);rect(x,y-2,1,3,roof[2]);px(x,y-2,roof[4])
    if(abs(x)<15){
      let v=-x/2-36+3*(1-(x/15)**2)
      rect(x,v,1,2,'#c4783a');px(x,v,'#ffdf8b')
      if(x%6===0){
        line(x,v+2,x-1,v+4,'#fff3cb',2);rect(x,v+5,2,3,'#ffebc0')
      }
    }
  }
  rect(-4,-51,9,14,r[0]);rect(-3,-50,7,12,'#d89549');rect(-2,-49,5,10,roof[0])
  diamond(0,-45,1,2,'#ffcd66');px(0,-48,'#ffcd66');px(0,-42,'#ffcd66')
}

function shrine(house=false,design=0){
  const w=house?23:33,d=house?13:17
  const r=house?bark:red
  const roofs=['201f36 302e48 41405d 535577 696b8a 898ba2 aaa6ab','372033 522834 813e34 a5573c c5754d d9a165 fbe89c','201f31 223545 254960 466573 668287 8da9a4 afc2ab']
  const tile=palette(roofs[design%3])
  function slab(W,D,z,h,p){
    for(let i=-W-D;i<=W+D;i++){
      const near=min(W-i/2,D+i/2),far=max(-W-i/2,-D+i/2)
      rect(i,-z+far,1,near-far+1,p[4])
      rect(i,-z+near,1,h,i<W-D?p[2]:p[1])
      px(i,-z+near,p[3]);px(i,-z+near+h,p[0])
    }
  }
  slab(w+5,d+5,4,4,stone)
  slab(w+3,d+3,8,4,bark)
  for(let j=0;j<4;j++){
    let a=j*3
    line(-d-17-a,2+j*.7,-d+17-a,19+j*.7,stone[1],2,4)
    line(-d-17-a,1+j*.7,-d+17-a,18+j*.7,stone[4],3,2)
  }
  function facade(u,v,t,side){
    let x=u-v,y=(u+v)*.5-8,pillar=abs(t)%16<2
    rect(x,y-33,1,33,side?'#ac7162':'#ffd59e')
    rect(x,y-33,1,10,r[1]);rect(x,y-5,1,6,bark[2])
    for(let z of [4,7,22,24])rect(x,y-z,1,1,bark[1])
    if(!side && abs(u)<9){
      rect(x,y-26,1,26,bark[u%3===0?1:2])
      if(abs(u)===1)rect(x,y-25,1,26,bark[4])
      for(let z of [3,12,18])rect(x,y-z,1,2,bark[1])
    }else if(abs(t)%4===0)rect(x,y-24,1,17,bark[2])
    if(pillar){
      rect(x,y-35,1,36,r[t%16<0?4:2]);rect(x,y-2,1,3,r[0])
    }
  }
  for(let i=-d;i<=d;i++)facade(w,i,i,true)
  for(let i=-w;i<=w;i++)facade(i,d,i,false)
  for(let i=-w;i<=w;i+=8){
    let x=i-d-3,y=(i+d+3)/2
    rect(x,y-42,3,11,r[2]);rect(x,y-40,2,4,r[4])
  }
  if(!house){
    for(let u=-16;u<=16;u++){
      let x=u-d-1,y=(u+d)/2-32
      rect(x,y-6,1,10+(u%8===0?-2:0),tile[abs(u%8)<2?1:2])
      px(x,y+3,stone[5])
    }
    for(let u of [-9,9]){
      let x=u-d-1,y=(u+d)/2-32
      diamond(x,y,2,2,'#ffe59e');px(x,y,tile[2])
    }
    for(let i=-w;i<=w;i++){
      const x=i-d-4,y=(i+d+4)/2-9
      if(abs(i)>15){
        for(let z of [4,10])rect(x,y-z,1,2,red[4])
        if(i%8===0){rect(x-1,y-13,3,14,red[2]);rect(x-1,y-14,3,2,tile[0])}
      }
    }
  }
  const e=w+9,D=d+9
  // The far slope, decorative gable and carved eave.
  function roofZ(u,v){return 70-abs(v)*1.4+.018*v*v+4*(u/e)**6}
  for(let v=-D;v<=D;v++){
    let x=w-v,y=(w+v)/2
    if(abs(v)<=d)rect(x,y-roofZ(w,v),1,roofZ(w,v)-39,r[1])
    if(abs(v)<d-3)rect(x,y-roofZ(w,v)+4,1,roofZ(w,v)-47,abs(v)%8<2?r[2]:'#efb583')
    rect(e-v,(e+v)/2-roofZ(e,v),1,8,r[1])
    rect(e-v,(e+v)/2-roofZ(e,v)+2,1,3,r[4])
    if(abs(v)<d)rect(x,y-44,1,2,r[3])
    if(v<=0)line(-e-v,(-e+v)*.5-roofZ(-e,v),e-v,(e+v)*.5-roofZ(e,v),tile[1],1,2)
  }
  for(let u=-e;u<=e;u++){
    const x=u-D,y=(u+D)*.5-roofZ(u,D)
    rect(x,y,1,8,r[1]);rect(x,y+3,1,2,r[4])
    if(u%4===0)rect(x,y+5,2,4,bark[4])
  }
  for(let v=0;v<=D;v++){
    for(let u=-e;u<=e;u++){
      let y=(u+v)/2-roofZ(u,v),ridge=(u+e)%5
      let k=[1,3,4,3,2][ridge]+((v+floor(u/5)%2)%4===0?1:0)
      if(v>D-2)k-=1
      if(season==='Winter')k+=2
      rect(u-v,y,1,3,(season==='Winter'?frost:tile)[max(0,min(k,6))])
    }
  }
  for(let u=-e;u<=e;u+=5){
    let x=u-D,y=(u+D)*.5-roofZ(u,D)
    rect(x,y,3,3,tile[1]);rect(x,y,2,1,tile[4]);px(x+1,y+1,tile[3])
  }
  for(let u=-e-2;u<=e+2;u++){
    let y=u/2-roofZ(u,0)
    rect(u,y-3,1,5,tile[0]);rect(u,y-3,1,2,tile[4]);px(u,y-4,tile[5])
    if(abs(u)>e-3){rect(u,y-6,1,5,bark[3]);px(u,y-7,'#ffd777');px(u,y-4,'#ea9451')}
  }
  for(let u of [-w+2,w-2]){
    const x=u-d-4,y=(u+d+4)/2-32
    rect(x-1,y-9,2,19,bark[0]);oval(x,y,4,6,red[1]);oval(x,y-1,4,5,red[4])
    rect(x-2,y-5,3,9,'#ffb455')
    for(let j of [-4,-1,2])rect(x-3,y+j,7,1,red[3])
    rect(x-2,y-7,5,2,tile[0]);rect(x-2,y+5,5,2,tile[0])
  }
}
function bridge(wood=false){
  const paint=wood?bark:red
  for(let s of [-1,1]){
    for(let x=-56;x<=56;x++){
      let h=11*(1-(x/56)**2),X=x-s*15,Y=(x+s*15)*.5-h
      if(s===-1) {
        for(let j=-15;j<=15;j++){
          rect(x-j,(x+j)*.5-h,2,2,x%5===0?bark[2]:x%5===1?'#fcbe79':'#c17a51')
        }
      }
      rect(X,Y,2,5,paint[2])
      for(let z of [6,13]){rect(X,Y-z,2,3,paint[1]);rect(X,Y-z,2,1,paint[4])}
      if(x%11===0){
        rect(X-1,Y-16,4,20,paint[2]);rect(X-1,Y-16,2,17,paint[4])
        rect(X-2,Y-17,6,3,bark[0]);rect(X-1,Y-18,4,1,'#ffdc7a')
      }
    }
  }
}
function rice(){
  diamond(0,0,54,27,bark[2]);diamond(0,-2,53,26,leaf[5]);diamond(0,-2,48,24,'#57928a')
  for(let u=-22;u<23;u+=6)for(let v=-22;v<23;v++){
    let x=u-v,y=(u+v)/2
    rect(x,y-6,2,5,leaf[3]);rect(x,y-7,2,3,leaves()[ri(5,7)])
  }
}
function lantern(){
  rect(-1,-37,3,37,bark[1]);rect(-1,-37,1,35,bark[4]);rect(-2,-36,14,2,bark[0])
  oval(7,-26,5,7,red[2]);oval(6,-27,4,6,red[4]);rect(4,-31,4,9,'#ffc154')
  for(let y of [-33,-20])rect(4,y,7,2,bark[0])
}
function fox(){
  diamond(0,0,10,5,stone[1]);diamond(0,-3,10,5,stone[4]);diamond(0,-5,8,4,stone[3])
  oval(1,-11,5,6,'#e5c7a9');rect(-4,-14,3,10,'#fff2cf')
  line(6,-9,9,-16,'#ffeaca',3,4);rect(-7,-17,10,4,red[3])
  rect(-7,-24,10,8,'#fff1cf');rect(-9,-20,4,3,'#ffefc5')
  for(let i of [-7,0]){rect(i,-27,3,4,'#ffefc5');px(i+1,-25,'#d77e7a')}
  rect(-4,-20,2,1,bark[1]);px(-9,-20,bark[0]);px(-5,-15,'#ffcf4a')
}
const drawings={Cherry:cherry,Maple:()=>cherry(true),Pine:pine,Cedar:cedar,Bamboo:bamboo,Bush:bush,Flowers:flowers,Rock:rock,Shrine:shrine,House:()=>shrine(true),Bridge:bridge,Torii:torii,Banner:banner,Lantern:lantern,'Stone lamp':lamp,Fox:fox,Rice:rice}
const tiles={Grass:'#87ad4a',Sand:'#edbc83',Water:'#388499',Stone:'#ad9993',Dirt:'#c78a5b',Planks:'#bb7446'}
function sprite(type,variant=0){
  const key=type+variant
  if(sprites.has(key))return sprites.get(key)
  const previous=ctx,prevRandom=random
  random=rng(47+variant%6*3137)
  const el=canvas(160,160)
  ctx=el.getContext('2d')
  ctx.translate(80,118)
  if(variant>=6)ctx.scale(-1,1)
  const design=variant%6
  if(type==='Shrine'||type==='House')shrine(type==='House',design%3)
  else if(type==='Banner')banner(design)
  else if(type==='Torii')torii(design%3)
  else if(type==='Bridge')bridge(design%2===1)
  else if(drawings[type])drawings[type]()
  else if(isPaint(type))terrainIcon(type)
  ctx=previous; random=prevRandom
  sprites.set(key,el)
  return el
}

