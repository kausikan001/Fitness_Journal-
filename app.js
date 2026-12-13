"use strict";
const P=window.PROGRAM,KEY="mfj_v1",$=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pad=n=>String(n).padStart(2,"0"),iso=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
function monday(){const x=new Date();x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x}
const WK=()=>iso(monday()),TODAY=()=>(new Date().getDay()+6)%7;
// ---------- storage ----------
const fresh=()=>({v:1,weeks:{},log:[]});
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));return s&&s.weeks&&s.log?s:fresh()}catch(e){return fresh()}}
let S=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast("Could not save: storage unavailable")}}
// ---------- model ----------
const setsOf=e=>parseInt(e.sr)||1,timed=e=>/sec/.test(e.sr),restSec=e=>parseInt(e.rest)||45;
function exState(d,i){const w=S.weeks[WK()]=S.weeks[WK()]||{};const dd=w[d]=w[d]||{};const e=dd[i]=dd[i]||{done:false,sets:[]};const n=setsOf(P.days[d].ex[i]);while(e.sets.length<n)e.sets.push({d:false,r:""});return e}
function dayStats(d){const ex=P.days[d].ex;let done=0,sets=0,planned=0;ex.forEach((e,i)=>{const s=exState(d,i);if(s.done)done++;sets+=s.sets.filter(x=>x.d).length;planned+=setsOf(e)});return{done,total:ex.length,sets,planned}}
const dayComplete=d=>P.days[d].ex.length>0&&dayStats(d).done===P.days[d].ex.length;
function weekStats(){let done=0,total=0,days=0,td=0;P.days.forEach((D,d)=>{if(D.rest)return;td++;const s=dayStats(d);done+=s.done;total+=s.total;if(dayComplete(d))days++});return{done,total,days,td,pct:total?Math.round(done/total*100):0}}
function toggleEx(d,i,v){const e=exState(d,i);e.done=v;e.sets.forEach(s=>s.d=v);save()}
function toggleSet(d,i,k){const e=exState(d,i),s=e.sets[k];s.d=!s.d;e.done=e.sets.every(x=>x.d);save();if(s.d)startRest(restSec(P.days[d].ex[i]))}
function setReps(d,i,k,v){exState(d,i).sets[k].r=v;save()}
function logDay(d,diff,energy){const D=P.days[d],st=dayStats(d),id=WK()+"-"+d;let reps=0;
 const detail=D.ex.map((e,i)=>{const s=exState(d,i);if(!timed(e))s.sets.forEach(x=>{reps+=parseInt(x.r)||0});return{n:e.n,unit:timed(e)?"sec":"reps",sets:s.sets.map(x=>x.r),done:s.sets.filter(x=>x.d).length}});
 const old=S.log.find(r=>r.id===id);
 const rec={id,date:old?old.date:iso(new Date()),day:D.name,workout:D.title,exDone:st.done,exTotal:st.total,setsDone:st.sets,setsPlanned:st.planned,reps,difficulty:diff||(old&&old.difficulty)||3,energy:energy||(old&&old.energy)||null,detail};
 if(old)S.log[S.log.indexOf(old)]=rec;else S.log.push(rec);
 S.log.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);save()}
