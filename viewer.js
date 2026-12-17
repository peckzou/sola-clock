import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
const $=id=>document.getElementById(id),c=$('view'),r=new T.WebGLRenderer({canvas:c,antialias:true}),s=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.01,100)
r.setPixelRatio(Math.min(devicePixelRatio,2));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
let studio=new RoomEnvironment(),env=new T.PMREMGenerator(r).fromScene(studio,.035).texture
s.environment=env;s.environmentIntensity=.86
let ctrl=new OrbitControls(cam,c)
ctrl.target.set(0,1.21,0);ctrl.enablePan=false;ctrl.minDistance=3;ctrl.maxDistance=31;ctrl.maxPolarAngle=1.57
function draw(){r.render(s,cam)}
function reset(){
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
 r.setSize(innerWidth,innerHeight)
 cam.position.copy(ctrl.target).add(new T.Vector3(.345,.162,1).normalize().multiplyScalar(Math.max(9.1,13.35/cam.aspect)))
 ctrl.maxDistance=Math.max(31,13.4/cam.aspect);ctrl.update();draw()
}
ctrl.addEventListener('change',draw);onresize=reset
const sun=new T.DirectionalLight(0xffefdf,2.18);sun.position.set(-5,7,4);sun.castShadow=true
sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.009;sun.shadow.radius=4;Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6});sun.shadow.camera.updateProjectionMatrix()
s.add(sun,new T.HemisphereLight(0xfff7f3,0xffebdf,.72))
const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({roughness:.43,metalness:.15}));floor.rotation.x=-Math.PI/2;floor.position.y=-.008;floor.receiveShadow=true;s.add(floor)
const colors=[0xe5cbc0,0xc0d3e3,0xc992a2,0x192443]
let screen,images=[null,...EXTRAFACES.map(src=>{let map=new T.TextureLoader().load('data:image/png;base64,'+src,draw);map.flipY=false;map.colorSpace=T.SRGBColorSpace;return map})]
function select(i){
 if(!screen)return
 screen.emissiveMap=images[i];screen.needsUpdate=true
 s.background=new T.Color(colors[i]);floor.material.color.copy(s.background).multiplyScalar(.77)
 s.fog=new T.Fog(s.background,cam.position.distanceTo(ctrl.target)+3,cam.position.distanceTo(ctrl.target)+26)
 s.environmentIntensity=i===3?.17:.86;sun.intensity=i===3?.48:2.18
 document.body.classList.toggle('night',i===3)
 Array.from(document.querySelectorAll('nav button')).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 draw()
}
$('reset').onclick=reset
document.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>select(i))
reset()
new GLTFLoader().parse(Uint8Array.from(atob('MODEL'),ch=>ch.charCodeAt(0)).buffer,'',g=>{
 s.add(g.scene)
 g.scene.traverse(o=>{
 if(!o.isMesh)return
 if(o.material.name.includes('Dawn')){screen=o.material;images[0]=screen.emissiveMap}
 if(o.material.transmission>0){o.material.side=T.FrontSide;o.material.thickness=.053;o.material.roughness=.018}
 else o.castShadow=true
 })
 select(0);$('wait').hidden=true
},err=>{console.error(err);$('wait').textContent='模型读取失败'})
