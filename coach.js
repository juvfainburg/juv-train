/* Juv Train coach (his ask 2026-12-11): you talk (or type) what results you want, it asks only what it still needs,
   then builds your own week. Free, no AI (his pick): keyword reading + plan templates, all on the phone.
   Voice: the browser's own speech-to-text (SpeechRecognition); without it, the keyboard's dictation mic works. */

/* ---------- read what he said ---------- */
const NUMW={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,once:1,twice:2};
const GOALS={
  run:/\b(marathon|5 ?k|10 ?k|half|race|run faster|faster|endurance|stamina|pace|running fitness)\b/,
  lose:/\b(lose|losing|fat|weight|lean|leaner|cut|cutting|slim|belly|tone|toned|burn)\b/,
  muscle:/\b(muscle|muscles|muscular|bigger|bulk|size|mass|build|jacked|aesthetic|shredded|six ?pack|look good|big)\b/,
  strong:/\b(strong|stronger|strength|heavy|powerlift\w*|pr|prs)\b/,
  fit:/\b(fit|fitter|health|healthy|energy|shape|general|feel good|move better)\b/};
function parseAns(text,a,ask){
  const s=' '+String(text).toLowerCase().replace(/[’']/g,"'")+' ',has=r=>r.test(s);a={...a};
  // goal: the most-mentioned wins, ties go run > lose > muscle > strong > fit
  if(ask==='talk'||!a.goal){let best=null,bn=0;for(const[g,r]of Object.entries(GOALS)){const n=(s.match(new RegExp(r.source,'g'))||[]).length;if(n>bn){bn=n;best=g}}if(best)a.goal=best}
  // days a week
  let m=s.match(/\b([1-7]|one|two|three|four|five|six|seven|once|twice)\s*(?:days?|times?|x|sessions?)\b/);
  if(m)a.days=NUMW[m[1]]||+m[1];else if(has(/\b(every ?day|daily|all week|seven days)\b/))a.days=7;
  else if(ask==='days'){m=s.match(/\b([1-7]|one|two|three|four|five|six|seven)\b/);if(m)a.days=NUMW[m[1]]||+m[1]}
  if(a.days)a.days=Math.max(2,Math.min(7,a.days));
  // where
  if(has(/\b(home|house|apartment|garage|living room|no gym|without a gym|dumbbells only)\b/))a.place='home';else if(has(/\bgym\b/))a.place='gym';
  // running
  if(has(/\b(hate|don't like|do not like|not into|no|without|skip|never|not)\s+(running|run|runs|cardio)\b|\bno cardio\b/))a.runs=false;
  else if(has(/\b(run|runs|running|jog|jogging|marathon|5 ?k|10 ?k|cardio)\b/))a.runs=true;
  if(ask==='runs'){if(has(/\b(no|nope|nah|not really|skip)\b/))a.runs=false;else if(has(/\b(yes|yeah|yep|sure|ok|okay|love|like|some)\b/))a.runs=true}
  // how long training
  if(has(/\b(beginner|never|new to|just start\w*|haven't trained|out of shape|first time|starting out|not much|rusty)\b/))a.level='new';
  else if(has(/\b(years|experienced|advanced|been (lifting|training) for|long time)\b/))a.level='pro';
  else if(has(/\b(a while|intermediate|months|a year)\b/))a.level=a.level||'mid';
  // what hurts
  const pain=ask==='hurt'||has(/\b(hurt|hurts|pain|painful|injur\w*|bad|sore|surgery|torn|problem|issue|careful)\b/);
  if(pain){a.hurt=new Set(a.hurt||[]);
    if(has(/\bknees?\b/))a.hurt.add('knee');
    if(has(/\b(lower back|back pain|spine|bad back|back hurts|my back)\b/)||(ask==='hurt'&&has(/\bback\b/)))a.hurt.add('back');
    if(has(/\bshoulders?\b/))a.hurt.add('shoulder');
    a.hurt=[...a.hurt]}
  if(ask==='hurt'&&(a.hurt&&a.hurt.length||has(/\b(nothing|none|no|nope|all good|fine|healthy|good)\b/)))a.hurtAsked=true;
  // what to bring out
  a.focus=new Set(a.focus||[]);
  if(has(/\b(glutes?|butt|booty|bum)\b/))a.focus.add('glutes');
  if(has(/\b(arms?|biceps?|triceps?|guns)\b/))a.focus.add('arms');
  if(has(/\b(chest|pecs?)\b/))a.focus.add('chest');
  if(has(/\b(abs|six ?pack|core)\b/))a.focus.add('abs');
  if(has(/\b(shoulders?|delts?)\b/)&&!(a.hurt||[]).includes('shoulder'))a.focus.add('shoulders');
  a.focus=[...a.focus];
  return a}

/* ---------- build the week ---------- */
const POOL={
 gym:{
  legsA:['Back squat','Romanian deadlift','Bulgarian split squat','Seated leg curl','Standing calf raise','Hanging leg raise'],
  upperA:['Bench press','Chest-supported row','Overhead press','Lat pulldown','Lateral raise','Biceps curl','Triceps pushdown'],
  legsB:['Hip thrust','Leg press','Walking lunge','Lying leg curl','Leg extension','Ab wheel'],
  upperB:['Incline dumbbell press','Pull-up','Cable row','Dips','Lateral raise','Rear delt fly','Hammer curl','Overhead triceps'],
  fullA:['Back squat','Bench press','Chest-supported row','Romanian deadlift','Lateral raise','Hanging leg raise'],
  fullB:['Hip thrust','Overhead press','Lat pulldown','Leg press','Biceps curl','Triceps pushdown'],
  fullC:['Bulgarian split squat','Incline dumbbell press','Cable row','Lying leg curl','Rear delt fly','Ab wheel']},
 home:{
  legsA:['Goblet squat','Dumbbell Romanian deadlift','Bulgarian split squat','Hip thrust','Standing calf raise'],
  upperA:['Push-up','One-arm dumbbell row','Dumbbell shoulder press','Pull-up','Lateral raise','Biceps curl'],
  legsB:['Walking lunge','Hip thrust','Goblet squat','Dumbbell Romanian deadlift','Standing calf raise'],
  upperB:['Incline dumbbell press','Pull-up','One-arm dumbbell row','Lateral raise','Rear delt fly','Hammer curl'],
  fullA:['Goblet squat','Push-up','One-arm dumbbell row','Dumbbell Romanian deadlift','Lateral raise'],
  fullB:['Bulgarian split squat','Dumbbell shoulder press','Pull-up','Hip thrust','Hammer curl'],
  fullC:['Walking lunge','Push-up','One-arm dumbbell row','Dumbbell Romanian deadlift','Rear delt fly','Biceps curl']}};
const SETS={'Back squat':'2×4-8','Romanian deadlift':'2×4-8','Bulgarian split squat':'2×6-10','Bench press':'2×4-8','Chest-supported row':'2×4-8',
  'Overhead press':'2×4-8','Lat pulldown':'2×4-8','Hip thrust':'2×4-8','Leg press':'2×4-8','Walking lunge':'2×6-10','Incline dumbbell press':'2×4-8',
  'Pull-up':'2×4-8','Cable row':'2×4-8','Dips':'2×4-8','Lateral raise':'2×10-15','Rear delt fly':'2×10-15','Leg extension':'2×10-15',
  'Goblet squat':'2×6-10','Dumbbell Romanian deadlift':'2×6-10','Push-up':'2×6-15','One-arm dumbbell row':'2×6-10','Dumbbell shoulder press':'2×6-10'};
const SWAP={knee:{'Back squat':'Leg press','Bulgarian split squat':'Hip thrust','Walking lunge':'Lying leg curl','Goblet squat':'Hip thrust','Leg extension':'Seated leg curl'},
  back:{'Back squat':'Leg press','Romanian deadlift':'Lying leg curl','Dumbbell Romanian deadlift':'Hip thrust','Hanging leg raise':'Standing calf raise','Ab wheel':'Standing calf raise'},
  shoulder:{'Overhead press':'Lateral raise','Dumbbell shoulder press':'Lateral raise','Dips':'Triceps pushdown','Bench press':'Incline dumbbell press','Pull-up':'Lat pulldown'}};
const ADD={glutes:[['legs','full'],'Hip thrust','Hip thrust'],arms:[['upper','full'],'Biceps curl','Hammer curl'],chest:[['upper','full'],'Incline dumbbell press','Push-up'],
  shoulders:[['upper','full'],'Lateral raise','Lateral raise']};
const FLEX={legs:[['Hip flexor stretch','2×45s'],['Half split','2×45s']],legs2:[['Hip flexor stretch','2×45s'],['Pancake','2×45s']],upper:[['Lat stretch','2×45s'],['Shoulder circles','1×60s']],
  full:[['Hip flexor stretch','2×45s'],['Lat stretch','2×45s']],long:[['Hip flexor stretch','2×60s'],['Half split','2×60s'],['Pancake','2×60s'],['Calf stretch','2×45s']]};
const SHARE={muscle:.8,strong:.8,lose:.5,fit:.5,run:.3};   // share of training days that are lifts
const SPREAD={2:[1,4],3:[1,3,5],4:[1,2,4,5],5:[1,2,3,5,6],6:[1,2,3,4,5,6],7:[0,1,2,3,4,5,6]};
function buildPlan(a){
  const D=a.days||4,place=a.place||'gym',P=POOL[place],goal=a.goal||'fit',runsOk=a.runs===true||(a.runs==null&&!['muscle','strong'].includes(goal)),lvl=a.level||'mid';
  let L=Math.round(D*(runsOk?SHARE[goal]:1));if(goal==='run'&&runsOk)L=Math.min(L,2);L=Math.max(runsOk?Math.min(1,D):0,Math.min(5,L,D));
  let R=runsOk?Math.min(4,D-L):0;const S=D-L-R;                   // left over days = stretch days
  const lifts={1:['fullA'],2:['fullA','fullB'],3:['fullA','fullB','fullC'],4:['legsA','upperA','legsB','upperB'],5:['legsA','upperA','legsB','upperB','fullA']}[L]||[];
  const runs={1:[goal==='run'?'long':'easy'],2:['easy','long'],3:['easy','fast','long'],4:['easy','fast','easy','long']}[R]||[];
  const hurt=a.hurt||[],focus=a.focus||[];
  const liftDay=key=>{const type=key.startsWith('legs')?'legs':key.startsWith('upper')?'upper':'full';
    let names=P[key].map(n=>{hurt.forEach(h=>{n=(SWAP[h]&&SWAP[h][n])||n});return n});
    focus.forEach(f=>{const x=ADD[f];if(x&&x[0].includes(type)){const n=place==='home'?x[2]:x[1];if(!names.includes(n))names.splice(Math.min(3,names.length),0,n)}});
    names=[...new Set(names)].slice(0,8);
    const lift=names.map(n=>{let s=SETS[n]||'2×8-12';if(lvl==='new'&&/×4-8|×6-10/.test(s))s='2×8-12';return[n,s]});
    const flex=(type==='legs'&&key==='legsB'?FLEX.legs2:FLEX[type]).slice();if(focus.includes('abs'))flex.push(['Plank','2×40s']);
    const t={legsA:'Legs A',legsB:'Legs B',upperA:'Upper A',upperB:'Upper B',fullA:'Full body A',fullB:'Full body B',fullC:'Full body C'}[key];
    return{type,t,s:names.slice(0,3).map(n=>n.toLowerCase()).join(' · ').replace(/^./,c=>c.toUpperCase()),lift,flex}};
  const runDay=r=>({type:r,run:r,t:{easy:'Easy run',fast:'Fast run',long:'Long run'}[r],s:{easy:'Talking pace',fast:'400 m fast, walk 90 s, repeat',long:'Slow and steady + stretch'}[r],flex:r==='long'?FLEX.long:undefined});
  // order: runs spread between the lifts, the long run last (the weekend)
  const ls=lifts.map(liftDay),rs=runs.filter(r=>r!=='long').map(runDay),T=ls.length+rs.length,seq=[];
  for(let t=0,li=0,ri=0;t<T;t++){if(ri<rs.length&&(li>=ls.length||ri<Math.round((t+1)*rs.length/T-1e-9)))seq.push(rs[ri++]);else seq.push(ls[li++])}
  for(let j=0;j<S;j++)seq.push({type:'stretch',t:'Stretch',s:'Slow stretches, 15 min',flex:FLEX.long});
  if(runs.includes('long'))seq.push(runDay('long'));
  const days=Array.from({length:7},()=>({type:'rest',rest:true,t:'Rest',s:'Sleep, walk, eat well'}));
  SPREAD[D].forEach((di,j)=>{if(seq[j])days[di]=seq[j]});
  const base=lvl==='new'?{easy:{km:3},fast:{km:4,reps:4},long:{km:5}}:lvl==='pro'?{easy:{km:6},fast:{km:6,reps:8},long:{km:goal==='run'?12:10}}:{easy:{km:5},fast:{km:5,reps:6},long:{km:8}};
  return{days,run:base,a:{...a,hurt,focus},made:TODAY}}

/* ---------- the chat ---------- */
const CQ=[
 {k:'talk',q:["Hi! I'm your coach.","What results do you want? Just talk and tell me everything: your goal, how often, where you train."],chips:['Build muscle','Lose fat','Run faster','Get strong','Get fit']},
 {k:'days',q:['How many days a week can you train?'],chips:['2','3','4','5','6','7'],need:a=>!a.days},
 {k:'place',q:['Gym or home?'],chips:['Gym','Home'],need:a=>!a.place},
 {k:'runs',q:['Want running in your week?'],chips:['Yes','No'],need:a=>a.runs==null&&a.goal!=='run'},
 {k:'level',q:['How long have you been training?'],chips:['Just starting','A while','Years'],need:a=>!a.level},
 {k:'hurt',q:['Anything that hurts? Knees, back, shoulders?'],chips:['Nothing','Knees','Back','Shoulders'],need:a=>!a.hurtAsked},
];
const GOALN={muscle:'build muscle',lose:'lose fat',run:'run better',strong:'get strong',fit:'get fit'};
const SRec=window.SpeechRecognition||window.webkitSpeechRecognition;
let C=null,rec=null;
function openCoach(){C={a:{},k:0,busy:false,plan:null};$('coach').classList.remove('final');$('chat').innerHTML='<img class="cav" src="art3d/mascot/point_end.png" width="150" height="150" alt="">';$('chips').innerHTML='';$('cIn').value='';micUI();show('coach');askNext()}
function bubble(who,html){const d=document.createElement('div');d.className='bub '+who;d.innerHTML=html;$('chat').appendChild(d);
  requestAnimationFrame(()=>d.classList.add('on'));d.scrollIntoView({block:'end',behavior:'smooth'});return d}
function coachSay(lines,after){C.busy=true;$('chips').innerHTML='';let t=0;
  lines.forEach((l,j)=>{setTimeout(()=>{const dots=bubble('coach typing','<i></i><i></i><i></i>');
    setTimeout(()=>{dots.classList.remove('typing');dots.innerHTML=l;dots.scrollIntoView({block:'end',behavior:'smooth'});if(j===lines.length-1){C.busy=false;after&&after()}},Math.min(900,250+l.length*9))},t);
    t+=Math.min(900,250+l.length*9)+250})}
function showChips(list){$('chips').innerHTML=list.map(c=>`<button class="cchip">${esc(c)}</button>`).join('')}
function askNext(){while(C.k<CQ.length&&CQ[C.k].need&&!CQ[C.k].need(C.a))C.k++;
  if(C.k>=CQ.length)return finishCoach();
  const q=CQ[C.k];coachSay(q.q,()=>showChips(q.chips))}
function heard(){const a=C.a,bits=[];if(a.goal)bits.push(GOALN[a.goal]);if(a.days)bits.push(a.days+' days a week');if(a.place)bits.push(a.place==='gym'?'at the gym':'at home');
  if(a.runs===false)bits.push('no running');if((a.focus||[]).length)bits.push('extra '+a.focus.join(' and '));if((a.hurt||[]).length)bits.push('easy on the '+a.hurt.join(' and '));return bits}
function answer(text){text=String(text||'').trim();if(!text||!C||C.busy)return;
  bubble('me',esc(text));$('cIn').value='';micUI();$('chips').innerHTML='';
  const q=CQ[C.k],before=JSON.stringify(C.a);C.a=parseAns(text,C.a,q.k);
  const got=q.k==='talk'?JSON.stringify(C.a)!==before:!q.need||!q.need(C.a);
  if(!got){coachSay(q.k==='talk'?["I didn't catch a goal there. Which one is closest?"]:["Sorry, I didn't get that. Tap one:"],()=>showChips(q.chips));return}
  C.k++;
  if(q.k==='talk'){const b=heard();return coachSay([b.length?'Got it: '+b.join(', ')+'.':'Got it.'],askNext)}
  askNext()}
function finishCoach(){const p=buildPlan(C.a);C.plan=p;
  const row=p.days.map((d,i)=>`<span class="${d.rest?'rest':''}"><b>${ic(TYPES[d.type].icon,d.rest?16:20)}</b>${D3[i][0]}</span>`).join('');
  const list=p.days.map((d,i)=>d.rest?'':`<div class="wl"><i>${ic(TYPES[d.type].icon,18)}</i><span>${D3[i]}</span><b>${esc(d.t)}</b><em>${d.lift?d.lift.length+' exercises':d.run?{easy:p.run.easy.km+' km',fast:p.run.fast.reps+' × 400 m',long:p.run.long.km+' km'}[d.run]:d.flex.length+' stretches'}</em></div>`).join('');
  $('coach').classList.add('final');if(rec)rec.abort();
  coachSay(['Here is your week.'],()=>{bubble('coach card',`<div class="wkrow">${row}</div><div class="wlist">${list}</div>`);
    setTimeout(()=>{$('chips').innerHTML=`<button class="lip" id="cKeep">Start this plan</button><button class="skip" id="cAgain">Talk again</button>`},350)})}
function keepPlan(){st.plan=C.plan;save();setPlan();C=null;toast('Your new plan is on');renderHome()}
/* mic: tap to talk, tap again to stop; what he said goes in as his answer */
function micUI(){const on=!!rec,typed=$('cIn').value.trim()&&!on;$('mic').classList.toggle('on',on);
  $('mic').setAttribute('aria-label',on?'Stop listening':typed?'Send':'Talk');$('mic').innerHTML=typed?SEND_SVG:MIC_SVG;$('cIn').placeholder=on?'Listening…':SRec?'Tap the mic and talk':'Type here'}
function micTap(){if(rec){rec.stop();return}
  if($('cIn').value.trim())return answer($('cIn').value);
  if(!SRec){$('cIn').focus();return toast('Use the keyboard mic to talk')}
  try{rec=new SRec();rec.lang=navigator.language||'en-US';rec.interimResults=true;rec.continuous=true;let fin='';
    rec.onresult=e=>{let it='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)fin+=r[0].transcript+' ';else it+=r[0].transcript}$('cIn').value=(fin+it).trim()};
    rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed')toast('Allow the mic to talk, or type')};
    rec.onend=()=>{rec=null;micUI();if($('cIn').value.trim())answer($('cIn').value)};
    rec.start();micUI();if(navigator.vibrate)navigator.vibrate(15)}catch(_){rec=null;micUI()}}
const MIC_SVG='<svg width="26" height="26" viewBox="0 0 24 24"><rect x="8" y="2" width="8" height="13" rx="4" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
const SEND_SVG='<svg width="24" height="24" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function coachWire(){
  $('mic').onclick=micTap;$('cIn').oninput=micUI;$('cIn').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();answer($('cIn').value)}};
  $('cClose').onclick=()=>{if(rec)rec.abort();rec=null;C=null;renderHome()};
  $('chips').addEventListener('click',e=>{if(e.target.closest('#cKeep'))return keepPlan();if(e.target.closest('#cAgain'))return openCoach();
    const c=e.target.closest('.cchip');if(c)answer(c.textContent)})}
