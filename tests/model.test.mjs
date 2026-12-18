import test from 'node:test';
import assert from 'node:assert/strict';
import {playback,route} from '../web/model.mjs';
import {recordings,players,outputs,targets,examples,setups,references} from '../web/config.mjs';

test('Digital8 exceptions are model-specific and an unlisted model is uncertain',()=>{
  for(const model of ['trv130','trv140','trv250','trv260','trv265','trv280']){
    assert.equal(playback('hi8',model).state,'stop');
    assert.match(playback('video8',model).body,/Digital8 recordings only/);
    assert.equal(playback('digital8',model).state,'go');
  }
  assert.equal(playback('hi8','digital8').state,'verify');
  assert.equal(playback('video8','digital8').state,'verify');
  assert.equal(playback('video8','hi8').state,'go');
  assert.equal(playback('hi8','video8').state,'stop');
  assert.equal(playback('digital8','hi8').state,'stop');
  assert.equal(playback('unknown','trv280').state,'verify');
});
test('compact shell, recording and quasi playback are independent',()=>{
  assert.match(playback('vhsc','vhs').title,/adapter/);
  assert.match(playback('svhsc','sqpb').body,/adapter.*SQPB.*SP/);
  assert.equal(playback('svhs','vhs').state,'stop');
  assert.equal(playback('svhs','svhs').state,'go');
  assert.equal(playback('vhs','svhs').state,'go');
  assert.equal(playback('svhsc','vhsc').state,'stop');
  assert.equal(playback('vhsc','vhsc').state,'go');
  assert.match(playback('video8','vhs').body,/cannot be adapted/);
  assert.equal(playback('minidv','hi8').state,'stop');
});
test('connecting signals handles direction, audio, RF, shared inputs and USB',()=>{
  assert.match(route('game','composite','hdmi').title,/active HDMI/);
  assert.match(route('tape','composite','component').title,/shared/);
  assert.match(route('game','component','composite').title,/No direct/);
  assert.equal(route('game','svideo','svideo').state,'go');
  assert.match(route('game','rf','hdmi').body,/demodulator.*HDMI/);
  assert.match(route('game','composite','rf').body,/modulator/);
  assert.match(route('game','rf','rf').body,/analogue antenna/);
  assert.match(route('tape','svideo','computer').body,/analogue audio/);
  assert.ok(route('tape','component','computer').refs.includes('board'));
  assert.match(route('tape','dv','computer').body,/FireWire/);
  assert.equal(route('game','dv','computer').state,'verify');
  assert.equal(route('tape','unknown','computer').state,'verify');
});
test('all inputs return a decision and a verified reference key',()=>{
  function check(answer){
    assert.ok(answer.title && answer.next && answer.body && answer.refs.length);
    for (const id of answer.refs) assert.equal(new URL(references[id][1]).protocol,'https:');
  }
  for(const rec of Object.keys(recordings)) for (const player of Object.keys(players)) check(playback(rec,player));
  for(const o of Object.keys(outputs)) for (const t of Object.keys(targets)) for (const s of ['game','tape']) check(route(s,o,t));
  for(const x of examples) check(playback(x.recording,x.player));
  for(const x of setups) check(route(x.source,x.output,x.target));
  assert.throws(()=>route('tape','__proto__','tv'),RangeError);
  assert.throws(()=>playback('unknown','constructor'),RangeError);
});
test('extra verified models work beyond the defaults without trusting their neighbours',()=>{
  const models={...players, imported:{label:'Example', plays:['hi8'],manual:'newRef'}};
  assert.equal(playback('hi8','imported',models).state,'go');
  assert.ok(playback('hi8','imported',models).refs.includes('newRef'));
  assert.equal(playback('digital8','imported',models).state,'stop');
  assert.equal(playback('hi8','digital8',models).state,'verify');
});

import {identify} from '../web/model.mjs';
test('size comparison keeps dimensions separate from playback and accepts reversed edges',()=>{
  assert.equal(identify(95,63)[0].name,identify(63,95)[0].name);
  assert.match(identify(95,63)[0].name,/Hi8/);
  assert.match(identify(55,92)[0].name,/VHS-C/);
  assert.match(identify(187,102)[0].name,/Full-size/);
  assert.match(identify(66,49)[0].name,/MiniDV/);
  assert.equal(identify(-1,55),null);
  assert.equal(identify(NaN,55),null);
  assert.deepEqual(identify(8,8),[]);
});
