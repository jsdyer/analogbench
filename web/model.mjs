import {recordings, players, outputs, targets, shells, toleranceMm} from './config.mjs';

export function playback(recording, player, machines=players) {
  const tape = recordings[recording];
  const unit = machines[player];
  if (!Object.hasOwn(recordings, recording) || !Object.hasOwn(machines, player)) {
    throw new RangeError('Unknown playback option');
  }
  const source = tape.family==='vhs' ? 'cci' : 'sony';
  const refs = unit.manual ? [source,unit.manual] : [source];
  if (tape.compact) refs.push('adapter');

  function result(state, title, body, next) {
    return {state,title,body,next,refs};
  }
  if (tape.family==='unknown') {
    refs.push('cci','digital');
    return result('verify','Identify the recording first',
      'Look for the model of the original camera, a tape log or a handwritten label. A Hi8 shell could hold a Digital8 recording.',
      'Photograph the cassette and its markings before asking a transfer service. Avoid testing an irreplaceable tape in an unfamiliar deck.');
  }
  if (!unit.plays) {
    return result('verify','What to look for',tape.use,
      'Before buying a used player, ask for a playback demonstration with the same format, TV standard and speed.');
  }
  if (unit.verify?.includes(recording)) {
    refs.push('exceptions');
    return result('verify','Check the exact Digital8 model',
      'Some Digital8 units read analogue recordings. Find explicit '+tape.label+' playback in the manual for the full model number, including any suffix.',
      'A model missing from Sony’s exception list still needs a check. '+tape.use);
  }
  if (unit.exception) refs.push('exceptions');
  if (unit.full || unit.plays.includes('vhsc')) refs.push('cci');
  else refs.push('sony');
  if (!unit.plays.includes(recording)) {
    const eightInVhs = tape.family==='eight' && unit.full;
    if (eightInVhs) refs.push('eight');
    const reason = eightInVhs
      ? 'An 8 mm cassette cannot be adapted to play in a VHS deck. A VHS-C adapter only fits the compact VHS family.'
      : unit.exception
        ? 'The '+unit.label+' plays Digital8 recordings only. An 8 mm cassette can fit even when the recording is incompatible.'
        : 'The '+unit.label+' supports '+unit.plays.map(id=>recordings[id].short||recordings[id].label).join(' and ')+'.';
    return result('stop','This player can’t read '+(tape.short || tape.label),reason,tape.use);
  }
  const needsAdapter = unit.full && tape.compact;
  const quasi = tape.super && unit.sqpb;
  if (quasi) refs.push('sqpb');
  const name = tape.short || tape.label;
  let note = 'The '+unit.label+' supports '+name+' playback.';
  if (needsAdapter) note = 'Use a cassette adapter rated for '+name+' in the full-size deck. It changes the shell size and leaves the recording format intact.';
  if (quasi) note += ' SQPB plays compatible SP recordings at VHS resolution. Use an S-VHS deck for full quality.';
  const status = needsAdapter ? 'Use a cassette adapter' : quasi ? 'Limited playback with SQPB' : 'The format matches';
  return result(needsAdapter || quasi ? 'verify' : 'go',status,note,
    'Check the original TV standard (NTSC or PAL) and recording speed in the manual. Test the player first with a replaceable tape.');
}

