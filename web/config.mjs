// Hand-reviewed reference. The date records our review, not a publisher update.
export const reviewed = '2026-12-18';

export const references = {
  size8: ['Museum of Obsolete Media · Video8', 'https://obsoletemedia.org/video8/'],
  sizeDV: ['Museum of Obsolete Media · MiniDV', 'https://obsoletemedia.org/minidv/'],
  digital: ['Museum of Obsolete Media · Digital8', 'https://obsoletemedia.org/digital8/'],
  sony: ['Sony · camcorder formats', 'https://www.sony.com/electronics/support/camcorders-tape-camcorders/dcr-trv120/articles/00032341'],
  exceptions: ['Sony · Digital8 exceptions', 'https://www.sony.com/electronics/support/cameras-camcorders-camcorders-and-video-cameras/articles/00026519'],
  eight: ['Sony · 8 mm and VHS', 'https://www.sony.com/electronics/support/home-video-other-home-video-products/sl-20/articles/00025327'],
  cci: ['Canadian Conservation Institute · VHS', 'https://www.canada.ca/en/conservation-institute/services/conservation-preservation-publications/technical-bulletins/digitization-vhs-video-tapes.html'],
  adapter: ['JVC · cassette adapter, p. 16', 'https://resources.jvc.com/Resources/00/00/98/LYT0880-001A.pdf#page=16'],
  sqpb: ['JVC · SQPB limits', 'https://support.jvc.com/consumer/products/glossary.jsp?gId=28'],
  av: ['Nintendo · composite A/V', 'https://en-americas-support.nintendo.com/app/answers/detail/a_id/2732/p/172'],
  shared: ['Nintendo · shared inputs', 'https://en-americas-support.nintendo.com/app/answers/detail/a_id/3008/p/604/c/904'],
  component: ['Nintendo · component wiring', 'https://en-americas-support.nintendo.com/app/answers/detail/a_id/2737'],
  conversion: ['RetroTINK · scaler specifications', 'https://www.retrotink.com/shop/retrotink-5x-pro'],
  capture: ['Elgato · analogue capture inputs', 'https://help.elgato.com/hc/en-us/articles/360028232171-What-Audio-and-Video-Sources-Can-Elgato-Video-Capture-Use'],
  dv: ['Sony · DV transfer', 'https://www.sony.com/electronics/support/camcorders-and-video-cameras-tape-camcorders/dcr-pc115/articles/00028223'],
  rf: ['Sony · channel selection', 'https://www.sony.com/electronics/support/televisions-projectors/kv-35s26/articles/00025587'],
  svideo: ['Sony · S-Video to a TV', 'https://www.sony.com/electronics/support/camcorders-and-video-cameras-tape-camcorders/ccd-trv36/articles/00024389'],
  board: ['Blackmagic · capture card inputs', 'https://www.blackmagicdesign.com/products/intensitypro4k/techspecs'],
  mod: ['RCA · modulator manual (PDF)', 'https://www.rcaantennas.net/docs/common/CRF910/CRF910_OM.pdf#page=1'],
  demod: ['Toner · RF to composite', 'https://www.tonercable.com/product/69455/'],
};

export const recordings = {
  hi8: {label:'Hi8', family:'eight', use:'Try a Hi8 camcorder or a Digital8 model with confirmed Hi8 playback.'},
  video8: {label:'Video8', family:'eight', use:'Try a standard 8 mm or Hi8 camcorder.'},
  digital8: {label:'Digital8', family:'eight', use:'Choose a Digital8 camcorder or deck.'},
  minidv: {label:'MiniDV (DV recording)', short:'MiniDV', family:'dv', use:'Choose a MiniDV player that supports the recorded DV mode. HDV recordings need HDV playback.'},
  vhs: {label:'VHS', family:'vhs', use:'Choose a VHS or S-VHS deck that supports the original speed.'},
  vhsc: {label:'VHS-C', family:'vhs', compact:true, use:'Use a VHS-C camcorder, or a full-size VHS deck with a compatible cassette adapter.'},
  svhs: {label:'S-VHS', family:'vhs', super:true, use:'Use an S-VHS deck for full playback. Some VHS models offer lower-resolution SQPB playback.'},
  svhsc: {label:'S-VHS-C', family:'vhs', compact:true, super:true, use:'Use an S-VHS-C camcorder, or an S-VHS deck with a compatible compact cassette adapter.'},
  unknown: {label:'Unknown recording', family:'unknown'}
};

