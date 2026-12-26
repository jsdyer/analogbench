import {profiles, regions, displays, defaults} from './config.mjs';

export const regionLabel = p => regions[p.region]+' · '+(['us','jp'].includes(p.region)?'NTSC':'PAL');
export const label = p => p.code+' · '+p.name;
export function signal(p, target) {
  if (!p.paths.includes(target)) return 'absent';
  return p.conditional===target ? 'check':'direct';
}
export const verdicts = {direct:'Direct cable', check:'Check revision', absent:'No direct cable'};

function compact(s) {
  return s.toLowerCase().replace(/[^a-z0-9]/g,'');
}

// A full model code wins over a substring. A code without a market suffix may
// intentionally match several profiles, e.g. DOL-001 (USA) and DOL-001 (EUR).
export function findModels(text='',region='',rows=profiles) {
  const list=rows.filter(r=>!region||r.region===region);
  const query=compact(text);
  if (!query) return text.trim()?[]:list;
  const exact=list.filter(p=>compact(p.code)===query);
  if (exact.length) return exact;
  const words=text.trim().split(/\s+/).map(compact).filter(Boolean);
  return list.filter(p=>{
    const keys=[p.code,p.name,p.family,p.keywords||'',regionLabel(p),p.socket,p.clue].map(compact);
    return words.every(word=>keys.some(key=>key.includes(word)));
  });
}
export function preset(hash, rows=profiles) {
  const params=new URLSearchParams(hash.replace(/^#/,''));
  const get=(key)=>params.get(key)??defaults[key];
  const model=rows.find(p=>p.id===get('model'));
  const display=get('display');
  const compare=rows.find(p=>p.id===get('compare'));
  if (!model||!Object.hasOwn(displays,display)||!compare) return null;
  return {model:model.id,display,compare:compare.id===model.id?alternate(model,rows).id:compare.id};
}
export function alternate(p,rows=profiles) {
  return rows.find(r=>r.id!==p.id&&r.family===p.family&&r.region===p.region)||
    rows.find(r=>r.id!==p.id&&r.family===p.family)||rows.find(r=>r.id!==p.id);
}
export function share(model,display,compare) {
  return '#'+new URLSearchParams({model,display,compare});
}
function cable(p) {
  const format=regionLabel(p);
  switch (p.family) {
    case 'GameCube': return format+' GameCube';
    case 'Nintendo 64': return format+' Nintendo 64';
    case 'Wii U':
    case 'Wii': return 'Wii';
    case 'Saturn': return format+' Sega Saturn';
    case 'Sega': return p.name+' ('+p.socket+')';
    case 'Super Nintendo':return format+' '+p.name;
    case 'NES':return p.id==='fc-av'?'AV Famicom Multi Out':'RCA';
    default:return p.family+' AV Multi Out';
  }
}
function direct(p,display) {
  const plug=cable(p);
  switch (display) {
    case 'component': {
      if (p.digital) return [
        'Use a DOL-010 component cable from Digital AV Out for the picture. Its plug contains a converter.',
        'Connect the stereo AV cable to Analog AV Out. Use white and red for sound and leave yellow unplugged.',
        'Match green Y, blue Pb and red Pr. Progressive scan also depends on the game and region.'];
      return [
        'Connect a '+plug+' component cable. Match green Y, blue Pb and red Pr.',
        'Pair the second red plug with white for stereo sound on the same input.',
        p.family==='PlayStation 2'?'For Component Video Out choose Y Cb/Pb Cr/Pr.':'Select the component input. Enable progressive scan only when both TV and software support it.'];
    }
    case 'composite':
      return [
        p.id==='nes-us'?'Run a yellow RCA lead from the side video jack to Video In.':'Use a '+plug+' composite AV cable. Connect yellow to Video In.',
        p.mono?'Send the single audio feed to the TV’s L/Mono input.':(p.dualMono?'Both audio leads carry mono.':'Use white for left and red for right audio.')+' Match the audio jacks to the same input.',
        'Use a green socket for yellow only when the TV manual confirms a shared Video/Y input.'];
    case 'svideo':return [
      'Match a '+plug+' S-Video cable to the console. Use the round four-pin plug for video.',
      'Connect white and red for stereo sound. Select S-Video on the TV.'];
    case 'rgb':return [
      'Use a '+plug+' RGB SCART cable wired for this model and market.'+(p.family==='GameCube'?' Look for the European DOL-013.':''),
      'Check that this TV socket accepts RGB. Composite through a SCART adapter is still composite. Japanese JP-21 has a different pinout.',
      p.family==='PlayStation 3'?'Choose AV MULTI / SCART, RGB and standard definition for a compatible TV. Disc video playback may be restricted.':
      p.family==='PlayStation 2'?'Choose RGB in Component Video Out. Stay in standard definition for a normal RGB SCART TV.':'The SCART plug carries sound as well.'+(p.mono?' The rear audio signal here is mono.':'')];
    case 'hdmi':return [
      'Run an HDMI cable from HDMI Out to the same numbered HDMI input selected on the TV.',
      'Choose HDMI in the console’s TV or display settings. Sound travels over the same cable.'];
    case 'rf':return [
      'Use a matching RF switch or cable from the RF socket to the TV antenna input.',
      'Select the analogue tuner and tune to the console’s channel. Check the local TV standard. A digital-only antenna tuner will not work.'];
    default:throw Error('Unknown display input');
  }
}
function fallback(p,display) {
  const family=p.family;
  const has=s=>signal(p,s)==='direct';
  const basic=has('composite')?'composite':'rf';
  const best=['component','svideo','composite','rf'].find(has);
  if(display==='hdmi') {
    if(p.digital) return ['The Digital AV Out port is proprietary. Look for a GameCube HDMI adapter specifically for the DOL-001 digital port.',
      'Another option is a compatible scaler between the console’s component or composite cable and HDMI.'];
    if(basic==='rf')return ['An HDMI TV needs an analogue RF tuner or demodulator first. Feed its composite output into an HDMI scaler with matching audio.'];
    return ['Use a '+displays[best].name+' cable from this model into a compatible video scaler, then HDMI to the TV.',
      'Check the scaler’s input timings, region and audio path. A passive cable cannot convert analogue video to HDMI.'];
  }
  if(basic==='rf')return ['This version sends RF only. Use a matching analogue tuner or demodulator for composite video and sound.',
    'If the TV lacks a composite input, a second conversion may be necessary.'];
  if(display==='rf')return ['Use a model-compatible RF modulator or feed composite video and sound to an external modulator.',
    'Check that the TV can tune that analogue broadcast standard.'];
  if(display==='component'&&has('rgb'))return [
    'The console offers RGB. An active RGB-to-component transcoder matched to this model can translate it into YPbPr.',
    'The transcoder may keep the original low-resolution signal. If available, the TV’s composite input is a simpler path.'];
  return [
    family==='GameCube'&&display==='component'?'This revision lacks Digital AV Out. The original DOL-010 component plug has nowhere to connect.':
    'The stock '+p.code+' does not provide '+displays[display].name+' through the reviewed connections.',
    'Try the TV’s composite input with a matching AV cable. If the TV only takes '+displays[display].name+', check for an active converter that accepts this console’s signal.'];
}
export function route(p,display) {
  const kind=signal(p,display);
  const steps=kind==='direct'?direct(p,display):kind==='check'?
    ['Some PAL Nintendo 64 revisions omit S-Video. The NUS-001 label alone is inconclusive.',
      'Confirm support before buying a PAL-specific S-Video cable. A PAL composite cable is the fallback.']:fallback(p,display);
  const format=['us','jp'].includes(p.region)?'NTSC':'PAL';
  let timing=display==='hdmi'&&kind==='direct'?'Choose a resolution the TV accepts.':
    p.era==='hd'?'Check which resolutions the selected TV input accepts.':
    p.era==='sd'?'Confirm standard-definition support first. Some sets accept only HD through component.':
    'Check for '+(format==='PAL'?'288p / 50 Hz':'240p / 60 Hz')+' support. A TV can have the right socket and still reject older signals.';
  if(display==='rf') timing='Match the tuner to the specific country and channel. NTSC or PAL alone does not establish RF compatibility.';
  const output=kind==='direct'&&['component','svideo','composite','rf'].includes(display)?display:
    ['component','svideo','composite','rf'].find(s=>signal(p,s)==='direct');
  const bench=kind==='direct'&&display==='hdmi'?null:
    'https://coolcode.ca/analogbench/#mode=connect&source=game&output='+output+'&target=hdmi';
  return {kind,steps,timing,bench,output};
}
