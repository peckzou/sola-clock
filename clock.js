const $=id=>document.getElementById(id),canvas=$('bg'),gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true})
const phases=['Dawn','Day','Dusk','Night'],titles=['Wake with\nthe light.','Follow\nthe sun.','Hold on to\nthe glow.','Drift into\nthe night.'], presets=[514,771,1057,1317]
const keys=[
 [0,3,'090b22 47589b 101737 060a20 17265b',1,0,0,0],
 [4.8,3,'11142f 525c94 171c40 0a1027 1c2851',1,0,0,0],
 [6,4,'44365e fb77ae 993768 43244c ff783c',.44,.56,0,0],
 [8.55,0,'8683ab ffbfa0 885a78 534672 ffa640',0,1,0,0],
 [12.85,1,'5186d6 fce2bd 415d89 283d68 fdf4bd',0,0,0,1],
 [15.25,1,'6994d4 f2cba0 4e6093 48396e ffd590',0,0,.08,.92],
 [17.62,2,'784180 ff805f aa385e 622a62 ffa049',0,0,1,0],
 [18.65,4,'573862 fb6990 993768 472150 ff6c3a',.2,0,.8,0],
 [21,3,'080923 434e97 121939 060922 142655',1,0,0,0],
 [24,3,'090b22 47589b 101737 060a20 17265b',1,0,0,0]]