// Exact exceptions in Sony article 00026520. No inference from neighbouring model numbers.
const sonyModels=['280','130','140','250','260','265'];
export const players = {
  find: {label:'Help me choose a player', group:'Start here'},
  hi8: {label:'Hi8 camcorder', group:'8 mm', plays:['hi8','video8']},
  video8: {label:'Video8 camcorder', group:'8 mm', plays:['video8']},
  digital8: {label:'Digital8 · other model', group:'8 mm', plays:['digital8'], verify:['hi8','video8']},
  ...Object.fromEntries(sonyModels.map(n=>['trv'+n, {
    label:'Sony DCR-TRV'+n, group:'Sony Digital8 models', plays:['digital8'], exception:true
  }])),
  minidv: {label:'MiniDV camcorder', group:'DV', plays:['minidv']},
  vhs: {label:'Standard VHS VCR', group:'VHS family', plays:['vhs','vhsc'], full:true},
  sqpb: {label:'VHS VCR with SQPB', group:'VHS family', plays:['vhs','vhsc','svhs','svhsc'], full:true, sqpb:true},
  svhs: {label:'S-VHS VCR', group:'VHS family', plays:['vhs','vhsc','svhs','svhsc'], full:true},
  vhsc: {label:'VHS-C camcorder', group:'VHS family', plays:['vhsc']},
  svhsc: {label:'S-VHS-C camcorder', group:'VHS family', plays:['vhsc','svhsc']}
};

export const examples = [
  {label:'Hi8 on a Sony', recording:'hi8', player:'trv280'},
  {label:'VHS-C adapter', recording:'vhsc', player:'vhs'},
  {label:'MiniDV playback', recording:'minidv', player:'minidv'},
  {label:'S-VHS on VHS', recording:'svhs', player:'sqpb'}
];

export const outputs = {
  composite: {
    label:'Composite · yellow RCA', short:'Composite',
    ports:[['VIDEO','yellow'],['L','white'],['R','red']],
    explain:'Use yellow for video and white and red for left and right audio. A green jack can take yellow only if the TV also labels it VIDEO or its manual confirms a shared input.',
    evidence:['av','shared']
  },
  svideo: {
    label:'S-Video · 4-pin', short:'S-Video',
    ports:[['S-VIDEO','din'],['L','white'],['R','red']],
    explain:'The round four-pin socket carries the picture. Run white and red audio beside it. Use the matching audio inputs for that S-Video channel.',
    evidence:['svideo']
  },
  component: {
    label:'Component · Y Pb Pr', short:'Component',
    ports:[['Y','green'],['Pb','blue'],['Pr','red'],['L','white'],['R','red']],
    explain:'Green Y, blue Pb and red Pr carry the picture. The other red plug is right audio, paired with white left audio. Check the labels if the two reds look alike.',
    evidence:['component']
  },
  rf: {
    label:'RF · coaxial antenna', short:'RF',
    ports:[['RF OUT','coax']],
    explain:'A modulated RF output puts sound and video on one TV channel. Check for a channel switch. A coaxial pass-through may only relay the incoming antenna feed.',
    evidence:['rf']
  },
  dv: {
    label:'DV · i.LINK / FireWire', short:'DV',
    ports:[['DV OUT','dv']],
    explain:'Look for a DV, i.LINK or IEEE 1394 port. Check the pin counts at both ends and whether your camera sends this recording in DV mode. The drawing shows a four-pin example.',
    evidence:['dv']
  },
  unknown:{
    label:'I’m not sure', short:'Unknown', ports:[],
    explain:'Find a label marked OUT on the player. If you see a proprietary socket, check the manual for its breakout cable and identify the signal at the other end.',
    evidence:['av','sony']
  }
};

export const targets = {
  hdmi:'TV or monitor · HDMI',
  computer:'Computer · capture',
  composite:'TV or CRT · composite',
  svideo:'TV or CRT · S-Video',
  component:'TV or CRT · component',
  rf:'TV or CRT · analogue tuner'
};

export const setups = [
  {label:'Console to HDMI', source:'game', output:'composite', target:'hdmi'},
  {label:'VCR to computer', source:'tape', output:'svideo', target:'computer'},
  {label:'RF to CRT', source:'game', output:'rf', target:'rf'},
  {label:'DV to computer', source:'tape', output:'dv', target:'computer'}
];

// Approximate outside dimensions of a bare cassette in mm. This is a
// comparison aid, never a recording format detector.
export const shells = [
  {name:'Full-size VHS or S-VHS',dimensions:[187,102,25],ref:'cci'},
  {name:'Compact VHS-C or S-VHS-C',dimensions:[92,55,20],ref:'cci'},
  {name:'8 mm · Video8, Hi8 or Digital8',dimensions:[95,62.5,15],ref:'size8'},
  {name:'MiniDV shell',dimensions:[66,48.9,12.2],ref:'sizeDV'}
];
export const toleranceMm = 3;