// ---------- UI state ----------
const U={tab:"today",dayView:null,ex:null,wk:null,confirm:false};
let R=null,deferred=null;
function toast(m){const t=$("#toast");t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,2200)}
// ---------- illustrations ----------
const POSE={plank:{h:[38,52],l:[[50,60,115,72],[115,72,175,98],[50,60,50,100]]},
tap:{h:[38,52],l:[[50,60,115,72],[115,72,175,98],[50,60,50,100],[52,62,78,50]]},
forearm:{h:[38,56],l:[[52,64,118,78],[118,78,178,98],[58,66,58,100],[36,102,70,102]]},
pike:{h:[62,84],l:[[45,102,100,32],[100,32,160,102]]},
standing:{h:[110,18],l:[[110,28,110,66],[110,66,96,104],[110,66,124,104],[110,36,88,56],[110,36,132,56]]},
squat:{h:[100,26],l:[[100,36,92,62],[92,62,128,66],[128,66,122,104],[100,42,132,48]]},
lunge:{h:[108,18],l:[[108,28,108,64],[108,64,138,70],[138,70,138,104],[108,64,84,86],[84,86,64,104],[108,36,96,56],[108,36,120,56]]},
wallsit:{w:1,h:[78,20],l:[[72,30,72,66],[72,66,116,66],[116,66,116,104],[72,38,98,56]]},
bridge:{h:[30,98],l:[[42,100,104,66],[104,66,136,52],[136,52,150,102]]},
proneY:{h:[26,96],l:[[38,98,150,98],[40,96,14,82],[40,98,12,100]]},
proneT:{h:[26,96],l:[[38,98,150,98],[40,96,44,66]]},
proneS:{h:[26,96],l:[[38,98,150,98],[40,96,74,76]]},
super:{h:[26,92],l:[[38,96,150,96],[40,94,14,82],[150,96,178,84]]},
quad:{h:[48,52],l:[[58,60,128,60],[58,60,58,102],[128,60,128,102],[58,60,22,56],[128,60,176,62]]},
side:{h:[52,58],l:[[62,68,60,102],[62,68,118,80],[118,80,172,102]]},
supine:{h:[24,98],l:[[36,100,100,100],[100,100,126,68],[126,68,152,68],[44,98,44,60]]},
jack:{h:[110,18],l:[[110,28,110,64],[110,64,84,104],[110,64,136,104],[110,34,80,12],[110,34,140,12]]},
climber:{h:[38,52],l:[[50,60,115,72],[115,72,175,98],[50,60,50,100],[115,72,84,88]]}};
function pose(k,name){const p=POSE[k]||POSE.standing;return `<svg class="ill" viewBox="0 0 220 120" role="img" aria-label="Diagram: ${esc(name)}"><line x1="6" y1="106" x2="214" y2="106" stroke="#444" stroke-width="3"/>${p.w?'<line x1="64" y1="8" x2="64" y2="106" stroke="#777" stroke-width="5"/>':''}${p.l.map(a=>`<line x1="${a[0]}" y1="${a[1]}" x2="${a[2]}" y2="${a[3]}" stroke="#FF5A00" stroke-width="8" stroke-linecap="round"/>`).join("")}<circle cx="${p.h[0]}" cy="${p.h[1]}" r="10" fill="#FFC400"/></svg>`}
// ---------- views ----------
function calStrip(){const m=monday();return `<div class="cal">`+P.days.map((D,i)=>{const dt=new Date(m);dt.setDate(m.getDate()+i);const c=[i===TODAY()?"today":"",D.rest?"rest":"",dayComplete(i)?"done":""].join(" ");
 return `<button class="${c}" data-act="goday" data-d="${i}" aria-label="${D.name}"><span>${D.name.slice(0,3)}</span><b>${dt.getDate()}</b><i>${D.rest?"☾":dayComplete(i)?"✓":"·"}</i></button>`}).join("")+`</div>`}
function weekCard(){const w=weekStats();return `<div class="card"><div class="row"><div><small>WEEKLY COMPLETION</small><div class="big" id="wpct">${w.pct}%</div></div><div style="text-align:right"><b>${w.days} of ${w.td}</b><br><small>training days done</small><br><small>${w.done}/${w.total} exercises</small></div></div><div class="bar"><i style="width:${w.pct}%"></i></div></div>`}
function hero(d){const D=P.days[d],now=new Date(),mon=monday(),dt=new Date(mon);dt.setDate(mon.getDate()+d);
 const dl=dt.toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"short"});
 if(D.rest)return `<div class="card hero"><small>${esc(dl)}</small><h1>${D.name}</h1><span class="chip r">Recovery day</span><p>No workout today. Rest, sleep and hydrate.</p>${restInfo()}<div class="quote">“${P.quotes[d%4]}”</div></div>`;
 const st=dayStats(d),pct=Math.round(st.done/st.total*100),started=st.done>0&&st.done<st.total;
 return `<div class="card hero"><small>${d===TODAY()?"TODAY · ":""}${esc(dl)}</small><h1>${D.name}</h1><p>${esc(D.title)}</p><div class="row"><span class="chip o">⏱ 45 min</span><span class="chip y">${st.total} exercises</span></div><div class="bar"><i style="width:${pct}%"></i></div>
 <button class="btn" data-act="start" data-d="${d}">${st.done===st.total?"Restart workout":started?"Continue workout":"Start workout"}</button></div>`}
