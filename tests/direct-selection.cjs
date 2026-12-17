const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const worlds = [
  ['index', '#startBtn', '#continueBtn'],
  ['tahoe', '#beginTahoe', '#beginTahoe'],
  ['alaska', '#beginAdventure', '#continueAdventure']
];
const ready = page => page.waitForFunction(() => {
  const start = document.querySelector('#startBtn,#beginTahoe,#beginAdventure');
  const boot = document.getElementById('bootSequence');
  return start && !start.disabled && (!boot || boot.classList.contains('isHidden'));
});
async function pinchZoom(page, session, point) {
  await session.send('Input.synthesizePinchGesture',{...point,scaleFactor:1.5,gestureSourceType:'touch'});
  return page.waitForFunction(()=>visualViewport.scale>1.1,null,{timeout:2000})
    .then(()=>true,error=>{if(error.name==='TimeoutError')return false;throw error});
}
const observe = () => {
  const game = window.__questGame || window.__TAHOE_TEST__ || window.__ADVENTURE_TEST__;
  const state = game.state || window.__TAHOE_DEBUG__.state;
  const player = game.player || state.player;
  const input = game.input || state.keys;
  const team = QuestSurvival.enabled() ? QuestSurvival.state : null;
  return {
    dude: state.dude,
    held: [input.right, input.jump, input.power],
    body: [player.x, player.y, player.vx, player.vy, player.onGround ?? player.on],
    health: state.health,
    immunity: state.inv ?? player.inv,
    cooldown: state.cooldown ?? state.powerCooldown ?? game.powerCooldown ?? null,
    team: team && {id: team.id, hp: team.characters.map(c=>c.hp), charge:team.charge, contributions:team.contributions},
    sounds: QuestAudio.status().events.switch || 0,
    switchCueRequests: window.__directSwitchCueRequests || 0
  };
};

