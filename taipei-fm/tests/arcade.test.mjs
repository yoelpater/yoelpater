import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readProgress, record } from '../dist/arcade.js';
import { statSync } from 'node:fs';
import { renderWave, grooves, soundBank, fresh } from '../dist/studio.js';

test('a lower score never replaces the personal best and duplicates earn no stamp',()=>{
  const p=readProgress(null);
  assert.equal(record(p,'court',{score:199}),false);
  assert.equal(record(p,'court',{score:200}),true);
  assert.equal(record(p,'court',{score:715}),false);
  assert.equal(record(p,'court',{score:110}),false);
  assert.deepEqual(p.stamps,['court']);
  assert.equal(p.best.court,715);
});
test('runner uses distance for the stamp and total score for the record',()=>{
  const p=readProgress();
  assert.equal(record(p,'ride',{distance:99,score:154}),false);
  assert.equal(record(p,'ride',{distance:100,score:110}),true);
  assert.equal(p.best.ride,154);
  assert.equal(record(p,'studio',{}),true);
  assert.equal(record(p,'studio',{}),false);
  assert.equal(record(p,'court',{score:210}),true);
  const restored=readProgress(JSON.parse(JSON.stringify(p)));
  assert.deepEqual(restored.stamps,['court','ride','studio']);
});
test('local data is validated and covers ship for all three activities',()=>{
  const p=readProgress({sound:false,stamps:['ride','ride',null,1,'...'],best:{ride:'0',court:-10}});
  assert.deepEqual(p,{sound:false,stamps:['ride'],best:{court:0,ride:0}});
  for(const id of ['court','ride','studio']){
    assert.ok(statSync(new URL('../dist/art/cover-'+id+'.webp',import.meta.url)).size>50000);
  }
});
test('each groove renders exactly four bars of audible 16-bit stereo PCM',async()=>{
  const bank=soundBank();
  for(const [i,groove] of grooves.entries()){
    const wave=renderWave(groove,fresh(i),bank);
    const buf=Buffer.from(await wave.arrayBuffer());
    assert.equal(wave.type,'audio/wav');
    assert.equal(buf.toString('ascii',0,4),'RIFF');
    assert.equal(buf.toString('ascii',8,12),'WAVE');
    assert.equal(buf.readUInt16LE(22),2);
    assert.equal(buf.readUInt16LE(34),16);
    const rate=buf.readUInt32LE(24);
    assert.equal(buf.readUInt32LE(40),4*Math.round(rate*16*60/groove.bpm));
    assert.equal(buf.length,buf.readUInt32LE(40)+44);
    let peak=0, different=false;
    for(let n=44;n<buf.length;n+=4){
      const l=buf.readInt16LE(n), r=buf.readInt16LE(n+2);
      if(l!==r)different=true;
      peak=Math.max(peak,Math.abs(l),Math.abs(r));
    }
    assert.ok(peak>12000&&peak<32500);
    assert.ok(different);
  }
});
