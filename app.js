const TOTAL=30*60; let remaining=TOTAL, running=false, interval=null; let fired=new Set(); let wakeLock=null;
const events=[
{t:1800,tag:"START",cls:"blue",msg:"Match start. Jungle 1, three top bulwark. Jungle 2, three bottom bulwark. One each from Goose links up."},
{t:1665,tag:"OUTPOST",cls:"gold",msg:"Outposts in fifteen seconds. Jungle 1 top outpost. Jungle 2 bottom outpost."},
{t:1650,tag:"OUTPOST",cls:"gold",msg:"Outposts active. Secure top and bottom outposts."},
{t:1560,tag:"BOSS",cls:"purple",msg:"Boss window active. Collapse if called."},
{t:1545,tag:"JUNGLE",cls:"orange",msg:"Move to jungle objectives. Jungle cycle in fifteen seconds."},
{t:1500,tag:"JUNGLE",cls:"orange",msg:"Jungle cycle active. Jungle 1 enemy jungles. Jungle 2 home jungles."},
{t:1245,tag:"JUNGLE",cls:"orange",msg:"Move to jungle objectives. Jungle cycle in fifteen seconds."},
{t:1200,tag:"JUNGLE",cls:"orange",msg:"Jungle cycle active. Jungle 1 enemy jungles. Jungle 2 home jungles."},
{t:1005,tag:"BOSS",cls:"purple",msg:"Boss window in forty five seconds. Prepare to collapse if called."},
{t:960,tag:"BOSS",cls:"purple",msg:"Boss window active. Collapse if called."},
{t:945,tag:"JUNGLE",cls:"orange",msg:"Move to jungle objectives. Jungle cycle in fifteen seconds."},
{t:900,tag:"JUNGLE",cls:"orange",msg:"Jungle cycle active. Jungle 1 enemy jungles. Jungle 2 home jungles."},
{t:645,tag:"JUNGLE",cls:"orange",msg:"Move to jungle objectives. Jungle cycle in fifteen seconds."},
{t:600,tag:"JUNGLE",cls:"orange",msg:"Jungle cycle active. Jungle 1 enemy jungles. Jungle 2 home jungles."},
{t:345,tag:"JUNGLE",cls:"orange",msg:"Final jungle rotation soon. Move to jungle objectives."},
{t:300,tag:"JUNGLE",cls:"orange",msg:"Final jungle cycle active. Jungle 1 enemy jungles. Jungle 2 home jungles."}
];
function fmt(s){return Math.floor(s/60).toString().padStart(2,"0")+":"+(s%60).toString().padStart(2,"0")}
function renderTimeline(){const el=document.getElementById("timelineRows");el.innerHTML="";for(const ev of events){const row=document.createElement("div");row.className="row";row.id="ev-"+ev.t;row.innerHTML=`<div class="time">${fmt(ev.t)}</div><div class="tag ${ev.cls}">${ev.tag}</div><div>${ev.msg}</div>`;el.appendChild(row)}}
function update(){document.getElementById("clock").textContent=fmt(remaining);const next=events.filter(e=>e.t<=remaining).sort((a,b)=>b.t-a.t)[0];const upcoming=events.filter(e=>e.t<remaining).sort((a,b)=>b.t-a.t)[0];document.querySelectorAll(".row").forEach(r=>r.classList.remove("current"));if(next){document.getElementById("phase").textContent=next.tag+" — "+next.msg;const row=document.getElementById("ev-"+next.t);if(row)row.classList.add("current")}document.getElementById("next").textContent=upcoming?"Next: "+fmt(upcoming.t)+" — "+upcoming.msg:"Next: End";for(const ev of events){if(remaining===ev.t&&!fired.has(ev.t)){fired.add(ev.t);announce(ev.msg)}}}
async function requestWakeLock(){try{if("wakeLock" in navigator) wakeLock=await navigator.wakeLock.request("screen")}catch(e){}}
function startTimer(){if(running)return;running=true;requestWakeLock();update();interval=setInterval(()=>{if(remaining>0){remaining--;update()}else{pauseTimer();announce("Match timer complete.")}},1000)}
function pauseTimer(){running=false;if(interval)clearInterval(interval);if(wakeLock){wakeLock.release();wakeLock=null}}
function resetTimer(){pauseTimer();remaining=TOTAL;fired.clear();update()}
function beep(){try{const ctx=new (window.AudioContext||window.webkitAudioContext)();const osc=ctx.createOscillator();const gain=ctx.createGain();osc.frequency.value=880;gain.gain.value=.08;osc.connect(gain);gain.connect(ctx.destination);osc.start();setTimeout(()=>{osc.stop();ctx.close()},180)}catch(e){}}
function announce(text){if(document.getElementById("beepOn").checked)beep();if(document.getElementById("voiceOn").checked)speak(text)}
let voices=[];
function loadVoices(){if(!("speechSynthesis" in window))return;voices=window.speechSynthesis.getVoices();const select=document.getElementById("voiceSelect");select.innerHTML="";const preferred=voices.map((v,i)=>({v,i})).sort((a,b)=>score(b.v.name)-score(a.v.name));for(const item of preferred){const opt=document.createElement("option");opt.value=item.i;opt.textContent=item.v.name+" — "+item.v.lang;select.appendChild(opt)}if(preferred.length)select.value=preferred[0].i}
function score(name){name=name.toLowerCase();let s=0;if(name.includes("natural"))s+=8;if(name.includes("aria"))s+=7;if(name.includes("jenny"))s+=7;if(name.includes("guy"))s+=6;if(name.includes("zira"))s+=5;if(name.includes("samantha"))s+=5;if(name.includes("google us english"))s+=4;if(name.includes("microsoft"))s+=3;if(name.includes("english"))s+=2;return s}
function speak(text){if(!("speechSynthesis" in window))return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);const select=document.getElementById("voiceSelect");const selected=select&&voices[Number(select.value)]?voices[Number(select.value)]:null;if(selected)u.voice=selected;u.rate=Number(document.getElementById("rate")?.value||.90);u.pitch=Number(document.getElementById("pitch")?.value||1.05);u.volume=1;window.speechSynthesis.speak(u)}
if("speechSynthesis" in window){loadVoices();window.speechSynthesis.onvoiceschanged=loadVoices}
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js"))}
renderTimeline();update();