keys.forEach(v=>v[2]=v[2].split(' ').map(s=>s.match(/../g).map(c=>parseInt(c,16)/255)))
let prog,loc={},scale=1,baseX=0,baseY=0,lastDraw=-1,dirty=true,mode=0,minute=514,live=false,playAt=null,playBase=0,scene=-1,oldDigits='',slide=null
const wrap=t=>(t%1440+1440)%1440,pad=n=>String(n).padStart(2,'0'),format=n=>pad(Math.floor(n/60))+':'+pad(Math.floor(n%60))
function gpu(){
 if(!gl)throw Error('WebGL 2 required')
 prog=gl.createProgram()
 for(let [kind,src] of [[gl.VERTEX_SHADER,'#version 300 es\nvoid main(){ gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.); }'],[gl.FRAGMENT_SHADER,$('fragment').textContent.trim()]]){
 let s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(prog,s)
 }
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
 gl.useProgram(prog)
 for(let n of 'pixels units origin hr seconds night dawn dusk noon hi lo farC nearC lightC'.split(' '))loc[n]=gl.getUniformLocation(prog,n)
}
function layout(){
 let w=innerWidth,h=innerHeight,p=Math.min(2,devicePixelRatio,2200/w,1900/h)
 canvas.width=w*p;canvas.height=h*p;gl.viewport(0,0,canvas.width,canvas.height)
 const mobile=w/h<=1.2
 scale=mobile?Math.min(w/590,h/674):Math.min(w/860,h/431)
 baseX=mobile?w*.5-544*scale:w*.633-544*scale
 baseY=h*(mobile?.61:.485)-235*scale
 let node=$('device')
 Object.assign(node.style,{left:baseX+278*scale+'px',top:baseY+95*scale+'px',width:535*scale+'px',height:269*scale+'px'})
 gl.uniform2f(loc.pixels,canvas.width,canvas.height);gl.uniform2f(loc.units,scale*p,scale*p);gl.uniform2f(loc.origin,baseX*p,baseY*p)
 dirty=true
}
function paint(h,now){
 let idx=keys.findIndex(k=>k[0]>h),A=keys[idx-1],B=keys[idx],v=(h-A[0])/(B[0]-A[0]);v=v*v*(3-2*v)
 let mix=(a,b)=>a+(b-a)*v
 gl.uniform1f(loc.hr,h);gl.uniform1f(loc.seconds,now/1000)
 ;['night','dawn','dusk','noon'].forEach((n,i)=>gl.uniform1f(loc[n],mix(A[3+i],B[3+i])))
 ;['hi','lo','farC','nearC','lightC'].forEach((n,i)=>gl.uniform3fv(loc[n],A[2][i].map((a,j)=>mix(a,B[2][i][j]))))
 gl.drawArrays(gl.TRIANGLES,0,3)
}
const path=[
'M18 1.5C-4 1.5 -4 55.5 18 55.5S40 1.5 18 1.5Z',
'M6 12Q18 13 18 1L18 56',
'M2 17C3 -7 35 -1 33 17C32 33 2 32 2 55H35',
'M2 14C3 -3 32 -3 32 14Q32 26 17 26C42 25 38 55 18 55C8 55 2 50 1 41',
'M28 56V2L2 40H36',
'M34 2H6L4 29C15 15 34 22 34 38S6 65 2 42',
'M32 12C28 -5 3 -4 2 30Q1 55 18 55C40 55 39 22 18 22Q7 22 2 35',
'M1 2H35Q12 30 12 56',
'M18 27C-2 27 -2 1.5 18 1.5S38 27 18 27C-4 27 -4 55 18 55S40 27 18 27Z',
'M4 45C8 62 33 61 34 27Q35 2 18 2C-4 2 -3 35 18 35Q29 35 34 22']
function showDigits(s){
 if(oldDigits===s)return
 oldDigits=s
 $('digits').innerHTML=[...s].map((n,i)=>n===':'?'<g fill="currentColor" stroke="none"><circle cx="94" cy="18" r="2.4"/><circle cx="94" cy="39" r="2.4"/></g>':'<path transform="translate('+[1,44,0,108,151][i]+')" d="'+path[Number(n)]+'"/>').join('')
 $('device').setAttribute('aria-valuetext',s)
}
function playOff(){playAt=null;$('play').firstChild.textContent='Play a day'}
function change(t,animate=false){
 live=false;playOff()
 if(mode!==0)setMode(0)
 if(animate)slide={time:performance.now(),start:minute,delta:wrap(t-minute+720)-720}
 else{slide=null;minute=wrap(t)}
 dirty=true
}
function setMode(v){
 mode=v;slide=null;playOff()
 ;['intro','zones','timer'].forEach((id,i)=>$(id).hidden=i!==v)
 ;['overview','world','focus'].forEach((id,i)=>$(id).setAttribute('aria-pressed',v===i))
 $('device').classList.toggle('locked',v!==0);$('device').setAttribute('role',v===0?'slider':'button')
 $('faceNote').textContent=v===1?'Local time':v===2?'Focus':''
 dirty=true
}
;['overview','world','focus'].forEach((n,i)=>$(n).onclick=()=>setMode(i))
$('logo').onclick=()=>{setMode(0);live=true}
$('play').onclick=()=>{
 if(playAt!==null){playOff();return}
 slide=null;live=false;playBase=minute;playAt=performance.now();$('play').firstChild.textContent='Pause'
}
const dots=Array.from($('phases').querySelectorAll('button'))
dots.forEach((d,i)=>d.onclick=()=>change(presets[i],true))
$('prev').onclick=()=>change(presets[(scene+3)%4],true)
$('next').onclick=()=>change(presets[(scene+1)%4],true)
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{document.body.classList.toggle('clean');$('full').firstChild.textContent=document.body.classList.contains('clean')?'Exit':'Full screen'}}
document.onfullscreenchange=()=>{$('full').firstChild.textContent=document.fullscreenElement?'Exit':'Full screen';layout()}
for(let id of ['device','track']){
 const el=$(id);let holding=false
 function drag(e){
  let r=el.getBoundingClientRect(),v=(e.clientX-r.left)/r.width
  if(id==='device')v=(v-.06)/.86
  change(Math.min(1439,Math.max(0,v*1440)))
 }
 el.onpointerdown=e=>{
  if(id==='device'&&mode!==0){if(mode===2)$('toggle').click();else $('cities').focus();return}
  el.setPointerCapture(e.pointerId);holding=true;drag(e)
 }
 el.onpointermove=e=>{if(holding)drag(e)}
 el.onlostpointercapture=()=>holding=false
 el.onkeydown=e=>{
  if(e.key.startsWith('Arrow')){e.preventDefault();change(minute+(/Right|Up/.test(e.key)?1:-1)*(e.shiftKey?60:1))}
  if(e.key==='Enter'&&mode===2)$('toggle').click()
 }
}
const local=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'
let zones=['Local','Asia/Shanghai','Asia/Tokyo','Europe/London','America/New_York'],zone='Local',formatters={},zoneTick=-1
let cities=Intl.supportedValuesOf?.('timeZone')||['Asia/Singapore','Europe/Paris','Australia/Sydney','Asia/Dubai','America/Los_Angeles']
function city(z){return z==='Local'?'Local time':z.split('/').pop().replaceAll('_',' ')}
for(let z of new Set([...zones,'UTC',...cities]))$('cities').add(new Option(z==='Local'?'Local · '+city(local):z.replaceAll('_',' '),z))
function getTime(z){
 let fmt=formatters[z]??=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:z==='Local'?local:z})
 const [h,m]=fmt.format(new Date()).split(':').map(Number);return (h%24)*60+m
}
function choose(z){
 zone=z;$('cities').value=z;$('cityName').textContent=city(z);$('cityName').style.fontSize=city(z).length>12?'2em':''
 $('faceNote').textContent=city(z);zoneTick=-1;dirty=true
}
$('cities').onchange=()=>choose($('cities').value)
for(let z of zones){
 const btn=document.createElement('button');btn.innerHTML='<span>'+city(z)+'</span><span></span>';btn.onclick=()=>choose(z);$('cityList').append(btn)
}
let duration=1500,remaining=duration,end=0,sound,done=false
function setTimer(t){
 end=0;done=false;remaining=duration=t;$('toggle').textContent='Start';$('status').textContent='Ready'
 Array.from($('durations').children).forEach(n=>n.setAttribute('aria-pressed',Number(n.dataset.t)===t))
}
for(let m of [1,5,15,25,45]){
 const b=document.createElement('button');b.textContent=m+'m';b.dataset.t=m*60;b.onclick=()=>setTimer(m*60);$('durations').append(b)
}
setTimer(duration)
$('toggle').onclick=()=>{
 if(end){remaining=Math.max(0,Math.ceil((end-Date.now())/1000));end=0;$('toggle').textContent='Resume';$('status').textContent='Paused'}
 else{if(!remaining)setTimer(duration);end=Date.now()+remaining*1000;$('toggle').textContent='Pause';$('status').textContent='In focus'
 try{sound??=new AudioContext();sound.resume()}catch{}}
}
$('reset').onclick=()=>setTimer(duration)
function timerTick(){
 if(end){
 remaining=Math.max(0,Math.ceil((end-Date.now())/1000))
 if(!remaining){
  end=0;done=true;$('status').textContent='Session complete';$('toggle').textContent='Again'
  if(sound)for(let f of [523,659,784]){let o=sound.createOscillator(),g=sound.createGain(),t=sound.currentTime+(f-523)/640;o.connect(g).connect(sound.destination);o.frequency.value=f;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+1.54);o.start(t);o.stop(t+1.55)}
 }
 }
}
setInterval(timerTick,250)
function tick(now){
 timerTick()
 if(playAt!==null){
  let v=(now-playAt)/12000;minute=wrap(playBase+1440*Math.min(1,v));if(v>=1)playOff()
 }
 if(slide){let t=Math.min(1,Math.max(0,(now-slide.time)/800));minute=wrap(slide.start+slide.delta*(t*t*(3-2*t)));if(t>=1)slide=null}
 if(live)minute=getTime('Local')
 let m=mode===1?getTime(zone):minute,h=m/60
 if(mode===1&&zoneTick!==Math.floor(Date.now()/60000)){
  zoneTick=Math.floor(Date.now()/60000)
  zones.forEach((z,i)=>{let b=$('cityList').children[i];b.lastChild.textContent=format(getTime(z));b.setAttribute('aria-pressed',zone===z)})
 }
 let s=h<5||h>=19.4?3:h<10?0:h<16?1:2
 if(scene!==s||dirty){
  scene=s;$('title').textContent=titles[s];$('name').textContent=phases[s];$('page').textContent=pad(s+1);dots.forEach((d,i)=>d.setAttribute('aria-pressed',s===i))
 }
 let digit=mode===2?format(remaining):format(m)
 if(lastDraw!==m||dirty||(h<6.5||h>18.4)&&now-lastNight>64){
  paint(h,now);lastDraw=m;lastNight=now;dirty=false
  document.body.classList.toggle('dark',h<6.69||h>18.44)
  $('track').setAttribute('aria-valuenow',Math.floor(m));$('device').setAttribute('aria-valuenow',Math.floor(m))
  $('needle').style.left=m/14.4+'%'
 }
 showDigits(digit)
 let note=mode===2?(done?'Complete':end?'In focus':'Focus'):mode===1?city(zone):live?'Local time':''
 if($('faceNote').textContent!==note)$('faceNote').textContent=note
 requestAnimationFrame(tick)
}
let lastNight=0
async function main(){
 gpu()
 onresize=layout;layout();tick(performance.now());$('loading').hidden=true
}
main().catch(e=>{console.error(e);$('loading').textContent='Please use a browser with WebGL 2.'})