function restInfo(){const r=P.rest;return [["Why rest matters",r.why],["Sleep",r.sleep],["Hydration",r.water],["Normal daily movement",r.move]].map(([t,a])=>`<details><summary>${t}</summary><ul>${a.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></details>`).join("")}
function checklist(d){const D=P.days[d],st=dayStats(d);
 return `<h2>Exercise checklist</h2><div class="row" style="margin-bottom:8px"><span class="chip y" id="cdone">Completed ${st.done}</span><span class="chip">Remaining ${st.total-st.done}</span></div>`+D.ex.map((e,i)=>{const s=exState(d,i),n=s.sets.filter(x=>x.d).length;
 return `<div class="ex ${s.done?"done":""}"><label class="cb"><input type="checkbox" data-act="chk" data-d="${d}" data-i="${i}" ${s.done?"checked":""} aria-label="Mark ${esc(e.n)} complete"><span></span></label><button class="exmain" data-act="open" data-d="${d}" data-i="${i}"><b>${esc(e.n)}</b><small>${esc(e.sr)} · rest ${esc(e.rest)}</small><small>Sets ${n}/${setsOf(e)} · tap for details</small></button></div>`}).join("")}
function logCard(d){if(P.days[d].rest||!dayComplete(d))return "";const r=S.log.find(x=>x.id===WK()+"-"+d);
 return `<div class="card"><h3 style="color:var(--y)">🎉 Workout complete</h3><p>${r?`Saved to progress · difficulty ${r.difficulty}/5. Tap to update.`:"How hard was it? Tap to save to your progress."}</p><div class="diff">${[1,2,3,4,5].map(v=>`<button class="${r&&r.difficulty===v?"on":""}" data-act="rate" data-d="${d}" data-v="${v}">${v}</button>`).join("")}</div><small>1 = easy · 5 = very hard</small></div>`}
function body(d){return P.days[d].rest?"":checklist(d)+logCard(d)}
function todayView(){const d=TODAY();return `<div class="brand">MY FITNESS JOURNEY</div><div class="date">${new Date().toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long"})}</div>`+hero(d)+weekCard()+calStrip()+body(d)}
function weekView(){const w=weekStats();return `<div class="brand">THIS WEEK</div><div class="date">Weekly tracker</div>`+weekCard()+P.days.map((D,i)=>{const s=D.rest?null:dayStats(i);
 const chip=D.rest?`<span class="chip r">Recovery</span>`:dayComplete(i)?`<span class="chip y">✓ Done</span>`:`<span class="chip">${s.done}/${s.total}</span>`;
 return `<button class="wk ${D.rest?"rest":""}" data-act="day" data-d="${i}"><span><b>${D.name}${i===TODAY()?" · today":""}</b><br><small>${D.rest?"Complete rest day":esc(D.title)}</small></span>${chip}</button>`}).join("")}
