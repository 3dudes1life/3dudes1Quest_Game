const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
module.exports=async function(browser,base){
 const context=await browser.newContext({serviceWorkers:'block',viewport:{width:844,height:390},hasTouch:true});
 const p=await context.newPage();await context.addInitScript(()=>localStorage.setItem('3dudes1quest-origin-seen','1'));
 try{
  await p.goto(base+'/index.html?qa');await p.locator('#startBtn').click();
  await p.waitForFunction(()=>QuestInterface.status().menu===null);
  const sample=await p.evaluate(()=>{
   const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;const c=canvas.getContext('2d');
   c.globalAlpha=.7;c.fillStyle='#abcd12';c.translate(3,4);
   const before=[c.globalAlpha,c.fillStyle,JSON.stringify(c.getTransform())];
   for(let i=0;i<300;i++){
    QuestMaterials.atmosphere(c,['socal','tahoe','alaska'][i%3],i*37,i*17,true);
    QuestMaterials.relay(c,100,550,i%2===0,i*20);
    QuestMasterArt.canopy(c,i%2,400,620,180+i%4*12,i*90,i);
   }
   return {before,after:[c.globalAlpha,c.fillStyle,JSON.stringify(c.getTransform())],materials:QuestMaterials.status(),smoothed:c.imageSmoothingEnabled};
  });
  assert.deepEqual(sample.before,sample.after,'presentation restores context state');
  assert.ok(sample.materials.cachedTiles<=sample.materials.maxTiles);
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.waitForFunction(()=>QuestMaterials.status().reducedMotion);
  const reduced=await p.evaluate(()=>{
   const cv=document.createElement('canvas');cv.width=1280;cv.height=720;const c=cv.getContext('2d',{willReadFrequently:true});c.imageSmoothingEnabled=false;
   function frame(t){c.clearRect(0,0,1280,720);QuestMaterials.atmosphere(c,'alaska',0,t,true);QuestMasterArt.canopy(c,0,400,620,200,t,2);return c.getImageData(0,0,1280,720).data}
   const a=frame(100),b=frame(10000);let changed=0;for(let i=0;i<a.length;i++)if(a[i]!==b[i])changed++;return changed;
  });
  assert.equal(reduced,0,'reduced-motion decoration is stationary');
  fs.mkdirSync('test-results/visual1997',{recursive:true});
  fs.writeFileSync('test-results/visual1997/'+browser.browserType().name()+'-bounds.json',JSON.stringify(sample,null,2));
 }finally{await context.close()}
 console.log('PASS 1997 bounded material caches, context isolation and stationary reduced-motion decoration');
};
