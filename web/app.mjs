import {recordings,players,outputs,targets,examples,setups,references,reviewed,shells,toleranceMm} from './config.mjs';
import {playback,route,identify} from './model.mjs';

const el = id => document.getElementById(id);
const node = (tag,text) => {
  const n = document.createElement(tag);
  n.textContent = text;
  return n;
};
const button = (text,action) => {
  const b = node('button',text);
  b.type='button';
  b.addEventListener('click',action);
  return b;
};
function reference(id) {
  const [title,url] = references[id];
  const a = node('a',title);
  a.href = url;
  return a;
}
function options(id, items) {
  const groups = new Map();
  const select = el(id);
  select.replaceChildren();
  for (const [key,item] of Object.entries(items)) {
    if (item.group && !groups.has(item.group)) {
      const group=document.createElement('optgroup');
      group.label=item.group;
      groups.set(item.group,group);
      select.append(group);
    }
    const parent = groups.get(item.group) || select;
    parent.append(new Option(item.label || item, key));
  }
}
function choose(id, value) {
  if ([...el(id).options].some(o=>o.value===value)) el(id).value=value;
}
function setValues(ids,preset) {
  for(const id of ids) choose(id,preset[id]);
}
const tapeFields=['recording','player'];
const wireFields=['source','output','target'];
let wires=false;
function openMode(showWires) {
  wires=showWires;
  el('tape-panel').hidden=wires;
  el('cable-panel').hidden=!wires;
  el('connect').setAttribute('aria-pressed', String(wires));
  el('tapes').setAttribute('aria-pressed', String(!wires));
  refresh();
}
function status(kind,answer) {
  el(kind+'-screen').dataset.state=answer.state;
  const flag = kind==='tape' ?
    {go:'Playback match',verify:'Check before playing', stop:'Playback mismatch'} :
    {go:'Direct signal',verify:'Equipment check',stop:'Signal mismatch'};
  el(kind+'-flag').textContent=flag[answer.state];
  el(kind+'-refs').replaceChildren(...[...new Set(answer.refs)].map(reference));
}
function tapeResult() {
  const recording=el('recording').value;
  const player=el('player').value;
  const answer=playback(recording,player);
  status('tape',answer);
  el('verdict').textContent=answer.title;
  el('reason').textContent=answer.body;
  el('tip').textContent=answer.next;
  const controls=el('alternatives');
  controls.replaceChildren();
  const compatible = Object.entries(players).filter(([key,p])=>
    key!==player && p.plays?.includes(recording) && !(recordings[recording].super && p.sqpb));
  if ((answer.state==='stop' || !players[player].plays || players[player].verify?.includes(recording)) && compatible.length) {
    const [key,unit]=compatible[0];
    controls.append(button('Try '+unit.label+' →',()=>{
      choose('player',key);
      refresh();
      el('player').focus();
    }));
  } else if (players[player].plays?.includes(recording)) {
    controls.append(button('Plan a TV or computer connection →',()=>{
      setValues(wireFields,{source:'tape',output:'unknown',target:'computer'});
      openMode(true);
      el('output').focus();
    }));
  } else {
    controls.append(node('a','Find a camera manual →'));
    controls.firstChild.href='https://coolcode.ca/manualshelf/';
  }
}
function wireResult() {
  const source=el('source').value;
  const output=el('output').value;
  const target=el('target').value;
  el('console-example').hidden=source!=='game';
  const answer=route(source,output,target);
  status('wire',answer);
  el('route-title').textContent=answer.title;
  el('directions').textContent=answer.body;
  el('check').textContent=answer.next;
  el('path').replaceChildren(...answer.steps.map(s=>node('li',s)));
  const signal=outputs[output];
  el('port-name').textContent=signal.ports.length?signal.short+' output guide':'Find the connector';
  el('identification').textContent=signal.explain;
  el('diagram').replaceChildren(...signal.ports.map(([label,type])=>{
    const port=node('span',label);
    port.className=type;
    return port;
  }));
}
function refresh() {
  el('message').textContent='';
  el('fallback').hidden=true;
  if(wires) wireResult();
  else tapeResult();
}
function load() {
  const params = new URLSearchParams(location.hash.slice(1));
  setValues(tapeFields,examples[0]);
  setValues(wireFields,setups[0]);
  const connection=params.get('mode')==='connect';
  setValues(connection?wireFields:tapeFields,Object.fromEntries(params));
  openMode(connection);
}
options('recording',recordings);
options('player',players);
options('output',outputs);
options('target',targets);
el('reviewed').dateTime=reviewed;
el('reviewed').textContent=new Date(reviewed+'T00:00:00Z').toLocaleDateString('en-GB',{dateStyle:'long',timeZone:'UTC'});
for(const item of examples) {
  el('tape-examples').append(button(item.label,()=>{
    setValues(tapeFields,item);
    refresh();
  }));
}
for(const item of setups) {
  el('wire-examples').append(button(item.label,()=>{
    setValues(wireFields,item);
    refresh();
  }));
}
for(const id of [...tapeFields,...wireFields]) el(id).addEventListener('change',refresh);
el('reference-list').replaceChildren(...Object.keys(references).map(id=>{
  const item=document.createElement('li');
  item.append(reference(id));
  return item;
}));
el('tapes').addEventListener('click',()=>openMode(false));
el('connect').addEventListener('click',()=>openMode(true));
el('print').addEventListener('click',()=>window.print());
el('copy').addEventListener('click',async()=>{
  const url=new URL(location.pathname,location.origin);
  const params=new URLSearchParams({mode:wires?'connect':'tapes'});
  for (const id of wires?wireFields:tapeFields) params.set(id,el(id).value);
  url.hash=params.toString();
  try {
    await navigator.clipboard.writeText(url.href);
    el('message').textContent='Setup link copied.';
  } catch {
    const field=el('fallback');
    field.value=url.href;
    field.hidden=false;
    field.select();
    el('message').textContent='Copy the selected link.';
  }
});
window.addEventListener('hashchange',()=>{
  if(location.hash.startsWith('#mode=')) load();
  if(location.hash==='#sizes') showSizes();
  if(location.hash==='#sources') el('sources').open=true;
});
el('sources').open = location.hash==='#sources';
load();