function chart(vals,labels,o){if(!vals.length)return `<p class="muted">No data yet.</p>`;const W=320,H=150,m=24,max=o.max||Math.max(...vals,1),min=o.min||0,n=vals.length,bw=(W-2*m)/n;
 const y=v=>H-26-(v-min)/(max-min||1)*(H-56);let g="";
 if(o.line){const pts=vals.map((v,i)=>[m+bw*i+bw/2,y(v)]);g+=`<polyline fill="none" stroke="#FFC400" stroke-width="3" points="${pts.map(p=>p.join(",")).join(" ")}"/>`+pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#FF5A00"/><text x="${p[0]}" y="${p[1]-9}" fill="#fff" font-size="11" text-anchor="middle">${vals[i]}</text>`).join("")}
 else g=vals.map((v,i)=>{const x=m+bw*i+bw*.15,h=Math.max(2,H-26-y(v)),w=bw*.7;return `<rect x="${x}" y="${H-26-h}" width="${w}" height="${h}" rx="3" fill="${o.color||"#FF5A00"}"/><text x="${x+w/2}" y="${H-30-h}" fill="#fff" font-size="11" text-anchor="middle">${v}${o.suf||""}</text>`}).join("");
 return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.label}"><line x1="${m}" y1="${H-26}" x2="${W-m}" y2="${H-26}" stroke="#444"/>${g}${labels.map((l,i)=>`<text x="${m+bw*i+bw/2}" y="${H-10}" fill="#b8b8b8" font-size="10" text-anchor="middle">${l}</text>`).join("")}</svg>`}
function progressView(){const L=S.log.slice(-8),lab=L.map(r=>r.date.slice(8)+"/"+r.date.slice(5,7));
 const wk=Object.keys(S.weeks).sort().slice(-8).map(k=>{let t=0,dn=0;Object.values(S.weeks[k]).forEach(day=>Object.values(day).forEach(e=>{t++;if(e.done)dn++}));return[k,Math.round(dn/25*100)]});
 return `<div class="brand">PROGRESS</div><div class="date">Your records</div>
 <div class="card"><h3>Total reps per session</h3>${chart(L.map(r=>r.reps),lab,{label:"Reps per session"})}</div>
 <div class="card"><h3>Sets completed per session</h3>${chart(L.map(r=>r.setsDone),lab,{color:"#FFC400",label:"Sets per session"})}</div>
 <div class="card"><h3>Difficulty (1–5)</h3>${chart(L.map(r=>r.difficulty),lab,{line:1,min:1,max:5,label:"Difficulty"})}</div>
 <div class="card"><h3>Weekly completion</h3>${chart(wk.map(x=>x[1]),wk.map(x=>x[0].slice(8)+"/"+x[0].slice(5,7)),{suf:"%",max:100,color:"#FFC400",label:"Weekly completion"})}</div>
 <h2>History</h2>`+(S.log.length?S.log.slice().reverse().map(r=>`<div class="card"><div class="row"><b>${r.date} · ${r.day}</b><span class="chip o">Diff ${r.difficulty}/5</span></div><small>${esc(r.workout)}</small><p style="margin:6px 0">Sets ${r.setsDone}/${r.setsPlanned} · Reps ${r.reps} · Exercises ${r.exDone}/${r.exTotal}</p><details><summary>Exercise details</summary>${r.detail.map(x=>`<p style="margin:6px 0"><b>${esc(x.n)}</b><br><small>${x.done} sets done · ${x.sets.map(v=>v||"–").join(", ")} ${x.unit}</small></p>`).join("")}</details></div>`).join(""):`<p class="muted">No workouts logged yet. Finish a workout and rate it to save a record.</p>`)}
function settingsView(){return `<div class="brand">SETTINGS</div><div class="date">About &amp; data</div>
 <div class="card"><h3>Install on Android</h3><p>Open this app in Chrome, tap ⋮ then “Install app” or “Add to Home screen”.</p>${deferred?`<button class="btn alt" data-act="install">Install app</button>`:""}</div>
 <div class="card"><h3>Programme</h3><p>5 days a week · 45 minutes · 4:00 AM start.<br><small>Warm-up 5 min · Main workout 30 min · Finisher 5 min · Cool-down 5 min</small></p></div>
 <div class="card"><h3>Reset all data</h3><p>Deletes all checks, sets, reps and history on this device.</p><button class="btn danger" data-act="reset">Reset all data</button></div>`}
function detailView(){const {d,i}=U.ex,e=P.days[d].ex[i],s=exState(d,i);
 return `<div class="ovtop"><button data-act="close" aria-label="Back">← Back</button><span>${P.days[d].name}</span></div><div class="in"><h1 style="font-size:30px;text-transform:uppercase">${esc(e.n)}</h1>${pose(e.ill,e.n)}
 <div class="chips"><div class="a">${esc(e.sr)}<small>SETS × REPS</small></div><div class="b">${esc(e.rest)}<small>REST</small></div></div>
 <div class="card"><h3 style="color:var(--y)">Set tracker · <span>${s.sets.filter(x=>x.d).length}/${s.sets.length} sets</span></h3>${setRows(d,i)}<button class="btn alt" data-act="rest" data-v="${restSec(e)}">Start rest timer (${restSec(e)}s)</button></div>
 <div class="sec"><h3>Primary muscles</h3>${esc(e.pri)}<h3 style="margin-top:8px">Secondary muscles</h3>${esc(e.sec)}</div>
 <div class="sec"><h3>Starting position</h3>${esc(e.start)}</div><div class="sec"><h3>Step by step</h3><ol>${e.steps.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></div>
 <div class="sec"><h3>Breathing</h3>${esc(e.br)}</div><div class="sec mist"><h3>Common mistakes</h3><ul>${e.mis.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>
 <div class="sec"><h3>Easier variation</h3>${esc(e.easy)}</div><div class="sec"><h3>Safety tip</h3>${esc(e.safe)}</div></div>`}
function setRows(d,i){const e=P.days[d].ex[i],s=exState(d,i);return s.sets.map((x,k)=>`<div class="setrow ${x.d?"on":""}"><span>SET ${k+1}</span><input type="number" inputmode="numeric" min="0" data-act="reps" data-d="${d}" data-i="${i}" data-s="${k}" value="${esc(x.r)}" placeholder="${timed(e)?"actual sec":"actual reps"}" aria-label="Actual ${timed(e)?"seconds":"reps"} set ${k+1}"><button data-act="set" data-d="${d}" data-i="${i}" data-s="${k}" aria-pressed="${x.d}">${x.d?"✓ Done":"Done"}</button></div>`).join("")}
function workoutView(){const W=U.wk,d=W.d,D=P.days[d],n=D.ex.length;
 if(W.fin){const st=dayStats(d),all=st.done===st.total;return `<div class="ovtop"><button data-act="wback">← Back</button><span>Summary</span></div><div class="in"><div class="card hero"><h1>${all?"Session complete! 🎉":"Workout paused"}</h1><p>${all?"All exercises finished. Great work.":`${st.total-st.done} exercise${st.total-st.done>1?"s":""} still remaining.`}</p><p>Exercises ${st.done}/${st.total} · Sets ${st.sets}/${st.planned}</p></div>
 <h3>Difficulty</h3><div class="diff">${[1,2,3,4,5].map(v=>`<button class="${W.diff===v?"on":""}" data-act="wdiff" data-v="${v}">${v}</button>`).join("")}</div><h3>Energy level</h3><div class="diff">${[1,2,3,4,5].map(v=>`<button class="${W.energy===v?"on":""}" data-act="wen" data-v="${v}">${v}</button>`).join("")}</div>
 <button class="btn" data-act="wsave">Save to progress &amp; close</button><button class="btn ghost" data-act="wexit">Close without saving</button><div class="quote">“${P.quotes[d%4]}”</div></div>`}
 const e=D.ex[W.i],s=exState(d,W.i),last=W.i===n-1;
 return `<div class="ovtop"><button data-act="wexit" aria-label="Exit workout">✕</button><span>Exercise ${W.i+1} of ${n}</span></div><div class="in"><div class="bar"><i style="width:${Math.round((W.i+1)/n*100)}%"></i></div>
 <h1 style="font-size:32px;text-transform:uppercase">${esc(e.n)}</h1>${pose(e.ill,e.n)}<div class="chips"><div class="a">${esc(e.sr)}<small>SETS × REPS</small></div><div class="b">${esc(e.rest)}<small>REST</small></div></div>
 <div class="card"><h3 style="color:var(--y)">Sets ${s.sets.filter(x=>x.d).length}/${s.sets.length}</h3>${setRows(d,W.i)}<button class="btn alt" data-act="rest" data-v="${restSec(e)}">Start rest (${restSec(e)}s)</button></div>
 <details><summary>How to do it</summary><p><b>Start:</b> ${esc(e.start)}</p><ol>${e.steps.map(x=>`<li>${esc(x)}</li>`).join("")}</ol><p><b>Breathing:</b> ${esc(e.br)}</p><p><b>Avoid:</b> ${e.mis.map(esc).join("; ")}.</p><p><b>Easier:</b> ${esc(e.easy)}</p></details>
 <div class="two">${W.i>0?`<button class="btn ghost" data-act="wprev">← Previous</button>`:""}<button class="btn" data-act="${last?"wfinish":"wnext"}">${last?"Finish workout":"Next exercise →"}</button></div></div>`}
function confirmView(){return `<div class="modal" role="dialog" aria-modal="true"><div class="card"><h3>Reset everything?</h3><p>All progress, sets, reps and history will be permanently deleted from this device.</p><button class="btn danger" data-act="rdo">Yes, delete everything</button><button class="btn ghost" data-act="rno">Cancel</button></div></div>`}
function render(){const ov=$("#ov"),top=ov.scrollTop,t=U.tab;let h;
 if(t==="today")h=todayView();else if(t==="week")h=U.dayView!=null?`<button class="btn ghost" data-act="back" style="margin:0 0 12px">← All days</button>`+hero(U.dayView)+body(U.dayView):weekView();
 else if(t==="progress")h=progressView();else h=settingsView();
 const y=window.scrollY;$("#app").innerHTML=h;window.scrollTo(0,y);
 document.querySelectorAll("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.v===t));
 let o="";if(U.ex)o=detailView();else if(U.wk)o=workoutView();if(U.confirm)o+=confirmView();
 ov.innerHTML=o;ov.hidden=!o;ov.scrollTop=U.top0?0:top;U.top0=false;document.body.style.overflow=o?"hidden":""}
// ---------- rest timer ----------
function fmt(s){return Math.floor(s/60)+":"+pad(s%60)}
function startRest(sec){R={end:Date.now()+sec*1000,total:sec};tick()}
function beep(){try{const a=new(window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=880;g.gain.value=.2;o.start();setTimeout(()=>{o.stop();a.close()},400)}catch(e){}if(navigator.vibrate)navigator.vibrate([200,100,200])}
function tick(){const b=$("#rest");document.body.classList.toggle("resting",!!R);if(!R){b.hidden=true;return}const left=Math.ceil((R.end-Date.now())/1000);
 if(left<=0){R=null;b.hidden=true;document.body.classList.remove("resting");beep();toast("Rest over – next set!");return}
 b.hidden=false;$("#rt").textContent=fmt(left);$("#rb").style.width=Math.min(100,left/R.total*100)+"%"}
setInterval(tick,250);
// ---------- events ----------
document.addEventListener("click",ev=>{const el=ev.target.closest("[data-act]");if(!el||el.tagName==="INPUT")return;const a=el.dataset.act,d=+el.dataset.d,i=+el.dataset.i,v=el.dataset.v;
 switch(a){
 case"tab":U.tab=v;U.dayView=null;window.scrollTo(0,0);break;
 case"goday":U.tab="week";U.dayView=d;window.scrollTo(0,0);break;
 case"day":U.dayView=d;window.scrollTo(0,0);break;case"back":U.dayView=null;break;
 case"open":U.ex={d,i};U.top0=true;break;case"close":U.ex=null;break;
 case"start":{U.top0=true;const D=P.days[d];let k=D.ex.findIndex((e,j)=>!exState(d,j).done);U.wk={d,i:k<0?0:k,fin:false};break}
 case"wnext":U.wk.i++;U.top0=true;break;case"wprev":U.wk.i--;U.top0=true;break;case"wfinish":U.wk.fin=true;U.top0=true;break;case"wback":U.wk.fin=false;U.top0=true;break;case"wexit":U.wk=null;break;
 case"wdiff":U.wk.diff=+v;break;case"wen":U.wk.energy=+v;break;
 case"wsave":logDay(U.wk.d,U.wk.diff,U.wk.energy);U.wk=null;toast("Saved to progress");break;
 case"set":toggleSet(d,i,+el.dataset.s);break;
 case"rest":startRest(+v);return;
 case"radd":if(R){R.end+=15000;R.total+=15;tick()}return;case"rskip":R=null;tick();return;
 case"rate":logDay(d,+v);toast("Saved to progress");break;
 case"reset":U.confirm=true;break;case"rno":U.confirm=false;break;
 case"rdo":S=fresh();try{localStorage.removeItem(KEY)}catch(e){}save();U.confirm=false;U.ex=null;U.wk=null;U.dayView=null;R=null;tick();toast("All data reset");break;
 case"install":if(deferred){deferred.prompt();deferred=null}break;
 default:return}
 render()});
document.addEventListener("change",ev=>{const el=ev.target,a=el.dataset.act;if(!a)return;
 if(a==="chk"){toggleEx(+el.dataset.d,+el.dataset.i,el.checked);render()}
 else if(a==="reps"){setReps(+el.dataset.d,+el.dataset.i,+el.dataset.s,el.value);render()}});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;if(U.tab==="settings")render()});
if("serviceWorker" in navigator&&location.protocol!=="file:")window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
render();