export function route(source, output, target) {
  if (!['game','tape'].includes(source) || !Object.hasOwn(outputs,output) || !Object.hasOwn(targets,target)) {
    throw new RangeError('Unknown connection option');
  }
  const signal=outputs[output];
  const refs=[...signal.evidence];
  const steps=[signal.short+' out'];
  const gaming=source==='game';
  const destination = targets[target].split(' · ')[1];
  const format = gaming
    ? 'For games, check the actual signal, including 240p or 480i on older systems. Look for low delay and test the controls.'
    : 'Check support for the source’s NTSC or PAL standard. Test a short section with movement and sound before a long session.';
  function result(state,title,body,caution=format){
    return {state,title,body,next:caution,steps,refs:[...new Set(refs)]};
  }
  if (output==='unknown' || (gaming && output==='dv')) {
    steps.length=0;
    return result('verify','Find the output label',gaming ? 'Check which video signal your exact console, region and cable supply. A single console socket can support different cables.' : signal.explain,
      'Choose the signal at the end of the cable. Match the printed labels before relying on colours.');
  }
  if (output==='dv') {
    if (target==='computer') {
      steps.push('IEEE 1394 interface','DV capture software');
      return result('go','Transfer the DV stream',
        'Use a working FireWire interface with a compatible driver, cable and DV capture application. A simple plug adapter cannot turn USB into FireWire.',
        'Check operating system support before buying equipment. Without a supported DV path, check for a separate analogue A/V output.');
    }
    steps.length=0;
    return result('verify','Look for a separate A/V output',
      'A DV port won’t feed that TV input directly. Pick the camera’s analogue output here if available.',
      'Another option is to capture the DV stream on a compatible computer first, then play the file on a supported display.');
  }
  if (output===target) {
    steps.push(destination+' in');
    const rf=output==='rf';
    return result('go',rf?'Tune the TV to the same channel':'Connect the matching inputs',rf
      ? 'Run coax to the analogue antenna input. Select the same local channel on both devices, often 3 or 4 in North America. A digital-only tuner cannot decode this signal.'
      : 'Use the '+signal.short+' output and the TV input with the same label. Connect sound to that input group, then select it on the TV.');
  }
  const demod = output==='rf';
  const decoded = demod ? 'composite' : output;
  const line = outputs[decoded].short;
  let lead='';
  if (demod) {
    refs.push('demod');
    steps.push('Analogue tuner','Composite + audio');
    lead='Use an analogue tuner or RF demodulator for the correct channel and TV system. Take its composite video and audio outputs. ';
    if (target==='composite') {
      steps.push('TV A/V in');
      return result('verify','Decode RF before the TV',lead+'Connect these to the matching TV input.');
    }
  }
  if (target==='computer') {
    refs.push(decoded==='component'?'board':'capture');
    steps.push(line+' capture device','Computer');
    return result('verify','Use a capture device',lead+'Choose a capture input that accepts '+line+' and analogue audio at the source resolution. Connect it to the computer and select that input in the recording software.',
      format+' Confirm driver support for your operating system.');
  }
  if (target==='hdmi') {
    refs.push('conversion');
    steps.push(line+' to HDMI','TV HDMI in');
    return result('verify','Use an active HDMI converter',lead+'Choose a powered processor with '+line+' input, audio input and HDMI output. Match the conversion direction. A passive cable cannot digitize the picture.');
  }
  if (target==='rf' && ['composite','svideo'].includes(output)) {
    refs.push('mod','rf');
    steps.push('RF modulator','Analogue tuner');
    return result('verify','Add an RF modulator',
      'Feed '+line+' video and audio to a matching modulator. Connect its RF output to the TV and match the channel. Check the analogue TV system and region on both devices.');
  }
  if (decoded==='composite' && target==='component') {
    refs.push('shared');
    steps.push('Check Y / VIDEO');
    return result('verify','Check for a shared video input',lead+'If the TV accepts composite on its green Y / VIDEO input, connect yellow there, add audio and select AV mode. A dedicated component input needs conversion.');
  }
  steps.push('Different signals', destination+' in');
  return result('stop','No direct connection',lead+'Check for another matching output or input first. Otherwise verify a converter that explicitly accepts '+line+' and produces '+destination+'. Connector shape alone cannot confirm a match.');
}

export function identify(first,second,reference=shells) {
  if (![first,second].every(n=>Number.isFinite(n)&&n>0)) return null;
  const width=Math.max(first,second);
  const height=Math.min(first,second);
  return reference.filter(({dimensions:[x,y]})=>
    Math.abs(width-x)<=toleranceMm && Math.abs(height-y)<=toleranceMm);
}
