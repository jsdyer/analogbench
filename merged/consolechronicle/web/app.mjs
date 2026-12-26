import {defaults,profiles,sources,displays,examples,regions,reviewed} from './config.mjs';
import {findModels,route,verdicts,signal,regionLabel,label,preset,share,alternate} from './model.mjs';

const $=id=>document.getElementById(id);
const index=new Map(profiles.map(p=>[p.id,p]));
const node=(tag,content,cls)=>{
  const el=document.createElement(tag);
  if(content!==undefined) el.textContent=content;
  if(cls) el.className=cls;
  return el;
};
function option(p) {return new Option(label(p),p.id);}
const selected=()=>index.get($('model').value);
const target=()=>$('display').value;
const second=()=>index.get($('compare').value);
const short={direct:'Direct',check:'Check revision',absent:'No direct cable'};
$('region').append(new Option('All markets',''),...Object.entries(regions).map(([id,r])=>new Option(r,id)));
for(const [id,spec] of Object.entries(displays)){
  $('display').add(new Option(spec.name+' · '+spec.hint,id));
  const row=node('tr');
  const h=node('th');h.scope='row';
  const b=node('button',spec.name);
  b.type='button';
  b.dataset.signal=id;
  b.onclick=()=>{
    $('display').value=id;
    render();
    $('result-heading').tabIndex=-1;
    $('result-heading').focus();
  };
  h.append(b);
  row.append(h,node('td'),node('td'));
  $('rows').append(row);
}
$('examples').append(node('strong','Try'));
$('quick').onchange=()=>{
  if(!$('quick').value) return;
  const [,model,display,compare]=examples[Number($('quick').value)];
  load({model,display,compare});
  $('quick').value='';
  $('result').focus();
};
examples.forEach(([title,model,display,compare],i)=>{
  $('quick').add(new Option(title,String(i)));
  const b=node('button',title);
  b.type='button';
  b.onclick=()=>load({model,display,compare});
  $('examples').append(b);
});
function setupList(id){
  const results=findModels($('search').value,$('region').value);
  const m=$('model');
  m.replaceChildren(...results.map(option));
  const chosen=results.find(p=>p.id===id) || (results.length===1?results[0]:null);
  if (!chosen) {
    m.add(new Option(results.length?'Choose a matching model':'No matches',''),0);
    m.value='';
  } else m.value=chosen.id;
  m.disabled=!results.length;
  $('count').textContent=results.length+' of '+profiles.length+' profiles'+(results.length===1?' · one match':'');
  $('empty-title').textContent=results.length?'Choose a model and region':'No matching console';
  $('empty-message').textContent=results.length?
    'Several versions match. Check the full label and select yours to see the cable options.':
    'Try a family name or a shorter model code. Only reviewed models are listed.';
  return chosen;
}
function configureCompare(id){
  const p=selected();
  if(!p) return;
  const sel=$('compare');
  sel.replaceChildren(...profiles.filter(r=>r!==p).map(option));
  sel.value=id && index.get(id)!==p?id:alternate(p).id;
}
function load(data){
  $('warning').hidden=!!data;
  if(!data) $('warning').textContent='Unrecognized setup link. Showing the original example.';
  const {model,display,compare}=data??defaults;
  $('search').value=$('region').value='';
  setupList(model);
  $('display').value=display;
  configureCompare(compare);
  render();
}
function modelTitle(id,p){
  $(id).replaceChildren(node('strong',p.code),node('span',p.name),node('small',regionLabel(p)));
}
function matrix(p,q,id){
  modelTitle('left',p);
  modelTitle('right',q);
  for(const row of $('rows').rows){
    const b=row.querySelector('button'), key=b.dataset.signal;
    b.setAttribute('aria-pressed',String(id===key));
    [p,q].forEach((model,i)=>{
      const state=signal(model,key);
      row.cells[i+1].textContent=short[state];
      row.cells[i+1].className=state;
    });
  }
  const d=displays[id].name;
  const secondState=signal(q,id);
  const prefix=secondState===signal(p,id)?'Same cable status for '+d+'. ':d+' differs between these versions. ';
  $('difference').textContent=prefix+q.code+' · '+q.socket+'. '+q.clue;
}
function refs(p){
  const group=node('div');
  const ul=node('ul');
  group.append(node('h3',label(p)),ul);
  for(const s of p.refs){
    const [description,url]=sources[s];
    const li=node('li'),a=node('a',description);
    a.href=url;
    a.rel='noreferrer';
    li.append(a);ul.append(li);
  }
  return group;
}
function sockets(p,id,kind){
  const d=displays[id];
  $('port').textContent='TV · '+d.port;
  const mono=p.mono&&id==='composite'&&kind==='direct';
  const pins=mono?['Video','Mono']:d.pins;
  $('pins').replaceChildren(...pins.map(name=>{
    const item=node('div');
    const socket=node('i');
    socket.dataset.plug=name;
    item.append(socket,node('span',name));
    return item;
  }));
}
function render(){
  const p=selected(),q=second(),id=target();
  $('empty').hidden=!!p;
  $('jump').hidden=!p;
  document.querySelector('a[href="#matrix"]').hidden=!p;
  $('result').hidden=$('matrix').hidden=$('links').hidden=!p;
  if(!p) return;
  const {kind,steps,timing,bench,output}=route(p,id);
  $('result').dataset.kind=kind;
  $('selected').textContent=p.name+' · '+regionLabel(p);
  $('ticket').textContent=p.code;
  $('verdict').textContent=verdicts[kind];
  $('clue').replaceChildren(node('strong',p.socket+'. '),p.clue);
  $('route').replaceChildren(...steps.map(s=>node('li',s)));
  $('timing').textContent=timing;
  sockets(p,id,kind);
  matrix(p,q,id);
  $('bookmark').href=share(p.id,id,q.id);
  $('print-link').textContent=displays[id].name+' · '+$('bookmark').href;
  $('references').replaceChildren(refs(p),refs(q));
  $('edition').textContent='Reviewed '+reviewed+' · '+profiles.length+' model and market profiles. If a wiki asks for browser verification, try the first reference in its column.';
  $('bench-link').parentElement.hidden=!bench;
  if(bench){
    $('bench-link').href='../'+new URL(bench).hash;
    $('bench-link').textContent='Plan '+displays[output].name+' to HDMI in Analog Bench →';
  }
}
function filter(){
  $('warning').hidden=true;
  setupList();
  configureCompare();
  render();
}
$('search').oninput=filter;
$('region').onchange=filter;
$('model').onchange=()=>{
  configureCompare();
  render();
};
$('clear').onclick=$('reset').onclick=()=>{
  const model=selected()?.id??defaults.model;
  load({model,display:target(),compare:second()?.id});
  $('search').focus();
};
$('display').onchange=$('compare').onchange=render;
$('swap').onclick=()=>{
  load({model:second().id,display:target(),compare:selected().id});
  $('result-heading').tabIndex=-1;
  $('result-heading').focus();
};
$('print').onclick=()=>window.print();
function openHash(){
  if(!location.hash||location.hash.startsWith('#model=')) load(preset(location.hash));
}
addEventListener('hashchange',openHash);
load(location.hash.startsWith('#model=')?preset(location.hash):defaults);
