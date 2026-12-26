import assert from 'node:assert/strict';
import {World} from '../src/sim/world.js';
import {FX} from '../src/view/fx.js';
import {impact, loadImpacts} from '../src/ui/impacts.js';
const FRAMES = 1135704;   // the whole sound file, at 48 kHz
const nodes = [];
const node = () => ({connect(v){return v},disconnect(){},gain:{},playbackRate:{},start(t,offset,duration){
  assert(offset >= 0 && offset + duration <= FRAMES/48000+.00001);
  assert(Number.isFinite(this.playbackRate.value));
  nodes.push(this);
}});
const ctx = {currentTime:1,createGain:node,createBufferSource:node,decodeAudioData:async()=>({})};
const old = globalThis.fetch;
globalThis.fetch = async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(0)});
await loadImpacts(ctx);
globalThis.fetch = old;
for (const hero of ['talus','nightveil','oathless']) {
  const w = new World({hero,seed:82,view:true}), fx = new FX({});
  for(let i=0;i<50;i++) fx.event({k:'die',x:2,y:7,r:14},w);
  assert.deepEqual(fx.sound.map(x=>x[0]),['Kill','Pack','Rush'].map(s=>hero+s));
  for(let i=0;i<5;i++) w.drop({x:w.p.x,y:w.p.y,xp:1});
  w.stepPickups(1/60);
  assert.equal(w.xp,5);
  assert.equal(w.gems.length,0);
  for(const e of w.fx) fx.event(e,w);
  fx.update(1/60);
  assert.deepEqual(fx.sound.slice(-2).map(x=>x[0]),['drop','haul']);
  for (const k of ['giantslam','giantcrack','won']) fx.event({k,x:12,y:7},w);
  for (const [key,v,pitch=1] of fx.sound) {
    ctx.currentTime++;
    const before=nodes.length;
    assert(impact(ctx,{},key,v,pitch),key);
    assert.equal(nodes.length,before+1);
    nodes.at(-1).onended();
  }
  fx.clear();
  assert.equal(fx.pickups,0);
  assert.equal(fx.burst,null);
  console.log(hero,'crowd, drops, pickups, XP, boss and reset passed');
}
