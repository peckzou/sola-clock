const {chromium}=require('playwright');
const {resolve}=require('node:path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--enable-unsafe-swiftshader']});
 try {
  const p=await b.newPage({viewport:{width:1000,height:700},deviceScaleFactor:2});
  await p.route('http://localhost/**',r=>r.fulfill({path:resolve(__dirname,'docs/index.html'),contentType:'text/html'}));
  await p.goto('http://localhost/');
  const times=['08:34','12:51','17:37','21:57'];
  for(const [i, phase] of ['Dawn','Day','Dusk','Night'].entries()){
   await p.getByRole('button',{name:phase,exact:true}).click();
   await p.waitForFunction(time=>document.querySelector('#device').getAttribute('aria-valuetext')===time,times[i]);
   await p.mouse.move(0,0);
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   await p.screenshot({path:'phase-'+i+'.png'});
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
