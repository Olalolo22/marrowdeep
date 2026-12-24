// All the tunable numbers: heroes, enemies, boons, altar, themes
export const HEROES={
 knight:{name:'Aldric',title:'The Oathbound',tex:'t_knight',hp:120,speed:6.1,idle:'idle',run:'runA',color:'#8fd0ff',col:[.45,.85,1.6],
  blurb:'Sword and shield. Tough, steady, great at crowd control.',
  passive:'Takes 20% less damage.',
  combo:[{clip:'diag1',from:.16,hit:.42,sp:1.55,t:.34,dmg:15,r:2.9,arc:2.2,dir:1},{clip:'horz1',from:.08,hit:.29,sp:1.4,t:.34,dmg:15,r:2.9,arc:2.4,dir:-1},{clip:'chop1',from:.22,hit:.58,sp:1.6,t:.46,dmg:28,r:3.2,arc:1.8,dir:0,kb:9,heavy:1}],
  skill:{id:'bash',name:'Shield rush',cd:5,desc:'Charge forward, stunning everything you hit.'},ult:{id:'judge',name:'Judgement',desc:'Leap and crash down with a huge shockwave.'}},
 barbarian:{name:'Brakka',title:'The Bearblood',tex:'t_barbarian',hp:140,speed:5.8,idle:'idle2',run:'runB',color:'#ff9a5c',col:[1.7,.62,.2],
  blurb:'A two-handed axe with a wide, heavy swing.',
  passive:'The lower your health, the faster you swing.',
  combo:[{clip:'slice2',from:.14,hit:.42,sp:1.3,t:.46,dmg:27,r:3.5,arc:2.9,dir:-1,kb:6},{clip:'chop2',from:.42,hit:.83,sp:1.35,t:.6,dmg:46,r:3.6,arc:1.7,dir:0,kb:12,heavy:1}],
  skill:{id:'whirl',name:'Whirlwind',cd:7,desc:'Spin for two seconds, cutting everything close.'},ult:{id:'quake',name:'Earthsplitter',desc:'Smash the ground and crack it open in three lines.'}},
 mage:{name:'Ysolde',title:'The Lampwright',tex:'t_mage',hp:85,speed:6,idle:'idle',run:'runA',color:'#a9ff7a',col:[.55,1.7,.5],ranged:1,
  blurb:'Homing bolts from a distance. Fragile, but devastating.',
  passive:'Every fourth bolt is a fireball that explodes.',
  shot:{clip:'shoot',from:.1,hit:.2,sp:1.5,t:.34,dmg:14,speed:19,kind:'bolt'},
  skill:{id:'nova',name:'Frost nova',cd:7,desc:'Freeze everything around you for two seconds.'},ult:{id:'meteor',name:'Falling stars',desc:'Call down a storm of meteors on your enemies.'}},
 rogue:{name:'Sable',title:'The Quiet Bolt',tex:'t_rogue',hp:90,speed:6.8,idle:'aim2',run:'runA',color:'#5dffb0',col:[.3,1.6,.8],ranged:1,
  blurb:'Fast crossbow, fast feet. Lives on critical hits.',
  passive:'20% more critical chance, and bolts pierce one enemy.',
  shot:{clip:'shoot2',from:.0,hit:.06,sp:1.6,t:.235,dmg:10.5,speed:27,kind:'arrow'},
  skill:{id:'volley',name:'Fan of bolts',cd:5,desc:'Leap back and loose nine bolts in a fan.'},ult:{id:'rain',name:'Quickdraw',desc:'Five seconds of triple shots while time slows down.'}}
};
export const ENEMIES={
 minion:{model:'minion',hp:34,speed:3.7,r:.55,dmg:9,cost:1,gold:2,run:'runC',idle:'idleC',scale:.95,atk:{clip:'diag1',from:.02,hit:.42,sp:.78,range:1.9,reach:2.4,arc:1.7,cd:1.5}},
 archer:{model:'archer',hp:28,speed:3.3,r:.55,dmg:10,cost:1.6,gold:3,run:'runA',idle:'idleC',scale:.98,shoot:{clip:'shoot2',aim:'aim2',wind:.85,range:11,keep:6.5,speed:13,cd:2.3}},
 warrior:{model:'warrior',hp:95,speed:2.7,r:.72,dmg:19,cost:3,gold:6,run:'walkS',idle:'idleC',scale:1.18,shield:1,atk:{clip:'chop1',from:.0,hit:.58,sp:.62,range:2.4,reach:3.1,arc:1.5,cd:2.1,heavy:1}},
 necro:{model:'necro',hp:52,speed:2.8,r:.6,dmg:11,cost:3,gold:6,run:'walk',idle:'idleC',scale:1.08,cast:{range:12,keep:7.5,cd:2.8,speed:7.5}}
};
export const ELITE=[{id:'frenzied',name:'Frenzied',col:[2.2,.35,.15],speed:1.45,hp:1.6},{id:'warded',name:'Warded',col:[.4,1.1,2.6],speed:1,hp:1.5,ward:3},{id:'volatile',name:'Volatile',col:[2.3,1.2,.1],speed:1.15,hp:1.7,boom:1}];
export const BOSSES={
 warden:{model:'warden',name:'Hrolgar, the Tomb Warden',hp:1050,speed:3.1,r:1.35,dmg:22,scale:2.05,run:'walkS',idle:'idleC',gold:60},
 lich:{model:'necro',name:'Vael, the Hollow Voice',hp:1500,speed:2.6,r:1.1,dmg:15,scale:1.95,run:'walk',idle:'idleC',gold:120}
};
// rarity multiplies the value: common 1, rare 1.5, epic 2.2
export const RAR=[{n:'Common',c:'#c9c2b0',m:1},{n:'Rare',c:'#6fc3ff',m:1.5},{n:'Epic',c:'#ff9d4d',m:2.2}];
const pc=v=>Math.round(v*100)+'%';
export const BOONS=[
 {id:'dmg',icon:'b_dmg',name:'Sharpened marrow',v:.18,d:v=>`Deal ${pc(v)} more damage.`},
 {id:'aspd',icon:'b_aspd',name:'Quick hands',v:.14,d:v=>`Attack ${pc(v)} faster.`},
 {id:'leech',icon:'b_leech',name:'Grave thirst',v:2,d:v=>`Heal ${Math.round(v)} health for every kill.`},
 {id:'crit',icon:'b_crit',name:'Keen eye',v:.12,d:v=>`${pc(v)} more chance to land a critical hit.`},
 {id:'critd',icon:'b_critd',name:'Cruel edge',v:.45,d:v=>`Critical hits deal ${pc(v)} more.`},
 {id:'burn',icon:'b_burn',name:'Ember edge',v:6,d:v=>`Hits set enemies alight for ${Math.round(v)} damage a second.`},
 {id:'rime',icon:'b_rime',name:'Rime touch',v:.1,d:v=>`Hits slow enemies, with a ${pc(v)} chance to freeze them solid.`},
 {id:'chain',icon:'b_chain',name:'Storm chain',v:.18,d:v=>`${pc(v)} chance for lightning to jump to three enemies.`},
 {id:'dash',icon:'b_dash',name:'Second wind',v:1,flat:1,max:2,min:1,d:()=>'Carry one more dash.'},
 {id:'comet',icon:'b_comet',name:'Comet heel',v:22,d:v=>`Dashing leaves a blast behind you for ${Math.round(v)} damage.`},
 {id:'orbit',icon:'b_orbit',name:'Orbiting skulls',v:1,flat:1,max:4,min:1,d:()=>'A burning skull circles you. Each one adds another.'},
 {id:'hp',icon:'b_hp',name:'Thick hide',v:25,d:v=>`Gain ${Math.round(v)} maximum health and heal that much.`},
 {id:'cd',icon:'b_cd',name:'Quiet hour',v:.16,d:v=>`Your skill recharges ${pc(v)} faster.`},
 {id:'thorn',icon:'b_thorn',name:'Thorned mail',v:24,d:v=>`When you are hit, everything near you takes ${Math.round(v)} damage.`},
 {id:'exec',icon:'b_exec',name:'Headsman',v:.45,d:v=>`Deal ${pc(v)} more to enemies below a third of their health.`},
 {id:'revive',icon:'b_revive',name:'Last candle',v:1,flat:1,max:1,min:2,d:()=>'Once, when you would die, rise again with half your health.'},
 {id:'gold',icon:'b_gold',name:'Gilded palm',v:.4,d:v=>`Find ${pc(v)} more gold.`},
 {id:'wall',icon:'b_wall',name:'Wallbreaker',v:26,d:v=>`Knock enemies back harder. Slamming into a wall deals ${Math.round(v)}.`},
 {id:'echo',icon:'b_echo',name:'Echoing blow',v:20,d:v=>`Every fifth attack sends out a shockwave for ${Math.round(v)} damage.`},
 {id:'drum',icon:'b_drum',name:'War drum',v:.3,d:v=>`Your ultimate charges ${pc(v)} faster.`},
 {id:'speed',icon:'b_speed',name:'Fleet foot',v:.1,d:v=>`Move ${pc(v)} faster.`}
];
export const ALTAR=[
 {id:'vigor',icon:'heart',name:'Vigour',max:5,cost:40,d:n=>`+${n*8} maximum health`,s:'+8 health each'},
 {id:'edge',icon:'b_dmg',name:'Edge',max:5,cost:50,d:n=>`+${n*5}% damage`,s:'+5% damage each'},
 {id:'haste',icon:'b_speed',name:'Stride',max:3,cost:60,d:n=>`+${n*4}% move speed`,s:'+4% speed each'},
 {id:'purse',icon:'coin',name:'Purse',max:4,cost:45,d:n=>`+${n*12}% gold found`,s:'+12% gold each'},
 {id:'fate',icon:'reroll',name:'Fate',max:3,cost:70,d:n=>`${n} free reroll${n>1?'s':''} a run`,s:'1 free reroll each'},
 {id:'defy',icon:'b_revive',name:'Defiance',max:1,cost:250,d:()=>'Rise once per run',s:'Rise once per run'}
];
export const THEMES={
 crypt:{name:'The Crypt',floor:'tile',banner:'green',abyss:0x030b0d,hemi:[0x8ea6b4,0x2a1d14,.8],sun:[0xcfe2ea,1.55],torch:[1,.5,.17],tint:[.012,.045,.05]},
 hall:{name:'The Drowned Hall',floor:'wood',banner:'red',abyss:0x0c0504,hemi:[0xb89a90,0x2a130c,.75],sun:[0xffdcba,1.5],torch:[1,.42,.14],tint:[.05,.018,.012]},
 cata:{name:'The Catacombs',floor:'dirt',banner:'yellow',abyss:0x070a03,hemi:[0xa5ab90,0x221c10,.75],sun:[0xeeeccb,1.45],torch:[.62,1,.25],tint:[.03,.042,.01]},
 throne:{name:'The Hollow Throne',floor:'tile',banner:'blue',abyss:0x07030d,hemi:[0x948ab4,0x22121c,.85],sun:[0xd9ccff,1.5],torch:[.62,.38,1],tint:[.035,.014,.055]}
};
export const themeFor=d=>{const n=(d-1)%10+1;return n<=3?'crypt':n<=5?'hall':n<=8?'cata':'throne'};
// # floor, x pit, ^ spikes, space outside. North is the top row.
export const LAYOUTS=[
 ['#####','#####','##x##','##x##','#####',' ### '],
 [' ### ','#####','#^#^#','#####','#####','  #  '],
 ['####','####','#xx#','####','####','####'],
 ['#####','#####','#####','#x#x#','#####',' ### '],
 [' ####','#####','###^#','#^###','#### '],
 ['### ','####','####',' ###','####','### '],
 ['#####','#x#x#','#####','##^##','#####'],
 ['######','######','##xx##','######',' #### '],
 ['####','#^^#','####','####','#^^#','####'],
 [' ### ','#####','#####','##x##','#####',' ### ']
];
export const ARENA=[' #### ','######','######','######','######',' #### '];
export const HALLWAY=['###','###','###'];