module.exports = async function directSelection(browser, base) {
  const out = path.resolve('test-results/direct-selection', browser.browserType().name());
  fs.mkdirSync(out, {recursive:true});
  const rows = [];
  for (const mobile of [false,true]) for (const [world,start,resume] of worlds) {
    const viewport = mobile ? {width:740,height:240} : {width:1280,height:800};
    const context = await browser.newContext({viewport,hasTouch:mobile,serviceWorkers:'block',
      ...(browser.browserType().name()==='firefox'?{}:{isMobile:mobile})});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error=>errors.push(error.message));
    const portrait = i=>page.locator('[data-survivor="'+i+'"]');
    let cdp, pinchSupported=false;
    try {
      await context.addInitScript(()=>localStorage.setItem('3dudes1quest-origin-seen','1'));
      await page.goto(base+'/'+world+'.html?qa');
      await ready(page);
      await page.evaluate(()=>document.querySelector('#goldMasterQaPanel')?.remove());
      if(mobile){
        const viewportMeta=await page.locator('meta[name="viewport"]').getAttribute('content');
        assert.doesNotMatch(viewportMeta,/user-scalable\s*=\s*no|maximum-scale\s*=/i);
        if(browser.browserType().name()==='chromium')cdp=await context.newCDPSession(page);
        if(world==='index'){
          await page.locator('#helpBtn').click();
          const helpCard=page.locator('#helpScreen .card');
          assert.match(await helpCard.evaluate(card=>getComputedStyle(card).touchAction),/pinch-zoom/);
          if(cdp){
            const card=await helpCard.boundingBox();
            const point={x:Math.round(card.x+card.width/2),y:Math.round(card.y+card.height/2)};
            pinchSupported=await pinchZoom(page,cdp,point);
            if(!pinchSupported){
              // Some headless runners do not deliver a synthetic pinch, even on an unrestricted page.
              const reference=await context.newPage();
              const probe=await context.newCDPSession(reference);
              try{
                await reference.goto('data:text/html,<meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{height:100%;touch-action:manipulation}</style><p>Browser pinch reference</p>');
                assert.equal(await pinchZoom(reference,probe,point),false,'Help blocks a pinch that the reference page accepts');
                console.log('Synthetic pinch unavailable on this Chromium runner; menu and canvas gesture policies verified by CSS and viewport checks');
              }finally{await probe.detach();await reference.close()}
            }
            await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:1});
            await page.waitForFunction(()=>visualViewport.scale===1);
          }
          await page.locator('#backBtn').click();
        }
      }
      await page.locator(start).click();
      await page.waitForFunction(()=>QuestInterface.status().menu===null);
      await page.waitForFunction(()=>[...document.querySelectorAll('#characterRoster img')].every(img=>img.complete&&img.naturalWidth));
      assert.deepEqual(await page.locator('#characterRoster .rosterName').allTextContents(),['Will','Daniel','Caleb']);
      assert.deepEqual(await page.locator('#characterRoster kbd').allTextContents(),['1','2','3']);
      for(const badge of await page.locator('#characterRoster kbd').all())assert.equal(await badge.isVisible(),!mobile);
      assert.equal(await portrait(0).getAttribute('aria-pressed'),'true');
      assert.equal(await portrait(1).getAttribute('aria-pressed'),'false');
      const border = i=>portrait(i).evaluate(button=>getComputedStyle(button).borderTopColor);
      assert.notEqual(await border(0),await border(1),'the selected portrait has a distinct border');
      if(mobile){
        const canvas=page.locator('#gameCanvas,#tahoeCanvas,#adventureCanvas');
        assert.equal(await canvas.evaluate(node=>getComputedStyle(node).touchAction),'none');
        if(pinchSupported){
          const box=await canvas.boundingBox();
          await cdp.send('Input.synthesizePinchGesture',{x:box.x+box.width/2,y:box.y+box.height/2,scaleFactor:1.5,gestureSourceType:'touch'});
          assert.equal(await page.evaluate(()=>visualViewport.scale),1,'Game canvas suppresses accidental pinch');
        }
      }
      const pick = i=>mobile?portrait(i).tap():portrait(i).click();
      await page.keyboard.down('ArrowRight');
      await page.waitForFunction(()=>{const g=window.__questGame||window.__TAHOE_TEST__||window.__ADVENTURE_TEST__;return (g.input||window.__TAHOE_DEBUG__?.state.keys).right});
      await page.keyboard.down('ArrowUp');
      await page.waitForFunction(()=>{const g=window.__questGame||window.__TAHOE_TEST__||window.__ADVENTURE_TEST__,p=g.player||window.__TAHOE_DEBUG__.state.player;return p.vy<0});
      await page.keyboard.down('Space');
      await page.evaluate(()=>{(window.__questGame||window.__TAHOE_TEST__||window.__ADVENTURE_TEST__).clock.stop()});
      const audio = await page.evaluate(()=>{
        const engine=window.QuestAudio;
        const status=engine.status();
        window.__directSwitchCueRequests=0;
        window.QuestAudio=Object.freeze({...engine,effect(name){
          if(name==='switch')window.__directSwitchCueRequests++;
          return engine.effect(name);
        }});
        return {state:status.state,hasSignal:status.state==='running'&&!status.blocked&&status.signalPeak>.0001};
      });
      const before = await page.evaluate(observe);
      assert.deepEqual(before.held,[true,true,true]);
      assert.ok(before.body[3]<0,'fixture reached the air through a real jump');
      // CDP adds an independent portrait contact while native held inputs remain down.
      if(mobile && browser.browserType().name()==='chromium'){
        const pos = await portrait(2).boundingBox();
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pos.x+pos.width/2,y:pos.y+pos.height/2,id:21}]});
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      }else await pick(2);
      assert.equal((await page.evaluate(observe)).dude,2,world+' Caleb');
      await page.waitForTimeout(80); // Existing audio engine rate-limits repeated cues.
      await pick(1);
      const after = await page.evaluate(observe);
      assert.equal(after.dude,1,world+' Daniel');
      assert.equal(await portrait(1).getAttribute('aria-pressed'),'true');
      assert.equal(await portrait(2).getAttribute('aria-pressed'),'false');
      for(const field of ['held','body','health','immunity','cooldown','team'])assert.deepEqual(after[field],before[field],world+' preserves '+field);
      assert.equal(after.switchCueRequests,before.switchCueRequests+2,world+' requests one existing cue per switch');
      if(audio.hasSignal)assert.equal(after.sounds,before.sounds+2,world+' schedules both cues when Web Audio has a signal');
      await pick(1);
      assert.deepEqual(await page.evaluate(observe),after,'selecting active character is idempotent');
      await page.keyboard.up('ArrowRight');await page.keyboard.up('ArrowUp');await page.keyboard.up('Space');
      await page.keyboard.press('1');
      assert.equal((await page.evaluate(observe)).dude,0,'desktop shortcut Will');
      await page.keyboard.press('3');
      assert.equal((await page.evaluate(observe)).dude,2,'desktop shortcut Caleb');
      await page.keyboard.press('2');
      assert.equal((await page.evaluate(observe)).dude,1,'desktop shortcut Daniel');
      const queue = () => page.evaluate(()=>{const g=window.__questGame||window.__TAHOE_TEST__||window.__ADVENTURE_TEST__,k=g.input||window.__TAHOE_DEBUG__.state.keys;return [k.consume('jump'),k.consume('power')]});
      await queue();
      if(cdp){
        const points=await page.locator('[data-action="right"],[data-action="jump"],[data-action="power"]').evaluateAll(nodes=>nodes.map((node,i)=>{
          const box=node.getBoundingClientRect();
          return {id:i+1,x:box.x+box.width/2,y:box.y+box.height/2};
        }));
        await page.keyboard.press('1');
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points});
        for(const i of [2,1]){
          const box=await portrait(i).boundingBox();
          const contact={id:4,x:box.x+box.width/2,y:box.y+box.height/2};
          await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[...points,contact]});
          await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[contact]});
          await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:points});
          const state=await page.evaluate(observe);
          assert.equal(state.dude,i);
          assert.deepEqual(state.held,[true,true,true],'lifting the portrait finger retains three other contacts');
        }
        await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
        assert.deepEqual((await page.evaluate(observe)).held,[false,false,false]);
        await queue();
      }
      await pick(0);
      assert.deepEqual(await queue(),[false,false],'portrait creates no attack or jump');
      await pick(2);
      await page.locator('#pauseBtn').click();
      assert.deepEqual((await page.evaluate(observe)).held,[false,false,false]);
      await page.reload();
      await ready(page);
      await page.locator(resume).click();
      assert.equal((await page.evaluate(observe)).dude,2,'checkpoint restores selected character');
      await page.screenshot({path:path.join(out,world+'-legacy-'+(mobile?'landscape':'desktop')+'.png')});

      // Controlled health fixture, separate from normal campaign evidence.
      await page.evaluate(w=>QuestSurvival.begin(w==='index'?'socal':w),world);
      await page.reload();
      await ready(page);
      await page.locator(start).click();
      await page.evaluate(()=>{const g=window.__questGame||window.__TAHOE_TEST__||window.__ADVENTURE_TEST__;g.clock.stop()});
      await page.keyboard.press('2');
      await page.evaluate(()=>{for(let i=0;i<4;i++)QuestSurvival.damage()});
      await page.keyboard.press('1');
      const teamBefore = await page.evaluate(observe);
      assert.equal(await portrait(1).getAttribute('aria-disabled'),'true');
      // A trusted pointer can land on an aria-disabled portrait without activating the dud.
      const outBox=await portrait(1).boundingBox();
      if(mobile)await page.touchscreen.tap(outBox.x+outBox.width/2,outBox.y+outBox.height/2);
      else await page.mouse.click(outBox.x+outBox.width/2,outBox.y+outBox.height/2);
      await page.keyboard.press('2');
      assert.deepEqual(await page.evaluate(observe),teamBefore,'unavailable Daniel stays out even when next in cycle');
      assert.match(await page.locator('#survivalStatus').textContent(),/Daniel is knocked out/);
      await pick(2);
      const teamAfter=await page.evaluate(observe);
      assert.equal(teamAfter.dude,2);
      assert.deepEqual(teamAfter.team,teamBefore.team);
      assert.deepEqual(errors,[]);
      rows.push({world,mobile,viewport,airborne:true,heldInputs:true,legacyCheckpoint:true,permanentKO:true,
        audio:{...audio,cueRequests:after.switchCueRequests-before.switchCueRequests,scheduledCues:after.sounds-before.sounds}});
    } catch(error){
      await page.screenshot({path:path.join(out,'failure-'+world+'-'+mobile+'.png')}).catch(()=>{});
      error.message=browser.browserType().name()+' '+world+(mobile?' touch: ':' desktop: ')+error.message;
      throw error;
    } finally {
      await cdp?.detach().catch(()=>{});
      await context.close();
    }
  }
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(rows,null,2));
  console.log('PASS direct portrait and key selection, airborne and held input invariants, checkpoint reload and knockout rejection in all three worlds');
};
