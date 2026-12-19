(function(){var $=function(id){return document.getElementById(id)};
var f={name:$("name"),code:$("code"),time:$("time"),club:$("club"),agree:$("agree"),pass:$("pass")};
var cur=1,dodges=0,MAX=5,lastOk=0,chaosDone=false,chaosRunning=false,posX=0,posY=0;
var rules=[
{t:"Rule 1: Name has 3+ letters and nothing else (no digits, no spaces). Yes, even though the hint says 1234.",ok:function(){return /^[A-Za-z]{3,}$/.test(f.name.value.trim())},bad:function(){var v=f.name.value.trim();if(!v)return null;if(/\d/.test(v))return "Bro, that name looks suspicious. Numbers are not a name.";if(v.length<3)return "Is that a name or a sneeze? Use at least 3 letters.";return "Letters only, hero. No spaces or symbols."}},
{t:"Rule 2: Name starts with a capital letter. Even superheroes have standards.",ok:function(){return /^[A-Z]/.test(f.name.value.trim())},bad:function(){return "Capital letter first. Your name is not a text message."}},
{t:"Rule 3: Club Code is exactly 4 digits. Yes, even though the hint says Aarav.",ok:function(){return /^\d{4}$/.test(f.code.value.trim())},bad:function(){return f.code.value.trim()?"That is not a 4-digit code, champ.":null}},
{t:"Rule 4 (Chapter 2): Pick a time, pick a club, and agree to not read the terms.",ok:function(){return !!f.time.value&&!!f.club.value&&f.agree.checked},bad:function(){return "Preferences incomplete. We cannot ignore you until you choose."}},
{t:"Rule 5 (Chapter 3): Passphrase has 8+ characters, the word \"please\" and a digit.",ok:function(){var p=f.pass.value;return p.length>=8&&/please/i.test(p)&&/\d/.test(p)},bad:function(){return f.pass.value?"Passphrase needs 8+ characters, the word \"please\" and a digit.":null}}];
function firstFail(){for(var i=0;i<rules.length;i++){if(!rules[i].ok())return i}return rules.length}
function allOk(){return firstFail()===rules.length}
function render(){var ff=firstFail(),html="";for(var i=0;i<=Math.min(ff,rules.length-1);i++){var ok=rules[i].ok();html+='<li class="'+(ok?"ok":"bad")+'"><span class="ic">'+(ok?"\u2713":"!")+'</span><span>'+rules[i].t+'</span></li>'}
$("rules").innerHTML=html;$("pv-name").textContent=f.name.value.trim()||"Your Name Here";$("pv-club").textContent=f.club.value||"No club yet (commitment issues?)";
$("pv-no").textContent="ID: "+(f.code.value.trim()||"----");var state="waiting",badge="PENDING",txt;
if(ff===rules.length){txt="Pass looks legit. Suspiciously legit.";state="good";badge="VALID"}else{var b=rules[ff].bad();
if(b!==null){txt=b;state="error";badge="INVALID"}else if(ff>lastOk&&ff>0){txt="Finally, one thing right.";state="good";badge="PARTIAL"}else if(ff===0){txt="Waiting for a name. No pressure."}else{txt="Waiting for you. We have time. Do you?"}}
lastOk=ff;baseMood=(state==="error")?"bad":"idle";setMood(baseMood);$("pv-badge").dataset.state=state;$("pv-badge").textContent=badge;$("pv-status").textContent=txt}
function show(n){cur=n;document.querySelectorAll(".step").forEach(function(s){s.classList.toggle("active",+s.dataset.step===n)});
document.querySelectorAll(".pill").forEach(function(p){p.classList.toggle("on",+p.dataset.p===n)});
$("progress-text").textContent={1:"Step 3 of 2",2:"Step 2 of 2",3:"Step 1 of 2"}[n];$("bar-fill").style.width={1:"100%",2:"66%",3:"33%"}[n];
$("msg1").textContent=$("msg2").textContent=$("msg3").textContent="";if(n===3)placeButton(false)}
document.querySelectorAll("[data-next]").forEach(function(b){b.addEventListener("click",function(){var to=+b.dataset.next;
if(to>cur){if(cur===1&&!(rules[0].ok()&&rules[1].ok()&&rules[2].ok())){var i=!rules[0].ok()?0:!rules[1].ok()?1:2;$("msg1").textContent=rules[i].bad()||"Fill in both fields first.";voice("blocked");return}
if(cur===2){for(var q=3;q<8;q++){if(!rules[q].ok()){$("msg2").textContent=q===3?"Choose a time, a club, and tick the first checkbox to continue.":(rules[q].bad()||"Answer every question on this page.");voice("blocked");return}}}}if(to>cur&&(cur===1||cur===2)){voice("next");startLoading(to);return}voice("back");show(to)})});
["input","change"].forEach(function(ev){Object.keys(f).forEach(function(k){f[k].addEventListener(ev,render)})});
var btn=$("submit-btn"),arena=$("arena");
function setPos(x,y){posX=x;posY=y;btn.style.transform="translate("+x+"px,"+y+"px)"}
function placeButton(r){if(!r){setPos(0,0);return}
var bw=btn.offsetWidth,bh=btn.offsetHeight,bl=btn.offsetLeft,bt=btn.offsetTop,
minX=4-bl,maxX=arena.clientWidth-4-bw-bl,minY=4-bt,maxY=arena.clientHeight-4-bh-bt,x,y,t=0;
if(maxX<minX)maxX=minX;if(maxY<minY)maxY=minY;
do{x=minX+Math.random()*(maxX-minX);y=minY+Math.random()*(maxY-minY);t++}while(t<12&&Math.abs(x-posX)<bw*.9&&Math.abs(y-posY)<bh*1.2);setPos(x,y)}
function keepInBox(){if(!arena.clientWidth)return;var bw=btn.offsetWidth,bh=btn.offsetHeight,bl=btn.offsetLeft,bt=btn.offsetTop,
minX=4-bl,maxX=Math.max(minX,arena.clientWidth-4-bw-bl),minY=4-bt,maxY=Math.max(minY,arena.clientHeight-4-bh-bt);
setPos(Math.min(Math.max(posX,minX),maxX),Math.min(Math.max(posY,minY),maxY))}
var shy=["The Submit button is feeling shy.","Too slow! It moved again.","It saw you coming.","It is getting tired. Almost there.","Last dodge. It respects you now."];
function dodge(e){if(!allOk()||dodges>=MAX||chaosRunning)return false;if(e&&e.cancelable)e.preventDefault();dodges++;placeButton(true);voice("dodge");var left=MAX-dodges;
$("dodge-count").textContent=left>0?(shy[dodges]+" Dodges left: "+left):"Submit has stopped moving. Click it now!";if(left===0){btn.textContent="Fine. Click me.";placeButton(false)}return true}
btn.addEventListener("pointerenter",function(e){if(e.pointerType!=="touch")dodge(e)});btn.addEventListener("pointerdown",function(e){if(e.pointerType==="touch")dodge(e)});
btn.addEventListener("focus",function(){if(allOk()&&dodges<MAX)dodge()});
btn.addEventListener("click",function(e){if(!allOk()){var i=firstFail();voice("blocked");$("msg3").textContent="Not yet! "+(rules[i].bad()||"Finish the rules on the right first.");return}
if(dodges<MAX){dodge(e);return}if(chaosRunning)return;if(!chaosDone){startChaos();return}finish()});
var overlay=$("chaos"),modal=overlay.querySelector(".modal"),title=$("chaos-title"),text=$("chaos-text"),timer=$("chaos-timer"),bar=$("chaos-bar");
function runPhase(s,tick,done){var left=s;tick(left,s);var id=setInterval(function(){left--;if(left<=0){clearInterval(id);done();return}tick(left,s)},1000)}
function setBar(l,t){bar.style.width=((t-l)/t*100)+"%"}
function startChaos(){voice("chaos");chaosRunning=true;btn.disabled=true;overlay.hidden=false;modal.classList.remove("wash");$("chaos-img").hidden=true;$("hands-img").hidden=true;title.textContent="Hold on, hero!";timer.textContent="";bar.style.width="0";
runPhase(5,function(l,t){text.textContent="5 seconds, please. Take a breath... ("+l+")";setBar(l,t)},function(){title.textContent="Timer started";
runPhase(5,function(l,t){text.textContent="Counting down...";timer.textContent=l;setBar(l,t)},function(){modal.classList.add("wash");$("chaos-img").hidden=false;title.textContent="Important notice";startFlush();timer.textContent="";
runPhase(10,function(l,t){text.textContent="GO TO WASHROOM FIRST";setBar(l,t)},function(){stopFlush();$("chaos-img").hidden=true;$("hands-img").hidden=false;title.textContent="One more thing";startHands();runPhase(10,function(l,t){text.textContent="NOW WASH YOUR DIRTY HANDS";setBar(l,t)},function(){stopHands();overlay.hidden=true;$("hands-img").hidden=true;chaosRunning=false;chaosDone=true;btn.disabled=false;btn.classList.add("ready");btn.textContent="Submit (it works now!)";setPos(0,0);$("dodge-count").textContent="Glitch over. Submit works now. Click it!"})})})})}
function finish(){voice("finish");$("portal").style.display="none";$("receipt").style.display="block";$("r-name").textContent=f.name.value.trim();$("r-club").textContent=f.club.value;$("r-code").textContent=f.code.value.trim();$("r-time").textContent=f.time.value;
$("r-id").textContent="CLUB-"+f.code.value.trim()+"-"+Math.random().toString(36).slice(2,6).toUpperCase();$("r-surprise").textContent=$("surprise").checked?"Thank you for looking surprised. Oscar-worthy.":"You did not look surprised. Noted."}
$("again").addEventListener("click",function(){location.reload()});
var rm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,
lines=["our keyboard gremlin is reading over your shoulder.","typing detected. Approved (barely).","did the letters just wiggle? Probably not.","static on the line. Keep typing, hero.","the name field is buffering your personality."],
gi=0,kc=0,gT,scr={},CH="#@%&$?!*<>/";
function glitch(el){if(rm)return;el.classList.remove("glitch");void el.offsetWidth;el.classList.add("glitch");clearTimeout(gT);gT=setTimeout(function(){el.classList.remove("glitch")},330)}
function scramble(el){if(rm)return;var fin=el.textContent,n=0,steps=4;clearInterval(scr[el.id]);
scr[el.id]=setInterval(function(){n++;if(n>=steps){clearInterval(scr[el.id]);el.textContent=fin;return}
el.textContent=fin.split("").map(function(ch){return(ch===" "||Math.random()<n/steps)?ch:CH.charAt(Math.floor(Math.random()*CH.length))}).join("")},80)}
f.name.addEventListener("input",function(){kc++;glitch(f.name);if(Math.random()<.6)scramble($("pv-name"));if(kc%4===1)$("gremlin").textContent="Gremlin says: "+lines[gi++%lines.length]});
f.code.addEventListener("input",function(){glitch(f.code);if(Math.random()<.6)scramble($("pv-no"))});
var nx=document.querySelector('[data-step="1"] [data-next]');
setInterval(function(){if(cur!==1||rm)return;nx.textContent="N3xt?!";setTimeout(function(){nx.textContent="Next!"},260)},4500);
window.addEventListener("resize",keepInBox);
var loading=false,baseMood="idle",moodT,HAM='<svg viewBox="0 0 160 120" width="160" height="120" role="img" aria-label="A hamster running on a wheel"><g class="spin"><circle cx="80" cy="60" r="46" fill="none" stroke="#1b1020" stroke-width="5"/><path d="M80 14v92M34 60h92M47 27l66 66M113 27L47 93" stroke="#1b1020" stroke-width="3"/></g><ellipse cx="80" cy="82" rx="22" ry="16" fill="#ffb347" stroke="#1b1020" stroke-width="4"/><circle cx="96" cy="70" r="12" fill="#ffb347" stroke="#1b1020" stroke-width="4"/><circle cx="92" cy="58" r="5" fill="#ff6fa5" stroke="#1b1020" stroke-width="3"/><circle cx="99" cy="68" r="2.5" fill="#1b1020"/><path d="M60 94l-6 8M92 96l6 8" stroke="#1b1020" stroke-width="4" stroke-linecap="round"/><path d="M6 112h148" stroke="#1b1020" stroke-width="4"/></svg>',SNA='<svg viewBox="0 0 170 110" width="170" height="110" role="img" aria-label="A very slow snail"><path d="M6 96h158" stroke="#1b1020" stroke-width="4"/><g class="snail-body"><path d="M24 94c0-14 10-22 26-22h66c0 0-4 22-34 22z" fill="#9be15d" stroke="#1b1020" stroke-width="4"/><circle cx="100" cy="56" r="30" fill="#ff9ecf" stroke="#1b1020" stroke-width="4"/><path d="M100 56a5 5 0 1 1 5 5a10 10 0 1 1-10-10a16 16 0 1 1 16 16" fill="none" stroke="#1b1020" stroke-width="3"/><path d="M32 74l-6-22M44 74l2-24" stroke="#1b1020" stroke-width="4" stroke-linecap="round"/><circle cx="26" cy="48" r="5" fill="#fff" stroke="#1b1020" stroke-width="3"/><circle cx="46" cy="46" r="5" fill="#fff" stroke="#1b1020" stroke-width="3"/></g><text x="124" y="22" font-family="Bangers,Impact,sans-serif" font-size="18" fill="#c1122b">FAST!</text></svg>';
function setMood(m){document.querySelectorAll(".mascot").forEach(function(s){s.dataset.mood=m})}
function bump(){setMood("shock");clearTimeout(moodT);moodT=setTimeout(function(){setMood(baseMood)},700)}
var LM={1:["Asking the hamster to run faster...","The hamster wants a snack break.","Hamster is back. The wheel is spinning.","Almost there. (That was a lie.)","Finishing up. Probably."],2:["Waking up the snail...","The snail is stretching.","The snail is doing its best.","Racing a very fast snail...","Snail crossed the line. Allegedly."]};
var ETA=["Estimated time: 3 seconds","Estimated time: 2 seconds","Estimated time: 3 seconds","Estimated time: 1 second","Estimated time: unknown","Estimated time: soon-ish"];
var PCT=[7,18,29,44,58,73,99,99,34,100];
function setLoad(t,from){var p=t?PCT[t-1]:0;$("loader-bar").style.width=p+"%";$("loader-pct").textContent=p+"%";$("loader-msg").textContent=LM[from][Math.min(4,Math.floor(t/2))];$("loader-eta").textContent=ETA[t%ETA.length]}
function startLoading(to){if(loading)return;loading=true;var from=cur,ov=$("loader"),t=0;
$("loader-art").innerHTML=from===1?HAM:SNA;$("loader-cancel").textContent="Cancel";ov.hidden=false;setLoad(0,from);
var id=setInterval(function(){t++;setLoad(t,from);if(t>=10){clearInterval(id);setTimeout(function(){ov.hidden=true;loading=false;show(to)},450)}},1000)}
$("loader-cancel").addEventListener("click",function(){this.textContent="Cancel (also loading...)"});
f.name.addEventListener("input",bump);f.code.addEventListener("input",bump);
[f.time,f.club].forEach(function(el){el.addEventListener("change",function(){glitch(el);bump()})});
var agreeSpan=f.agree.parentNode.querySelector("span"),agreeTxt=agreeSpan.textContent,aT;
f.agree.addEventListener("change",function(){bump();if(!f.agree.checked)return;agreeSpan.textContent="Wait, did you even read it? (nobody did)";clearTimeout(aT);aT=setTimeout(function(){agreeSpan.textContent=agreeTxt},1600)});
var nameHint=document.querySelector('[data-step="1"] .hint'),hintTxt=nameHint.textContent;
setInterval(function(){if(cur!==1||loading||rm)return;nameHint.textContent="e.g., 4321 (even worse)";setTimeout(function(){nameHint.textContent=hintTxt},1200)},6000);
var TS=["Autosave failed successfully.","Your form is 3% more suspicious.","Fun fact: nobody reads these.","Reminder: the hints lie.","Your session expires in infinity seconds.","Gremlin count in this form: 1."],ti=0,toast=$("toast");
setInterval(function(){if((cur!==1&&cur!==2)||loading)return;toast.textContent=TS[ti++%TS.length];toast.hidden=false;setTimeout(function(){toast.hidden=true},3000)},9000);
rules.splice(4,0,
{t:"Rule 5 (Chapter 2): Favorite number is 1 to 10, but not 3, 5 or 7. They are sensitive.",ok:function(){var v=f.fav.value.trim();return /^\d+$/.test(v)&&+v>=1&&+v<=10&&[3,5,7].indexOf(+v)<0},bad:function(){var v=f.fav.value.trim();if(!v)return null;if([3,5,7].indexOf(+v)>=0)return "Not 3, 5 or 7. They are sensitive.";return "A number from 1 to 10, please. Just digits."}},
{t:"Rule 6 (Chapter 2): Type the word robot backwards to prove you are human.",ok:function(){return f.back.value.trim().toLowerCase()==="tobor"},bad:function(){return f.back.value.trim()?"That is not robot backwards. A robot would know.":null}},
{t:"Rule 7 (Chapter 2): Why join? At least 15 characters, and the word because is banned.",ok:function(){var v=f.why.value.trim();return v.length>=15&&!/because/i.test(v)},bad:function(){var v=f.why.value.trim();if(!v)return null;if(/because/i.test(v))return "The word because is banned. We are petty.";return "Tell us more. 15 characters minimum."}},
{t:"Rule 8 (Chapter 2): Pick a gender, then confirm it again. Both answers must match, even though the list reshuffles every time you open it.",ok:function(){return !!f.gender.value&&f.gender.value===f.gender2.value},bad:function(){if(!f.gender.value||!f.gender2.value)return null;return "Those two answers do not match. The list moved, we know. Pick again."}});
rules[rules.length-1].t="Rule 9 (Chapter 3): Passphrase has 8+ characters, the word \"please\" and a digit.";
["fav","back","why","gender","gender2"].forEach(function(id){var el=f[id]=$(id);el.addEventListener("input",function(){glitch(el);bump()});["input","change"].forEach(function(ev){el.addEventListener(ev,render)})});
function shuffleSel(sel){var ops=Array.prototype.slice.call(sel.options).filter(function(o){return !o.disabled});for(var i=ops.length-1;i>0;i--){var k=Math.floor(Math.random()*(i+1)),t=ops[i];ops[i]=ops[k];ops[k]=t}ops.forEach(function(o){sel.appendChild(o)})}
["gender","gender2"].forEach(function(id){var s=$(id);s.addEventListener("focus",function(){shuffleSel(s)});s.addEventListener("change",function(){shuffleSel(s)})});
setInterval(function(){if(cur===2&&!loading)scramble($("gender-q"))},5000);
var VO={
next:[["Ooh, you clicked Next. Bold move.",1.9,1.1],["Next! As if it will be that easy.",1.8,1.2],["Loading your disappointment.",.5,.7],["Good luck on the next page, champ.",1.7,1.0]],
back:[["Running away already?",.3,.7],["Going backwards. Just like the progress bar.",.4,.8],["Back? Coward.",.3,.6]],
blocked:[["Nope. Read the rules.",1.9,1.3],["Wrong. Try harder.",.4,.7],["The rules are on the right. They are not decoration.",1.6,1.0],["Not yet, champ.",1.9,.9]],
dodge:[["Missed me!",2,1.4],["Too slow!",1.9,1.5],["Nope!",2,1.6],["Haha. Try again.",1.8,1.2],["I saw you coming.",1.7,1.0]],
chaos:[["Hold on, hero. Be patient.",.5,.6]],
finish:[["Fine. You win. Barely.",1.3,.8]],
cancel:[["Cancel is also loading.",1.6,.9],["Nice try. Nobody cancels here.",.4,.8]],
on:[["Voices are on. You are welcome.",1.9,1.1]]};
var voiceOn=true;
function voice(k){if(!voiceOn||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;var a=VO[k];if(!a)return;var v=a[Math.floor(Math.random()*a.length)];
try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(v[0]);u.pitch=v[1];u.rate=v[2];u.volume=1;u.lang="en-US";speechSynthesis.speak(u)}catch(err){}}
$("loader-cancel").addEventListener("click",function(){voice("cancel")});
var stBtn=$("sound-toggle");stBtn.addEventListener("click",function(){voiceOn=!voiceOn;stBtn.textContent="Sound: "+(voiceOn?"ON":"OFF");if(voiceOn)voice("on");else{stopFlush();stopHands()}});
var actx=null,flushNodes=null,handsTimer=null;
function audioCtx(){if(!actx){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;actx=new AC()}if(actx.state==="suspended")actx.resume();return actx}
document.addEventListener("click",function(){audioCtx()},{once:true});
function startFlush(){if(!voiceOn)return;var a=audioCtx();if(!a)return;stopFlush();var t=a.currentTime,n=a.sampleRate*10,buf=a.createBuffer(1,n,a.sampleRate),d=buf.getChannelData(0);
for(var i=0;i<n;i++)d[i]=Math.random()*2-1;
var src=a.createBufferSource();src.buffer=buf;
var bp=a.createBiquadFilter();bp.type="bandpass";bp.Q.value=.8;
bp.frequency.setValueAtTime(400,t);bp.frequency.linearRampToValueAtTime(1800,t+1.2);bp.frequency.linearRampToValueAtTime(900,t+4);bp.frequency.linearRampToValueAtTime(500,t+8);bp.frequency.linearRampToValueAtTime(2500,t+10);
var g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.7,t+.4);g.gain.setValueAtTime(.7,t+3.5);g.gain.linearRampToValueAtTime(.35,t+6);g.gain.linearRampToValueAtTime(.15,t+8);g.gain.linearRampToValueAtTime(.05,t+9.5);g.gain.linearRampToValueAtTime(0,t+10);
var lfo=a.createOscillator(),lg=a.createGain();lfo.frequency.value=7;lg.gain.value=.15;lfo.connect(lg);lg.connect(g.gain);
src.connect(bp);bp.connect(g);g.connect(a.destination);lfo.start(t);lfo.stop(t+10);src.start(t);src.stop(t+10);
flushNodes={src:src,lfo:lfo,g:g}}
function stopFlush(){if(!flushNodes)return;try{flushNodes.g.gain.cancelScheduledValues(0);flushNodes.g.gain.value=0;flushNodes.src.stop();flushNodes.lfo.stop()}catch(err){}flushNodes=null}
function startHands(){stopHands();if(!voiceOn||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;var n=0;
function say(){try{var u=new SpeechSynthesisUtterance("Wash your damn hands");u.pitch=[.6,1.8,1,.4][n%4];u.rate=[.9,1.3,1,.7][n%4];u.lang="en-US";speechSynthesis.speak(u)}catch(err){}n++}
try{speechSynthesis.cancel()}catch(err){}
say();handsTimer=setInterval(say,2000)}
function stopHands(){clearInterval(handsTimer);try{speechSynthesis.cancel()}catch(err){}}
show(1);render()})();