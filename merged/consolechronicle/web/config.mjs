// Editorial review date covers the profiles, not the dates of manufacture.
export const reviewed = '2026-12-18';
export const defaults = {model:'gc-us-001', display:'component', compare:'gc-us-101'};
const wiki = (page, label) => ['ConsoleMods contributors · '+label,'https://consolemods.org/wiki/'+page];
const nintendo = (id, label) => ['Nintendo · '+label,'https://en-americas-support.nintendo.com/app/answers/detail/a_id/'+id];
export const sources = {
  nesRetro:['RetroRGB · NES video guide','https://www.retrorgb.com/nes.html'],
  n64Retro:['RetroRGB · Nintendo 64 signal guide','https://www.retrorgb.com/getting-started-with-the-nintendo-64.html'],
  gcRetro:['RetroRGB · GameCube video outputs','https://www.retrorgb.com/gamecubeoutput.html'],
  gc:['Nintendo · GameCube manual, pp. 8–9 (PDF)','https://csassets.nintendo.com/noaext/image/private/t_KA_PDF/gcn101_manual_english#page=8'],
  gcRegion:wiki('GameCube:Region_Information','GameCube regional differences'),
  gcCables:wiki('GameCube:Video_Cables','GameCube cable numbers'),
  gcVideo:wiki('GameCube:Game_Cube_Output','GameCube digital adapters'),
  nes:wiki('NES:Video_Output_Notes','NES and Famicom outputs'),
  nesLabels:wiki('NES:NES_Model_Differences','NES revisions'),
  snes:wiki('SNES:Video_Cables','Super Nintendo cables'),
  snesLabels:wiki('SNES:SNES_Model_Differences','Super Nintendo revisions'),
  snesCodes:['HD Retrovision · SNES and GameCube model chart','https://www.hdretrovision.com/snes'],
  snesJr:wiki('SNES:SNES_Jr_DIY_S-RGB_Mod','SNES Jr. stock signal'),
  n64:wiki('N64:Video_Output_Notes','Nintendo 64 signals'),
  n64Region:wiki('N64:PAL_Funtastic_Model_S-Video_Restore_Mod','PAL S-Video exceptions'),
  n64Model:wiki('N64:N64_Model_Differences','Nintendo 64 revisions'),
  wii:nintendo('2650','identify the three Wii models'),
  wiiY:nintendo('2737','Wii component video'),
  wiiS:nintendo('2738','Wii S-Video'),
  wiiU:nintendo('1122','Wii U TV setup'),
  wiiUS:nintendo('2002','Wii U analogue cables'),
  wiiUGuide:['Nintendo · Wii U quick start, pp. 2–4 (PDF)','https://csassets.nintendo.com/noaext/image/private/t_KA_PDF/wiiu_quickstart_guide_en#page=2'],
  md:['HD Retrovision · Sega model chart','https://www.hdretrovision.com/genesis/'],
  sega:wiki('Genesis:Video_Cables','Genesis cables and audio'),
  segaPort:wiki('Genesis:Connector_Pinouts','Genesis A/V sockets'),
  saturn:wiki('Saturn:Video_Output_Notes','Saturn signals and cable regions'),
  saturnModels:wiki('Saturn:Saturn_Model_Differences','Saturn case revisions'),
  ps3Rgb:['Sony · PS3 AV Multi and SCART settings','https://manuals.playstation.net/document/en/ps3/3_10/settings/videooutput.html'],
  psCodes:['HD Retrovision · PlayStation and Saturn charts','https://www.hdretrovision.com/other-consoles'],
  ps:wiki('PS1:PS1_Model_Differences','PlayStation revisions'),
  psCables:wiki('PS1:Video_Cables','PlayStation cables'),
  psRegion:wiki('PS1:Region_Information','PlayStation model suffixes'),
  ps2:wiki('PS2:PS2_Model_Differences','PlayStation 2 revisions'),
  ps2Cable:wiki('PS2:Video_Output_Notes','PlayStation 2 outputs'),
  ps2pal:['Sony · SCPH-90002/3 manual, pp. 7 and 34 (PDF)','https://www.playstation.com/content/dam/global_pdc/en/corporate/support/manuals/ps2-docs/scph-90004/SCPH-90002CB_90003CB_PS2_UG_EN.pdf#page=34'],
  ps3:['Sony · PS3 Slim manual, pp. 13–18 (PDF)','https://www.playstation.com/content/dam/global_pdc/en/corporate/support/manuals/ps3-docs/CECH-2001A_2001B-2.85_2_EN_ES_AMER_IM.pdf#page=17'],
  timing:['HD Retrovision · 240p compatibility','https://www.hdretrovision.com/240p'],
  shared:nintendo('3008','shared yellow and green inputs')
};
export const regions = {us:'North America',eu:'Europe',jp:'Japan',uk:'UK',au:'Australia'};
export const displays = {
  component:{name:'Component', port:'Y / Pb / Pr', hint:'three video plugs', pins:['Y','Pb','Pr','L','R']},
  composite:{name:'Composite', port:'Video in', hint:'yellow video', pins:['Video','L','R']},
  hdmi:{name:'HDMI',port:'HDMI in', hint:'digital TV', pins:['HDMI']},
  svideo:{name:'S-Video',port:'S-Video in', hint:'four-pin round', pins:['S-Video','L','R']},
  rgb:{name:'RGB SCART',port:'RGB in', hint:'21-pin Euro SCART', pins:['SCART']},
  rf:{name:'RF',port:'Antenna in', hint:'analogue tuner', pins:['RF']}
};
export const examples = [
  ['Two GameCubes','gc-us-001','component','gc-us-101'],
  ['Wii mini on HDMI','wii-201','hdmi','wii-001'],
  ['Imported N64','n64-eu','svideo','n64-us'],
  ['Genesis stereo','genesis-1','composite','genesis-2'],
  ['PS2 and PS3','ps2-70001','hdmi','ps3-a']
];
// A profile represents a factory version in one market. List only reviewed signal paths.
// The Nintendo DOL-010 is counted as a dedicated cable, though it has active circuitry.
export const profiles = [];
function add(id, family, name, code, region, socket, paths, clue, evidence, extra={}) {
  profiles.push({id,family,name,code,region,socket,paths:paths.split(' '),clue,refs:evidence.split(' '),...extra});
}
for (const market of ['us','eu']) {
  for (const version of ['001','101']) {
    const early=version==='001', pal=market==='eu';
    add('gc-'+market+'-'+version,'GameCube','Nintendo GameCube','DOL-'+version+(pal?' (EUR)':' (USA)'),market,
      early?'Analog + Digital AV Out':'Analog AV Out', 'composite '+(pal?'rgb':'svideo')+(early?' component':''),
      (early?'Look for two AV sockets on the back.':'Check for one AV socket and no Digital AV Out.')+
      (pal?' European analogue output offers RGB instead of S-Video.':' North American analogue output offers S-Video instead of RGB.'),
      (pal?'snesCodes':'gc')+' gcRetro gcRegion gcCables gcVideo',{keywords:'GC GCN NGC',digital:early,era:'sd'});
  }
}
add('nes-us','NES','Nintendo NES · front loader','NES-001','us','Side RCA + rear RF','composite rf','Open the front flap to spot the horizontal cartridge slot. The two side sockets carry a picture and one audio channel.','nesRetro nes nesLabels',{mono:true,keywords:'Nintendo Entertainment System'});
add('nes-top','NES','Nintendo NES · top loader','NES-101','us','RF out','rf','The standard top loader has no yellow video socket. Rare service replacements with Multi Out are outside this profile.','nesRetro nes nesLabels',{mono:true});
add('fc-av','NES','Nintendo AV Famicom','HVC-101','jp','Nintendo Multi Out','composite','Look for the Multi Out socket on the back. Its two audio leads carry the same mono sound.','nesRetro nes nesLabels',{dualMono:true});
for (const [region,code,small] of [['us','SNS-001',false],['us','SNS-101',true],['jp','SHVC-001',false],['jp','SHVC-101',true],['uk','SNSP-001A (UKV)',false]]) {
  add('snes-'+region+(small?'-jr':''),'Super Nintendo',(region==='jp'?'Super Famicom':'Super Nintendo')+(small?' Jr.':''),
    code,region,'Nintendo Multi Out'+(small?'':' + RF'),small?'composite':'composite svideo rgb rf',
    small?'The compact redesign has Multi Out but lost the original RGB and S-Video paths.':'Full-size shell with Multi Out and antenna output. Match the cable to the market printed on the label.',
    'snesCodes snes snesLabels'+(small?' snesJr':''),{keywords:'SNES SFC'+(small?' Mini':'')});
}
for (const [region,suffix] of [['us','USA'],['jp','JPN'],['eu','EUR']]) {
  add('n64-'+region,'Nintendo 64','Nintendo 64','NUS-001 ('+suffix+')',region,'Nintendo Multi Out','composite svideo',
    region==='eu'?'On PAL machines the case alone cannot confirm S-Video. Verify the actual revision before choosing a cable.':'Four controller sockets on the front. A stock Multi Out here does not provide RGB.',
    'n64Retro n64 n64Region n64Model',{conditional:region==='eu'?'svideo':null,keywords:'N64'});
}
for (const [version,suffix,clue] of [
  ['001','','Look for GameCube controller ports under the cover.'],
  ['101',' Family Edition','Horizontal layout without GameCube controller sockets.'],
  ['201',' mini','Top-loading disc lid. The simplified AV output is composite only.']]) {
  add('wii-'+version,'Wii','Nintendo Wii'+suffix,'RVL-'+version,'us','Wii AV Multi Out',version==='201'?'composite':'composite component svideo',
    clue,'wii wiiY wiiS',{era:'sd'});
}
add('wii-u','Wii U','Nintendo Wii U','WUP-001','us','HDMI + Wii AV Multi Out','hdmi composite component svideo','Check the console label, rather than the handheld GamePad. Select the connected TV output in System Settings.','wiiU wiiUS wiiUGuide',{era:'hd'});
for (const [id,name,code,region,version] of [
  ['genesis-1','Genesis','1601','us',1],['genesis-2','Genesis','MK-1631','us',2],['genesis-3','Genesis','MK-1461','us',3],
  ['md-jp-1','Mega Drive','HAA-2510','jp',1],['md-jp-2','Mega Drive','HAA-2502','jp',2],['md-eu-2','Mega Drive','MK-1631-50','eu',2]]) {
  add(id,'Sega','Sega '+name+' '+version,code,region,version===1?'8-pin DIN':'9-pin mini-DIN','composite rgb'+(id==='genesis-1'?' rf':''),
    version===1?'Large rear A/V socket. The rear feed is mono. Stereo is available at the front headphone jack.':version===2?'The smaller round socket carries stereo. A model 1 plug will not fit.':'Look for the compact third revision. The socket resembles model 2 but the audio is mono.',
    'md sega segaPort',{mono:version!==2,keywords:id==='genesis-1'?'MK-1601 Model 1':'Model '+version});
}
for (const [code,region,version] of [
  ['MK-80000','us',1],['MK-80000A','us',2],['MK-80200-50','eu',1],['MK-80200-50A','eu',2],
  ['HST-3200','jp',1],['HST-3210','jp',1],['HST-3220','jp',2]]) {
  add('saturn-'+code.toLowerCase(),'Saturn','Sega Saturn '+version,code,region,'10-pin mini-DIN','composite svideo rgb',
    (version===1?'Look for oval power and reset buttons.':'Look for round power and reset buttons.')+
      ' Match the cable to the market. PAL and NTSC Saturn sockets differ electrically.',
    'psCodes saturn saturnModels',{keywords:'Model '+version});
}
for (const [code,region] of [['1000','jp'],['1001','us'],['1002','eu'],['5500','jp'],['5501','us'],['5502','eu'],['101','us'],['102','eu']]) {
  const early=code.startsWith('100'),compact=code.length===3;
  add('ps-'+code,'PlayStation',compact?'Sony PS one':'Sony PlayStation','SCPH-'+code,region,
    early?'AV Multi Out + RCA':'AV Multi Out','composite svideo rgb',
    early?'Look for separate yellow, white and red sockets beside AV Multi Out.'+(code==='1000'?' This Japanese model also has a separate S-Video jack.':''):compact?'Small rounded PS one case. The three-digit code distinguishes it from the earlier four-digit models.':'The separate RCA jacks are gone. Use the wide AV Multi Out socket.',
    'psCodes ps psRegion psCables',{keywords:'PlayStation PS1 PSX'});
}
for (const [code,region] of [['70001','us'],['90002','au'],['90003','uk']]) {
  add('ps2-'+code,'PlayStation 2','Sony PlayStation 2 Slim','SCPH-'+code,region,'AV Multi Out','composite component rgb svideo',
    'Slim case with a hinged disc lid. Component and RGB share the same socket. Check Component Video Out in System Configuration.',
    (region==='us'?'psCodes':'ps2pal')+' ps2 ps2Cable',{era:'sd',keywords:'PS2'});
}
for (const suffix of ['A','B']) {
  add('ps3-'+suffix.toLowerCase(),'PlayStation 3','Sony PlayStation 3 Slim','CECH-2001'+suffix,'us','HDMI + AV Multi Out','hdmi component composite svideo rgb',
    'The rear panel has a dedicated HDMI output beside the analogue AV Multi Out. Match Video Output Settings to the TV.',
    'ps3 ps3Rgb psCodes',{era:'hd',keywords:'PS3'});
}