// On a phone, show the answer directly after the controls and keep examples below.
const compact=window.matchMedia('(max-width:740px)');
function positionExamples() {
  for (const panel of document.querySelectorAll('.work')) {
    const container=compact.matches?panel:panel.querySelector('.inputs');
    container.append(panel.querySelector('.examples'));
  }
}
compact.addEventListener('change',positionExamples);
positionExamples();

function showSizes() {
  if(wires) openMode(false);
  el('sizes').open=true;
  el('first').focus();
}
function sizeResult() {
  const matches=identify(el('first').valueAsNumber,el('second').valueAsNumber);
  const prompt='Enter two positive measurements. The guide allows ±'+toleranceMm+' mm per edge.';
  const answer=!matches?prompt:matches.length?
    'Possible shell family · '+matches.map(m=>m.name).join(' / ')+'. Check the original camera before selecting the recording format.':
    'No close size match in this guide. Check your measurements or consult a transfer specialist.';
  el('size-match').textContent=answer;
  el('shells').replaceChildren(...shells.map(s=>{
    const item=node('li',s.name+' · '+s.dimensions.join(' × ')+' mm · ');
    item.classList.toggle('match',matches?.includes(s)??false);
    item.append(reference(s.ref));
    return item;
  }));
}
el('measure').addEventListener('click',e=>{e.preventDefault();showSizes()});
for (const id of ['first','second']) el(id).addEventListener('input',sizeResult);
sizeResult();
if(location.hash==='#sizes') showSizes();
