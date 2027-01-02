const assert=require('node:assert/strict');
// Snapshot restored data in the same click task, after native Continue, before live simulation.
module.exports=async function resumeSnapshot(page,selector){
 await page.evaluate(selector=>{window.__persistenceStopped=false;document.querySelector(selector).addEventListener('click',()=>queueMicrotask(()=>{const api=window.__questGame||window.__TAHOE_TEST__||window.__ADVENTURE_TEST__;api.clock.stop();window.__persistenceStopped={clock:api.clock.time,hp:QuestSurvival.state?.characters.map(c=>c.hp)}}),{once:true})},selector);
 await page.locator(selector).click();const snapshot=await page.evaluate(()=>window.__persistenceStopped);assert.ok(snapshot,'native Continue completed and fixture clock stopped');return snapshot;
};
