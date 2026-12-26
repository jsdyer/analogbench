import test from 'node:test';
import assert from 'node:assert/strict';
import {profiles,displays,regions,examples,defaults,sources} from '../web/config.mjs';
import {findModels,route,signal,preset,share,alternate} from '../web/model.mjs';

const get=id=>profiles.find(p=>p.id===id);

test('all profiles, example paths and references are accounted for',()=>{
  assert.equal(new Set(profiles.map(p=>p.id)).size,profiles.length);
  assert.equal(new Set(profiles.map(p=>p.code)).size,profiles.length);
  for(const p of profiles){
    assert.ok(regions[p.region]&&p.name&&p.code&&p.socket&&p.clue);
    assert.match(p.id,/^[a-z0-9-]+$/);
    assert.ok(p.refs.length>=1);
    assert.ok(p.paths.every(key=>Object.hasOwn(displays,key)));
    assert.ok(!p.conditional||p.paths.includes(p.conditional));
    for(const k of p.refs){
      assert.equal(new URL(sources[k][1]).protocol,'https:');
    }
    assert.ok(p.refs.some(k=>!sources[k][1].includes('consolemods.org')));
    assert.deepEqual(findModels(p.code),[p]);
    assert.notEqual(alternate(p).id,p.id);
    for(const d of Object.keys(displays)){
      const answer=route(p,d);
      assert.ok(answer.steps.length>0&&answer.timing.length);
      assert.doesNotMatch(JSON.stringify(answer),/undefined|NaN/);
      if(answer.bench) {
        assert.equal(signal(p,answer.output),'direct');
        assert.match(answer.bench,/^https:\/\/coolcode.ca\/analogbench\/#mode=connect&source=game&output=(component|rf|svideo|composite)&target=hdmi$/);
      }
      assert.deepEqual(preset(share(p.id,d,alternate(p).id)),{model:p.id,display:d,compare:alternate(p).id});
    }
  }
  for(const [,p,d,q] of examples) assert.deepEqual(preset(share(p,d,q)),{model:p,display:d,compare:q});
  assert.deepEqual(preset(''),defaults);
});
test('the Digital AV socket determines the GameCube component path',()=>{
  for(const r of ['us','eu']){
    const rev1=route(get('gc-'+r+'-001'),'component');
    assert.equal(rev1.kind,'direct');
    assert.match(rev1.steps.join(' '),/DOL-010.*Digital AV Out.*stereo.*Analog AV Out/);
    const rev2=route(get('gc-'+r+'-101'),'component');
    assert.equal(rev2.kind,'absent');
    assert.match(rev2.steps.join(' '),/composite/);
  }
  assert.equal(signal(get('gc-us-001'),'rgb'),'absent');
  assert.equal(signal(get('gc-eu-001'),'rgb'),'direct');
  assert.equal(signal(get('gc-eu-001'),'svideo'),'absent');
  assert.equal(signal(get('gc-us-001'),'svideo'),'direct');
});
test('filter handles compressed codes, markets, physical clues and unavailable hardware',()=>{
  assert.deepEqual(findModels('DOL-101').map(p=>p.id),['gc-us-101','gc-eu-101']);
  assert.deepEqual(findModels('DOL 101','eu'),[get('gc-eu-101')]);
  assert.deepEqual(findModels('DOL001(USA)'),[get('gc-us-001')]);
  assert.deepEqual(findModels('mk1631'),[get('genesis-2')]);
  assert.deepEqual(findModels('front loader'),[get('nes-us')]);
  assert.deepEqual(findModels('geneSIS','eu'),[]);
  assert.deepEqual(findModels('99-no-such-code'),[]);
  assert.deepEqual(findModels('!!!'),[]);
});
test('revision and region exceptions survive a shared plug shape',()=>{
  assert.equal(signal(get('n64-eu'),'svideo'),'check');
  assert.equal(signal(get('n64-us'),'svideo'),'direct');
  assert.equal(route(get('n64-eu'),'hdmi').output,'composite');
  assert.equal(signal(get('snes-us-jr'),'rgb'),'absent');
  assert.equal(signal(get('snes-us'),'rgb'),'direct');
  assert.equal(signal(get('wii-201'),'component'),'absent');
  assert.equal(signal(get('wii-101'),'component'),'direct');
  assert.equal(signal(get('nes-top'),'composite'),'absent');
  assert.equal(signal(get('fc-av'),'composite'),'direct');
  assert.equal(route(get('nes-top'),'hdmi').output,'rf');
  assert.equal(route(get('ps3-a'),'hdmi').bench,null);
  assert.match(route(get('ps2-70001'),'component').steps.join(' '),/Y Cb\/Pb Cr\/Pr/);
});
test('untrusted fragment state cannot inject an unknown display or model',()=>{
  for(const hash of ['#model=constructor','#model=bad','#display=__proto__','#display=toString','#compare=<tag>'])
    assert.equal(preset(hash),null);
  assert.equal(preset('#model=gc-us-101').compare,'gc-us-001');
});
test('a privately added profile can be found, compared and bookmarked',()=>{
  const extra={...get('nes-us'),id:'review-test',code:'X-9901',name:'Example only'};
  const expanded=[...profiles,extra];
  assert.deepEqual(findModels('x9901','us',expanded),[extra]);
  assert.equal(preset('#model=review-test',expanded).model,extra.id);
  assert.equal(alternate(extra,expanded).id,'nes-us');
  assert.equal(route(extra,'composite').kind,'direct');
});

test('Saturn models have regional ten-pin leads and the PS3 can select RGB',()=>{
  const europe=get('saturn-mk-80200-50');
  assert.match(route(europe,'rgb').steps.join(' '),/Europe · PAL Sega Saturn/);
  assert.equal(signal(europe,'rf'),'absent');
  assert.equal(signal(get('saturn-hst-3220'),'svideo'),'direct');
  assert.match(route(get('ps3-a'),'rgb').steps.join(' '),/AV MULTI/);
});
