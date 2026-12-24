// Additional isometric props. All sprites use a ground anchor at (0,0).
function stairway(){
  for(let i=-10;i<=10;i++){
    const n=floor((i+10)/5), y=i*.5-11+n*3
    for(let j=-12;j<=12;j++){
      const X=i-j,Y=y+j*.5
      rect(X,Y,2,6,j===12?stone[1]:stone[2])
      rect(X,Y,2,2,i%5===0?stone[5]:stone[4])
      if(ri(0,16)===1)px(X,Y,stone[3])
    }
  }
}
function bench(){
  for(let j of [-4,4])for(let i of [-10,10]){
    rect(i-j,(i+j)/2-10,3,10,bark[1]);rect(i-j,(i+j)/2-10,1,9,bark[4])
  }
  for(let j=-6;j<=6;j++)line(-15-j,(-15+j)/2-9,15-j,(15+j)/2-9,j%5?bark[4]:bark[2],2,2)
  for(let i=-8;i<3;i++)line(i-5,i/2-7,i+5,i/2-12,red[i%5===0?3:2],2,2)
  rect(9,-10,4,5,'#f6e5b2');rect(10,-10,3,1,leaf[2])
}
function fence(){
  for(let y of [-6,-14]){
    line(-16,y-8,16,y+8,bark[1],2,4)
    line(-16,y-8,16,y+8,bark[4],1,1)
  }
  for(let x of [-15,0,15]){
    rect(x-2,x/2-18,5,18,bark[1]);rect(x-2,x/2-18,2,18,bark[3])
    diamond(x,x/2-18,3,2,'#de9d5c')
  }
}
function well(){
  for(let i=0;i<=10;i++)oval(0,-i,13,6,i%4===0?stone[1]:stone[3])
  for(let x=-12;x<=12;x+=5)rect(x,round(-6+4*cos(x/8)),1,3,stone[2])
  oval(0,-11,13,6,stone[4]);oval(0,-11,10,4,'#193344')
  rect(-6,-10,7,1,'#60a2a3')
  for(let x of [-10,10]){
    rect(x-1,x/2-36,3,28,bark[1]);rect(x-1,x/2-36,1,28,bark[4])
  }
  line(-12,-31,12,-19,bark[2],2,3)
  rect(0,-25,1,14,'#c99153')
  for(let j=-9;j<=9;j++){
    line(-17-j,-47+abs(j),17-j,-30+abs(j),j%3===0?stone[1]:stone[j<0?0:2],1,3)
  }
}
function stringLights(){
  for(let x of [-35,35]){
    rect(x-1,x/2-49,3,49,bark[1]);rect(x-1,x/2-49,1,47,bark[4])
  }
  for(let x=-35;x<=35;x++)px(x,x/2-39-8*(x/35)**2,bark[0])
  for(let x=-28;x<=28;x+=14){
    const y=x/2-33-8*(x/35)**2
    oval(x,y,4,5,red[1]);oval(x,y,4,4,x%28?red[4]:'#ffc566')
    rect(x-2,y-3,2,6,'#ffdc88')
    for(let j of [-6,4])rect(x-2,y+j,5,2,bark[0])
  }
}
function torch(){
  rect(-1,-24,3,24,bark[1]);rect(-1,-22,1,20,bark[4])
  for(let j=0;j<5;j++)rect(j-4,-24+j,9-j*2,1,bark[0])
  oval(0,-26,3,4,'#ed4827');oval(0,-26,2,3,'#ffcb53')
  line(-2,-29,0,-34,'#ff8b23',2)
}
function gardenLight(){
  diamond(0,-1,7,3,stone[1]);rect(-3,-14,7,13,bark[1])
  rect(-4,-14,9,8,'#ffba52');rect(-3,-13,3,6,'#fff3a1')
  rect(0,-14,1,8,bark[1]);diamond(0,-15,8,4,stone[1]);diamond(0,-16,6,3,stone[3])
  rect(-1,-21,3,4,stone[1])
}
function warehouse(){
  for(let side of [-1,1]){
    for(let i=0;i<=36;i++){
      const y=17-i/2,x=i*side
      rect(x,y-41,1,42,side===1?'#c29c85':'#f2debc')
      rect(x,y-11,1,12,stone[1])
      for(let j=1;j<11;j++)if((i+j*2)%9===0||(i-j*2)%9===0)px(x,y-j,stone[4])
      if(i===0||i===36)rect(x-1,y-39,3,41,bark[1])
      if(i>=9&&i<=26&&side===-1){
        rect(x,y-24,1,25,i%4===0?bark[1]:bark[2])
        px(x,y-24,bark[4])
      }
      if(i>12&&i<23&&side===1)rect(x,y-33,1,9,i%3===0?bark[3]:bark[0])
    }
  }
  for(let v=-22;v<=22;v++){
    const y=abs(v)*1.3-67
    if(abs(v)<18)rect(18-v,y+(18+v)/2,1,27-abs(v)*1.3,'#e6cba7')
    line(-23-v,y+(-23+v)/2,23-v,y+(23+v)/2,stone[v<0?1:2],2,3)
    for(let i=-20;i<22;i+=4)rect(i-v,y+(i+v)/2,2,2,stone[v<0?2:3])
    rect(23-v,y+(23+v)/2,2,5,stone[0])
  }
  line(-23,-79,23,-56,stone[1],2,4)
}
function mill(){
  shrine(true,1)
  for(let x of [18,35]){
    rect(x,-23,4,29,bark[1]);rect(x,-22,2,27,bark[3])
  }
  line(17,-10,40,-22,bark[2],3,4)
}
function wheel(t){
  const at=(a,r)=>[round(29+cos(a)*r*.8),round(-15+sin(a)*r-cos(a)*r*.35)]
  for(let j=0;j<16;j++){
    const a=PI*2*j/16+t
    const [x,y]=at(a,18),[u,v]=at(a+PI/8,18)
    line(x-3,y-2,u-3,v-2,bark[0],5,5)
    line(x,y,u,v,bark[3],2,2)
    if(j%2===0)line(29,-15,x,y,bark[2],2,2)
    rect(x-2,y-2,4,3,bark[4]);px(x,y,bark[1])
  }
  oval(29,-15,4,5,bark[0]);oval(30,-15,3,4,bark[3]);px(30,-15,stone[5])
}
function terrainIcon(t){
  const up=t==='Raise',down=t==='Lower',z=up?13:down?-5:0
  for(let i=10;i>=-z;i--)diamond(0,i,25,13,i>6?bark[1]:bark[3])
  diamond(0,-z,25,13,tiles[t]||leaf[4])
  for(let i=0;i<50;i++){
    const u=ri(-11,11),v=ri(-11,11)
    rect(u-v,(u+v)/2-z,ri(1,3),1,i%2?'#fffdc94d':'#28243340')
  }
  if(t==='Raise'||t==='Lower'||t==='Flatten'){
    const y=-z-16,d=down?-1:1
    if(t==='Flatten')rect(-12,y,25,4,'#fff4d8')
    else{
      rect(-2,y-6,5,16,'#fff4d8')
      for(let k=0;k<9;k++)rect(-k,y+(-11+k)*d,k*2+1,1,'#fff4d8')
    }
  }else if(t==='Steps'){
    for(let x=-12;x<=12;x+=8)diamond(x,x*.5,6,3,stone[3])
  }else if(t==='Gravel'||t==='Stone'||t==='Planks'){
    for(let x=-9;x<12;x+=6)line(x-11,x/2+5,x+11,x/2-6,'#765b5b93')
  }
}
Object.assign(drawings,{
  'Stone stairs':stairway,'Tea bench':bench,Fence:fence,Well:well,'Lantern string':stringLights,
  Torch:torch,'Garden light':gardenLight,Storehouse:warehouse,Watermill:mill
})
Object.assign(tiles,{Steps:'#779244',Gravel:'#d7c8af'})
const terrainTools=['Raise','Lower','Flatten']
const isPaint=t=>Object.hasOwn(tiles,t)||terrainTools.includes(t)
const rotatable=['Stone stairs','House','Storehouse','Watermill','Shrine','Torii','Tea bench','Banner','Bridge','Fence','Lantern string','Fox','Lantern','Rice','Well']
const variants={Cherry:6,Maple:6,Pine:6,Cedar:6,Bamboo:6,Flowers:6,House:3,Shrine:3,Torii:3,Banner:3,Bridge:2,Rock:6,Bush:6}
const titles={House:'Farmhouse',Torii:'Torii gate',Fox:'Statue',Pine:'Garden pine',Rice:'Rice paddy',Rock:'Rocks',Lantern:'Paper lantern','Stone lamp':'Stone lantern',Bridge:'Wooden bridge',Stone:'Stone path',Dirt:'Dirt path',Steps:'Stepping stones',Gravel:'Raked gravel'}
function titleOf(t){return titles[t]||t}

