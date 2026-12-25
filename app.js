const KEY="sdc_christmas_v1";
const $=id=>document.getElementById(id);
const defaultState={eventName:"SDC CHRISTMAS 2026",eventDate:"",duration:8,sound:"on",noRepeatAnim:true,noReciprocal:true,givers:[],draws:[],started:false,currentRecipientId:null,lastAnim:-1,firstRecipientId:null,drawPlan:[],activeDrawPlan:[],planStartIndex:0,planValidated:false,adhocGifts:[],adhocExtraEligible:[],adhocAttendance:{},adhocAttendanceLocked:false,adhocDraws:[],adhocStarted:false,adhocSpinSeconds:20,adhocMystery:false,adhocWheelOrder:[]};
let state=load();
let cinemaTimers=[];let cinemaRunToken=0;
const santaTypes=[{name:"Sneaky Santa",emoji:"🤫🎅",cls:"anim-sneaky"},{name:"Speedy Santa",emoji:"💨🎅",cls:"anim-speedy"},{name:"Snow Slider",emoji:"⛷️🎅",cls:"anim-slide"},{name:"Surprise Santa",emoji:"🎁🎅",cls:"anim-surprise"},{name:"Cheeky Santa",emoji:"😜🎅",cls:"anim-cheeky"},{name:"Santa Spin",emoji:"🌀🎅",cls:"anim-spin"},{name:"Chimney Santa",emoji:"🎅🏠",cls:"anim-chimney"},{name:"Flying Santa",emoji:"🛷🎅",cls:"anim-flying"},{name:"Innocent Santa",emoji:"😇🎅",cls:"anim-innocent"},{name:"Bye Bye Santa",emoji:"👋🎅",cls:"anim-bye"}];
function rotateDrawPlan(plan,start){if(!Array.isArray(plan)||!plan.length)return [];const n=((Number(start)||0)%plan.length+plan.length)%plan.length;return plan.slice(n).concat(plan.slice(0,n))}
function load(){try{const saved=JSON.parse(localStorage.getItem(KEY)||"{}");const loaded={...defaultState,...saved};if(loaded.started&&Array.isArray(loaded.drawPlan)&&loaded.drawPlan.length){let plan=Array.isArray(loaded.activeDrawPlan)?loaded.activeDrawPlan:[];if(plan.length!==loaded.drawPlan.length){const first=loaded.firstRecipientId;const start=loaded.drawPlan.findIndex(step=>step.recipientId===first);if(start>=0)plan=rotateDrawPlan(loaded.drawPlan,start)}const n=Array.isArray(loaded.draws)?loaded.draws.length:0;const historyOk=plan.length===loaded.drawPlan.length&&loaded.draws.every((d,i)=>{const step=plan[i];return step&&d.giverId===step.giverId&&d.recipientId===step.recipientId&&Number(d.unitNo)===Number(step.unitNo)&&Number(d.giftNo)===Number(step.giftNo)});if(historyOk){loaded.activeDrawPlan=plan;loaded.planStartIndex=0;loaded.planValidated=true;loaded.currentRecipientId=n<plan.length?plan[n].recipientId:null}else loaded.planValidated=false;}return loaded}catch(e){return structuredClone(defaultState)}}
function save(){localStorage.setItem(KEY,JSON.stringify(state));renderAll()}
function id(){return "g"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function totalGifts(){return state.givers.reduce((n,g)=>n+g.qty,0)}
function drawnCount(){return state.draws.length}
function remainingUnits(){return Math.max(0,totalGifts()-drawnCount())}
function updateDrawActionLabel(main){const b=$("drawAction");const label=$("remainingGiftLabel");const mainEl=b.querySelector(".draw-button-main");if(mainEl)mainEl.textContent=main||b.dataset.main||"🎁 TAP YOUR GIFT";if(label)label.textContent=(!state.draws.length ? "TOTAL OF "+totalGifts()+" GIFTS" : "REMAINING "+remainingUnits()+" GIFTS");}
function giverName(gid){return state.givers.find(g=>g.id===gid)?.name||"Unknown"}
function showToast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function page(name){if(name!=="draw"&&document.body.classList.contains("santa-animation-active"))cancelCinema();document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));document.querySelectorAll("[data-page]").forEach(b=>b.classList.toggle("selected",b.dataset.page===name));document.body.classList.toggle("draw-mode",name==="draw"&&remainingUnits()>0&&!(state.started&&remainingUnits()===0&&drawHistoryChainValid(true)));document.body.classList.toggle("main-draw-complete",name==="draw"&&state.started&&remainingUnits()===0&&drawHistoryChainValid(true));window.scrollTo({top:0,behavior:"smooth"});if(name==="draw"){if(state.draws.length)showSavedResult(state.draws[state.draws.length-1]);else renderDraw()}if(name==="results")renderResults();if(name==="home")renderHome()}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>page(b.dataset.page)));
// Explicit Results navigation: keep every Results entry point wired to the same renderer.
document.querySelectorAll('[data-page="results"]').forEach(b=>{b.onclick=e=>{e.preventDefault();page("results");renderResults();};});
if($("resultsFromReveal"))$("resultsFromReveal").addEventListener("click",()=>{page("results");renderResults()});
$("addGiver").onclick=()=>{let name=$("giverName").value.trim(),qty=Math.floor(+$("giverQty").value);if(!name)return showToast("Enter a contributor name.");if(!Number.isFinite(qty)||qty<1||qty>30)return showToast("Quantity must be 1–30.");if(state.givers.some(g=>g.name.toLowerCase()===name.toLowerCase()))return showToast("This name is already registered.");state.givers.push({id:id(),no:Math.max(0,...state.givers.map(g=>Number(g.no)||0))+1,name,qty});$("giverName").value="";$("giverQty").value="1";save();showToast("Gift giver added.")};
$("clearGivers").onclick=()=>{if(!confirm("CLEAR ALL DATA? This permanently removes every giver, gift quantity, draw result and event progress from this device. Export a backup first if needed."))return;localStorage.removeItem(KEY);state=structuredClone(defaultState);save();syncSetup();page("home");showToast("All event data cleared. Fresh event ready.")};
$("saveSetup").onclick=()=>{if(state.started)return showToast("Event settings are locked after the first recipient draw.");state.eventName=$("eventName").value.trim()||"SDC CHRISTMAS 2026";state.eventDate=$("eventDate").value;state.duration=+$("duration").value;state.sound=$("sound").value;state.noRepeatAnim=$("noRepeatAnim").checked;state.noReciprocal=$("noReciprocal").checked;save();showToast("Settings saved.")};
$("nextStart").onclick=()=>{if(!state.givers.length)return showToast("Add gift givers first.");if(state.started){if(!confirm("Reset draw results only? Giver registrations will be kept."))return;resetDrawOnly();showToast("Draw reset. Giver list retained.");return;}if(totalGifts()<2)return showToast("At least 2 gift units are required.");if(state.givers.length<2)return showToast("At least 2 different participants are required.");startFirstRecipientDraw()};
function resetDrawOnly(){state.draws=[];state.started=false;state.currentRecipientId=null;state.firstRecipientId=null;state.lastAnim=-1;state.drawPlan=[];state.activeDrawPlan=[];state.planStartIndex=0;state.planValidated=false;state.adhocAttendance={};state.adhocAttendanceLocked=false;state.adhocDraws=[];state.adhocStarted=false;save();}
function confirmResetDraw(){if(!confirm("RESET DRAW? All saved draw results and current chain progress will be cleared. Givers, gift quantities and event settings will stay."))return;resetDrawOnly();$("resultPanel").classList.add("hidden");$("santaEmoji").classList.remove("hidden");page("draw");showToast("Draw reset. Givers retained. Ready from the beginning.")}
$("resetDraw").onclick=confirmResetDraw;
$("resetDrawHome").onclick=confirmResetDraw;
function clearAllEventData(){if(!confirm("CLEAR ALL EVENT DATA? This permanently removes every giver, gift quantity, draw result and event setting from this device. Export a backup first if needed."))return;localStorage.removeItem(KEY);state=structuredClone(defaultState);save();syncSetup();page("home");showToast("All event data cleared. Fresh event ready.");}
$("resetDummyQC").onclick=clearAllEventData;
function makeDummyState(){const names=["QC ALPHA","QC BRAVO","QC CHARLIE","QC DELTA","QC ECHO","QC FOXTROT","QC GOLF","QC HOTEL","QC INDIA","QC JULIET"];return {...structuredClone(defaultState),givers:names.map((name,i)=>({id:id(),no:i+1,name,qty:2}))};}
function loadDummyState(){state=makeDummyState();save();syncSetup();renderAll();}
function makeDummy7x10State(){const names=["QC ALPHA","QC BRAVO","QC CHARLIE","QC DELTA","QC ECHO","QC FOXTROT","QC GOLF"],qty=[2,2,2,1,1,1,1];return {...structuredClone(defaultState),givers:names.map((name,i)=>({id:id(),no:i+1,name,qty:qty[i]}))};}
function loadDummy7x10State(){state=makeDummy7x10State();save();syncSetup();renderAll();}
$("loadDummyQC").onclick=()=>{if(!confirm("LOAD DUMMY DATA? This replaces the current event data with 10 test givers and 20 gifts."))return;loadDummyState();page("givers");showToast("Dummy dataset loaded: 10 givers / 20 gifts.")};
function restartDummyTest(){if(!confirm("RESTART DUMMY TEST? Current event data and draw results will be replaced with 10 dummy givers and 20 gifts."))return;loadDummyState();page("draw");showToast("Dummy test restarted from the beginning: 10 givers / 20 gifts.");}
$("restartDummyTest").onclick=restartDummyTest;
$("restartDummyTestHome").onclick=restartDummyTest;
$("loadDummy7x10").onclick=()=>{if(!confirm("LOAD DUMMY TEST? Current event data will be replaced with 7 participants and 10 gifts."))return;loadDummy7x10State();page("givers");showToast("Dummy dataset loaded: 7 participants / 10 gifts.")};
$("drawAction").onclick=()=>{if(!state.started){$("nextStart").click();return}if(remainingUnits()<=0)return finishDraw();performDraw()};

$("resetTapTest").onclick=()=>{if(!confirm("RESET TAP TEST? This clears only draw results and returns to first recipient pick. Gift giver names and quantities stay for dummy testing."))return;resetDrawOnly();$("resultPanel").classList.add("hidden");$("santaEmoji").classList.remove("hidden");renderAll();page("draw");showToast("Tap test reset. Dummy giver list retained.");};
$("skipAnimation").onclick=()=>{if(!state.draws.length)return showToast("No saved result to reveal.");showSavedResult(state.draws[state.draws.length-1])};
$("resultsFromReveal").onclick=()=>page("results");
function pick(arr){return arr[Math.floor(Math.random()*arr.length)]}
function startFirstRecipientDraw(){
 if(state.givers.length<3||totalGifts()<3)return showToast("At least 3 participants and 3 gift units are required for a no-reciprocal closed exchange.");
 const plan=buildValidatedPlan();
 if(!plan){showToast("No valid full arrangement found. Check participant quantities and try again.");return}
 state.drawPlan=plan;state.reciprocalRelaxed=!!plan.reciprocalRelaxed;
 // Choose the first recipient uniformly from participants (not weighted by gift quantity).
 const firstPick=pick(state.givers).id;
 const start=plan.findIndex(step=>step.recipientId===firstPick);
 if(start<0){showToast("Random first recipient could not be placed in the validated plan.");return}
 state.activeDrawPlan=rotateDrawPlan(plan,start);state.planStartIndex=0;state.planValidated=validatePlan(state.activeDrawPlan);
 if(!state.planValidated){showToast("Generated draw plan failed final validation. Please try again.");return}
 state.firstRecipientId=state.activeDrawPlan[0].recipientId;state.currentRecipientId=state.firstRecipientId;
 document.body.classList.remove("first-recipient-ready");state.started=true;save();runFirstRecipientAnimation(state.firstRecipientId)
}
function runFirstRecipientAnimation(recipientId){
 const scene=$("stealScene"),btn=$("drawAction");
 const anim=pickAnimationFor("first"); state.lastAnim=anim.index; save();btn.disabled=true;updateDrawActionLabel("SANTA IS PICKING…");
 $("resultPanel").classList.add("hidden");$("nextGiverActionPrompt").classList.add("hidden");$("drawStatus").textContent="FIRST RECIPIENT DRAW";$("recipientName").textContent="WHO WILL START?";
 $("drawHint").textContent="Santa is sneaking in to steal the name scroll…";$("sceneCaption").textContent="WHO WILL BE THE FIRST RECIPIENT?";
 setScrollResult("FIRST RECIPIENT", "", "");
 launchCinema(scene,()=>{ $("scrollReceiver").textContent=giverName(recipientId).toUpperCase();$("scrollGiver").textContent="FIRST PICK";$("scrollGiftNo").textContent="LET'S BEGIN!";scene.classList.add("scroll-open"); },6200,()=>{
  scene.className="steal-scene";scene.style.cssText="";document.body.classList.remove("santa-animation-active");
  $("drawStatus").textContent="FIRST PICKER SELECTED";$("recipientName").textContent=giverName(recipientId);$("resultRecipientLabel").textContent="🎁 FIRST PICKER";$("resultRecipient").textContent=giverName(recipientId);$("resultGiverBlock").classList.add("hidden");$("resultDivider").classList.add("hidden");$("resultUnit").textContent="YOU'RE FIRST IN LINE!";$("resultNo").textContent="FIRST PICKER";$("resultPanel").classList.add("first-picker-result");$("resultPanel").classList.remove("hidden");$("drawHint").textContent="Pass the phone to "+giverName(recipientId)+". They are first to pick a gift.";$("nextGiverPrompt").classList.add("hidden");$("nextGiverActionPrompt").classList.add("hidden");btn.disabled=false;updateDrawActionLabel("🎁 "+giverName(recipientId).toUpperCase()+" — TAP TO PICK YOUR GIFT");renderDraw();
 },"first",anim);
}
function setScrollResult(receiver,giver,no){$("scrollReceiver").textContent=String(receiver||"").toUpperCase();$("scrollGiver").textContent=String(giver||"").toUpperCase();$("scrollGiftNo").textContent=no?"GIFT NO. "+String(no).padStart(3,"0"):"";}
function cancelCinema(){
 cinemaRunToken++;cinemaTimers.forEach(clearTimeout);cinemaTimers=[];
 const scene=$("stealScene"),film=$("cinemaFilm"),stars=$("filmStars"),filmResult=$("filmResult");
 if(scene){scene.className="steal-scene";scene.style.cssText="";}
 if(film){film.classList.add("hidden");film.classList.remove("scroll-opening");film.removeAttribute("data-mode");}
 if(filmResult){filmResult.classList.remove("show");filmResult.removeAttribute("data-mode");}
 if(stars)stars.classList.remove("spin");document.body.classList.remove("santa-animation-active");
}
const waitCinema=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function launchCinema(scene,revealFn,duration,onDone,mode="gift",animation=null){
 cancelCinema();const token=cinemaRunToken;
 const film=$("cinemaFilm"),frame=$("cinemaFrame"),stars=$("filmStars"),filmResult=$("filmResult");
 document.body.classList.add("santa-animation-active","draw-mode");
 scene.className="steal-scene active";
 scene.style.cssText="display:flex!important;position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;min-height:100svh!important;z-index:2147483000!important;visibility:visible!important;opacity:1!important;border-radius:0!important;overflow:hidden!important;isolation:isolate!important;";
 film.classList.remove("hidden","scroll-opening");filmResult.classList.remove("show");stars.classList.remove("spin");
 film.dataset.mode=mode;filmResult.dataset.mode=mode;
 $("filmGiverLabel").textContent=mode==="first"?"🎅 DRAW ORDER":"🎅 GIVER";
 $("filmGiftNo").textContent=mode==="first"?"FIRST PICKER":"";
 const assets=(animation&&animation.assets)||animationRegistry[0].assets;
 // PHASE 1: play every frame in order. No parchment or result is allowed during this phase.
 for(let i=0;i<assets.length;i++){
  if(token!==cinemaRunToken)return;
  frame.classList.remove("frame-pop","gift-choreo","first-choreo");
  frame.src=assets[i];frame.alt="Santa Christmas gift draw animation";
  frame.classList.add(mode==="first"?"first-choreo":"gift-choreo");void frame.offsetWidth;frame.classList.add("frame-pop");
  film.dataset.frame=String(i+1);await waitCinema(620);
 }
 if(token!==cinemaRunToken)return;
 // PHASE 2: only after the final animation frame has completed, open the scroll.
 stars.classList.add("spin");film.classList.add("scroll-opening");
 await waitCinema(1250);
 if(token!==cinemaRunToken)return;
 // PHASE 3: reveal data only after the scroll-opening transition has finished.
 revealFn();
 $("filmRecipient").textContent=$("scrollReceiver").textContent;
 $("filmGiver").textContent=$("scrollGiver").textContent;
 $("filmGiftNo").textContent=$("scrollGiftNo").textContent;
 filmResult.classList.add("show");
 await waitCinema(1900);
 if(token!==cinemaRunToken)return;
 // PHASE 4: close scene and enable the next action only after reveal hold.
 cinemaTimers=[];scene.className="steal-scene";scene.style.cssText="";
 film.classList.add("hidden");film.classList.remove("scroll-opening");film.removeAttribute("data-mode");filmResult.removeAttribute("data-mode");
 stars.classList.remove("spin");document.body.classList.remove("santa-animation-active");onDone();
}

function giftUnits(){
 let units=[],giftNo=0;
 for(const g of state.givers)for(let i=1;i<=g.qty;i++){giftNo++;const used=state.draws.some(d=>d.giverId===g.id&&d.unitNo===i);if(!used)units.push({giverId:g.id,unitNo:i,giftNo})}
 return units
}
function giftNoFor(giverId,unitNo){let n=0;for(const g of state.givers)for(let i=1;i<=g.qty;i++){n++;if(g.id===giverId&&i===unitNo)return n}return 0}
function pairUsed(giverId,recipientId){return state.draws.some(d=>d.giverId===giverId&&d.recipientId===recipientId)}
function reversePairUsed(giverId,recipientId){return state.draws.some(d=>d.giverId===recipientId&&d.recipientId===giverId)}
function shuffled(a){const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x}
function buildValidatedPlan(){
 const people=state.givers.filter(g=>g.qty>0),total=totalGifts();
 if(people.length<3||total<3||people.some(g=>g.qty>people.length-1))return null;
 const counts=Object.fromEntries(people.map(g=>[g.id,Number(g.qty)]));
 // A closed exchange is a circular ordering of the gift-giver multiset.
 // Each adjacent pair becomes GIVER -> next participant; the last closes to the first.
 // Search exhaustively within a bounded state space, preferring no reciprocal pairs.
 function search(allowReciprocal){
  const ids=people.map(g=>g.id),remaining={...counts},seq=[],edges=new Set();
  let nodes=0;const LIMIT=5000000;
  // Fix one anchor to remove equivalent rotations; try each anchor if needed.
  const anchors=shuffled([...ids].sort((a,b)=>remaining[b]-remaining[a]));
  for(const first of anchors){
   if(++nodes>LIMIT)break;
   remaining[first]--;seq.push(first);
   function dfs(){
    if(++nodes>LIMIT)return false;
    if(seq.length===total){
     const last=seq[seq.length-1],closing=last+"→"+first;
     if(last===first||edges.has(closing))return false;
     if(!allowReciprocal&&edges.has(first+"→"+last))return false;
     return true;
    }
    const prev=seq[seq.length-1];
    // Least-remaining-first reduces branching; randomized ties keep the final chain varied.
    const candidates=ids.filter(x=>remaining[x]>0).map(x=>({id:x,remaining:remaining[x],tie:Math.random()})).sort((a,b)=>a.remaining-b.remaining||a.tie-b.tie);
    for(const item of candidates){
     const next=item.id;if(next===prev)continue;
     const edge=prev+"→"+next;
     if(edges.has(edge))continue;
     if(!allowReciprocal&&edges.has(next+"→"+prev))continue;
     seq.push(next);remaining[next]--;edges.add(edge);
     if(dfs())return true;
     edges.delete(edge);remaining[next]++;seq.pop();
     if(nodes>LIMIT)return false;
    }
    return false;
   }
   if(dfs())return seq.slice();
   seq.pop();remaining[first]++;
   if(nodes>LIMIT)break;
  }
  return null;
 }
 let seq=search(false),reciprocalRelaxed=false;
 if(!seq){seq=search(true);reciprocalRelaxed=!!seq}
 if(!seq)return null;
 const usedUnit=Object.fromEntries(people.map(g=>[g.id,0])),plan=[];
 for(let i=0;i<seq.length;i++){
  const giverId=seq[i],recipientId=seq[(i-1+seq.length)%seq.length];
  if(giverId===recipientId||plan.some(d=>d.giverId===giverId&&d.recipientId===recipientId))return null;
  const unitNo=++usedUnit[giverId];plan.push({giverId,recipientId,unitNo,giftNo:giftNoFor(giverId,unitNo)});
 }
 const reciprocalPairs=new Set();
 for(const d of plan)if(plan.some(x=>x.giverId===d.recipientId&&x.recipientId===d.giverId))reciprocalPairs.add([d.giverId,d.recipientId].sort().join('|'));
 const out=Object.fromEntries(people.map(g=>[g.id,0])),inc={...out};
 for(const d of plan){out[d.giverId]++;inc[d.recipientId]++}
 if(people.some(g=>out[g.id]!==g.qty||inc[g.id]!==g.qty))return null;
 plan.reciprocalRelaxed=reciprocalPairs.size>0;
 plan.reciprocalPairCount=reciprocalPairs.size;
 return plan;
}
function validatePlan(plan){
 if(!Array.isArray(plan)||plan.length!==totalGifts())return false;
 const usedNos=new Set(),usedUnits=new Set(),out={},inc={};
 for(let i=0;i<plan.length;i++){
  const d=plan[i],next=plan[(i+1)%plan.length];
  if(!d||d.giverId===d.recipientId||!state.givers.some(g=>g.id===d.giverId)||!state.givers.some(g=>g.id===d.recipientId))return false;
  if(next.recipientId!==d.giverId)return false; // previous giver becomes the next recipient
  const no=Number(d.giftNo),unitKey=d.giverId+":"+d.unitNo;
  if(!no||usedNos.has(no)||usedUnits.has(unitKey)||no!==giftNoFor(d.giverId,d.unitNo))return false;
  usedNos.add(no);usedUnits.add(unitKey);out[d.giverId]=(out[d.giverId]||0)+1;inc[d.recipientId]=(inc[d.recipientId]||0)+1;
 }
 for(let i=0;i<plan.length;i++){
  const a=plan[i],next=plan[(i+1)%plan.length];
  if(next.recipientId!==a.giverId)return false;
  // Reciprocal pairs are a soft preference; they are allowed when required by the quantities.
  if(plan.slice(i+1).some(x=>x.giverId===a.giverId&&x.recipientId===a.recipientId))return false;
 }
 const expectedGiftNos=new Set(Array.from({length:totalGifts()},(_,i)=>i+1));
 if(usedNos.size!==totalGifts()||[...usedNos].some(n=>!expectedGiftNos.has(n)))return false;
 for(const g of state.givers){for(let u=1;u<=g.qty;u++)if(!usedUnits.has(g.id+":"+u))return false;}
 return state.givers.every(g=>(out[g.id]||0)===g.qty&&(inc[g.id]||0)===g.qty);
}
function reconcileActiveDrawPlan(){
 // The active plan is the single source of truth. Repair stale cursor fields from it,
 // but never rewrite a committed draw history.
 const n=state.draws.length;
 let plan=Array.isArray(state.activeDrawPlan)?state.activeDrawPlan:[];
 if(plan.length!==totalGifts()||!validatePlan(plan)){
  const base=Array.isArray(state.drawPlan)?state.drawPlan:[];
  if(base.length!==totalGifts()||!validatePlan(base))return {ok:false,reason:"saved plan is missing or invalid"};
  const first=state.firstRecipientId;
  const start=base.findIndex(step=>step.recipientId===first);
  if(start<0)return {ok:false,reason:"first recipient is not present in the saved plan"};
  plan=rotateDrawPlan(base,start);
  if(!validatePlan(plan))return {ok:false,reason:"recovered plan failed validation"};
  state.activeDrawPlan=plan;
 }
 if(state.firstRecipientId&&plan[0]?.recipientId!==state.firstRecipientId)return {ok:false,reason:"first picker does not match the first plan entry"};
 if(n>plan.length)return {ok:false,reason:"draw history is longer than the plan"};
 for(let i=0;i<n;i++){
  const expected=plan[i],actual=state.draws[i];
  if(!expected||!actual||actual.giverId!==expected.giverId||actual.recipientId!==expected.recipientId||Number(actual.unitNo)!==Number(expected.unitNo)||Number(actual.giftNo)!==Number(expected.giftNo))return {ok:false,reason:`saved draw ${i+1} does not match the committed plan`};
 }
 const expectedRecipient=n<plan.length?plan[n].recipientId:null;
 // Recover a stale UI cursor from the already validated plan rather than rejecting a valid draw.
 if(state.currentRecipientId!==expectedRecipient)state.currentRecipientId=expectedRecipient;
 state.planValidated=true;
 return {ok:true,step:plan[n]||null,recipientId:expectedRecipient};
}
function eligibleUnits(recipientId){
 const sync=reconcileActiveDrawPlan();
 if(!sync.ok||!sync.step||sync.step.recipientId!==recipientId)return [];
 return [{giverId:sync.step.giverId,unitNo:sync.step.unitNo,giftNo:sync.step.giftNo}];
}
function performDraw(){
 const sync=reconcileActiveDrawPlan();
 if(!sync.ok){showToast("Draw plan error: "+sync.reason+". No gift was committed.");console.error("SDC DRAW PLAN DIAGNOSTIC",{reason:sync.reason,drawCount:state.draws.length,firstRecipientId:state.firstRecipientId,currentRecipientId:state.currentRecipientId,activePlanLength:state.activeDrawPlan?.length,drawPlanLength:state.drawPlan?.length});return}
 if(!sync.step)return finishDraw();
 const recipientId=sync.recipientId;
 if(!recipientId)return showToast("Admin must tap to select the first recipient first.");
 const unit=eligibleUnits(recipientId)[0];
 if(!unit){showToast("Draw plan error: next plan entry could not be synchronized. No gift was committed.");console.error("SDC DRAW PLAN DIAGNOSTIC",{drawCount:state.draws.length,recipientId,step:state.activeDrawPlan?.[state.draws.length],currentRecipientId:state.currentRecipientId});return}
 const previous=state.draws[state.draws.length-1];
 if(previous&&recipientId!==previous.giverId){showToast("CHAIN VALIDATION FAILED: previous giver must become the next recipient. Draw stopped; no gift was committed.");console.error("SDC CHAIN GUARD",{previous,planned:sync.step});return}
 const draw={id:id(),seq:state.draws.length+1,recipientId,giverId:unit.giverId,unitNo:unit.unitNo,giftNo:unit.giftNo,createdAt:new Date().toISOString(),animation:null};
 state.draws.push(draw);
 // The next recipient is the giver who just gave this gift (not this gift recipient).
 // The prevalidated plan must independently agree with this cursor.
 const plannedNext=state.activeDrawPlan[state.draws.length]?.recipientId||null;
 state.currentRecipientId=remainingUnits()>0?draw.giverId:null;
 if(remainingUnits()>0&&plannedNext!==state.currentRecipientId){
   state.draws.pop();state.currentRecipientId=recipientId;
   showToast("CHAIN PLAN MISMATCH: next recipient is not the previous giver. Draw was not saved.");
   console.error("SDC NEXT RECIPIENT MISMATCH",{draw,plannedNext,expectedNext:draw.giverId});
   return;
 }
 let anim=pickAnim();draw.animation=anim.name;state.lastAnim=anim.index;save();runAnimation(anim,draw);
}
// Animation 01, 02 and 03 are peers: all are randomly shuffled for FIRST and EVERY GIFT draw.
// Each entry owns its own complete frame sequence in a dedicated folder.
const animationRegistry=[
 {id:"animation-01",name:"Animation 01 — Classic Santa",index:0,triggers:["first","gift"],assets:Array.from({length:7},(_,i)=>`assets/cinema/frame-${String(i+1).padStart(2,"0")}.webp`)},
 {id:"animation-02",name:"Animation 02 — Santa's Gift Sack",index:1,triggers:["first","gift"],assets:Array.from({length:9},(_,i)=>`assets/cinema/animation-02/frame-${String(i+1).padStart(2,"0")}.webp`)},
 {id:"animation-03",name:"Animation 03 — Santa's Magical Gift Reveal",index:2,triggers:["first","gift"],assets:Array.from({length:9},(_,i)=>`assets/cinema/animation-03/frame-${String(i+1).padStart(2,"0")}.webp`)}
];
let animationBag=[];let lastPickedAnimationId=null;
function pickAnimationFor(trigger){
 const available=animationRegistry.filter(a=>a.triggers.includes(trigger));
 if(!available.length)throw new Error("No animation registered for trigger: "+trigger);
 if(!animationBag.length){animationBag=shuffled(available);if(animationBag.length>1&&animationBag[animationBag.length-1].id===lastPickedAnimationId)animationBag.unshift(animationBag.pop());}
 const chosen=animationBag.pop();lastPickedAnimationId=chosen.id;return chosen;
}
function pickAnim(){return pickAnimationFor("gift")}
function runAnimation(anim,draw){
 const btn=$("drawAction"),scene=$("stealScene");btn.disabled=true;updateDrawActionLabel("SANTA IS STEALING THE SCROLL…");
 $("resultPanel").classList.add("hidden");$("drawStatus").textContent="SANTA STOLE THE SCROLL!";$("santaEmoji").classList.add("hidden");
 $("sceneCaption").textContent="SANTA IS SNEAKING IN…";setScrollResult("", "", "");
 launchCinema(scene,()=>{setScrollResult(giverName(draw.recipientId),giverName(draw.giverId),draw.giftNo);},Math.max(7600,Number(state.duration||8)*1000),()=>{
  showSavedResult(draw);btn.disabled=false;updateDrawActionLabel("🎁 TAP FOR NEXT GIFT");
 },"gift",anim);
}
function showSavedResult(d){
 const complete=remainingUnits()===0;
 $("drawStatus").textContent=complete?"EXCHANGE GIFT COMPLETED":"GIFT DRAW RESULT";
 $("recipientName").textContent=complete?"ALL GIFTS DRAWN":giverName(state.currentRecipientId);
 $("paperNumber").textContent=complete?"🎄":"✨";
 $("drawHint").textContent=complete?"All gift units have been drawn. Merry Christmas!":`Draw #${d.seq} • ${d.animation||"Santa surprise"}`;
 $("resultNo").textContent="GIFT NO. "+String(d.giftNo||giftNoFor(d.giverId,d.unitNo)||"???").padStart(3,"0");
 $("resultPanel").classList.remove("first-picker-result");$("resultRecipientLabel").textContent="🎁 RECIPIENT";$("resultGiverBlock").classList.remove("hidden");$("resultDivider").classList.remove("hidden");$("resultGiver").textContent=giverName(d.giverId);$("resultUnit").textContent="GIFT NO. "+String(d.giftNo||giftNoFor(d.giverId,d.unitNo)||"???").padStart(3,"0");$("resultRecipient").textContent=giverName(d.recipientId);
 const nextRecipient=complete?null:d.giverId;const nextText=complete?"ALL GIFTS REVEALED — MERRY CHRISTMAS":"NEXT: "+giverName(nextRecipient).toUpperCase()+" — PLEASE TAP FOR NEXT GIFT";$("nextGiverPrompt").textContent=nextText;$("nextGiverActionPrompt").textContent=nextText;$("nextGiverActionPrompt").classList.toggle("hidden",complete);updateDrawActionLabel(complete?"🎄 EXCHANGE COMPLETE":"🎁 TAP FOR NEXT GIFT");
 $("resultPanel").classList.remove("hidden");
 if(complete){$("drawAction").disabled=true;$("drawAction").classList.add("hidden");$("nextGiverActionPrompt").classList.add("hidden");$("drawHint").textContent="All gift units have been drawn. Merry Christmas!";document.body.classList.remove("draw-mode");document.body.classList.add("main-draw-complete");}
 else{$("drawAction").classList.remove("hidden");$("drawAction").disabled=false;}
 renderDraw();
}
function drawHistoryChainValid(requireClosed=false){
 if(!state.draws.length)return false;
 for(let i=0;i<state.draws.length-1;i++)if(state.draws[i+1].recipientId!==state.draws[i].giverId)return false;
 if(requireClosed)return state.draws.length===totalGifts()&&state.draws[state.draws.length-1].giverId===state.draws[0].recipientId;
 return true;
}
function finishDraw(){if(!drawHistoryChainValid(true)){showToast("FINAL CHAIN VALIDATION FAILED. Results are not marked complete.");console.error("SDC FINAL CHAIN FAILURE",state.draws);return}showToast("All gift units drawn. Closed chain verified. Merry Christmas!")}
// ADHOC SURPRISE DRAW — attendance is confirmed and locked before the first adhoc draw.
function adhocEligibleNames(){return [...state.givers.map(g=>g.name),...(state.adhocExtraEligible||[])].filter((n,i,a)=>n&&a.findIndex(x=>x.toLowerCase()===n.toLowerCase())===i)}
function adhocPresentNames(){return adhocEligibleNames().filter(n=>(state.adhocAttendance||{})[n]!=="BOOGIE")}
function renderAdhoc(){
 const panel=$("adhocPanel");if(!panel)return;
 const unlocked=state.started&&remainingUnits()===0&&drawHistoryChainValid(true);panel.classList.toggle("hidden",!unlocked);if(!unlocked)return;
 const gifts=state.adhocGifts||[],draws=state.adhocDraws||[],total=gifts.reduce((n,g)=>n+g.qty,0),names=adhocEligibleNames();
 names.forEach(n=>{if(!state.adhocAttendance[n])state.adhocAttendance[n]="PRESENT";});
 $("adhocGiftCount").textContent=total;$("adhocDrawnCount").textContent=draws.length;$("adhocRemaining").textContent=Math.max(0,total-draws.length);
 $("adhocGiftList").innerHTML=gifts.length?gifts.map(g=>`<div class="pool-row adhoc-gift-record"><span><b>${g.qty} Surprise Gift${g.qty===1?"":"s"}</b></span><span class="adhoc-gift-actions"><button type="button" class="secondary" data-adhoc-edit-gift="${esc(g.id)}" ${state.adhocStarted?'disabled':''}>EDIT</button><button type="button" class="secondary" data-adhoc-delete-gift="${esc(g.id)}" ${state.adhocStarted?'disabled':''}>REMOVE</button></span></div>`).join(""):'<p class="muted small">No adhoc gifts registered yet.</p>';
 const clearGifts=$("clearAdhocGifts");if(clearGifts){clearGifts.disabled=state.adhocStarted||!gifts.length;clearGifts.onclick=()=>{if(state.adhocStarted||state.adhocDraws.length)return showToast("Gift records are locked after the first spin.");if(!gifts.length)return; if(!confirm("Remove ALL registered Surprise Gift records? Main Exchange Gift data will not be changed."))return;state.adhocGifts=[];state.adhocWheelOrder=[];save();showToast("All Surprise Gift records cleared.");};}
 panel.querySelectorAll("[data-adhoc-edit-gift]").forEach(b=>b.onclick=()=>{if(state.adhocStarted)return showToast("Gift records are locked after the first spin.");const gift=state.adhocGifts.find(g=>g.id===b.dataset.adhocEditGift);if(!gift)return;const raw=prompt("Edit quantity for this Surprise Gift record (1–30):",String(gift.qty));if(raw===null)return;const qty=Number(raw);if(!Number.isInteger(qty)||qty<1||qty>30)return showToast("Enter a whole quantity from 1 to 30.");gift.qty=qty;save();showToast("Surprise Gift record updated.");});
 panel.querySelectorAll("[data-adhoc-delete-gift]").forEach(b=>b.onclick=()=>{if(state.adhocStarted)return showToast("Gift records are locked after the first spin.");if(!confirm("Remove this Surprise Gift record?"))return;state.adhocGifts=state.adhocGifts.filter(g=>g.id!==b.dataset.adhocDeleteGift);save();showToast("Surprise Gift record removed.");});
 $("adhocExtraList").innerHTML=(state.adhocExtraEligible||[]).map((n,i)=>`<div class="pool-row"><span>${esc(n)}</span><button data-adhoc-remove="${i}" class="secondary" ${state.adhocAttendanceLocked?'disabled':''}>Remove</button></div>`).join("");
 const attendance=$("adhocAttendanceList");if(attendance){attendance.innerHTML=names.length?names.map(n=>{const status=state.adhocAttendance[n]||"PRESENT";return `<div class="adhoc-attendance-row"><strong>${esc(n)}</strong><div class="adhoc-attendance-actions"><button type="button" data-attendance="${esc(n)}" data-status="PRESENT" class="attendance-choice ${status==='PRESENT'?'is-present':''}" ${state.adhocAttendanceLocked?'disabled':''}>PRESENT</button><button type="button" data-attendance="${esc(n)}" data-status="BOOGIE" class="attendance-choice ${status==='BOOGIE'?'is-boogie':''}" ${state.adhocAttendanceLocked?'disabled':''}>BOOGIE</button></div></div>`}).join(""):'<p class="muted small">No eligible names yet.</p>';
 attendance.querySelectorAll('[data-attendance]').forEach(b=>b.onclick=()=>{if(state.adhocAttendanceLocked)return;state.adhocAttendance[b.dataset.attendance]=b.dataset.status;save()});}
 const lock=$("lockAdhocAttendance");if(lock){lock.textContent=state.adhocAttendanceLocked?"✓ ELIGIBLE LIST LOCKED":"🔒 LOCK ELIGIBLE LIST";lock.disabled=state.adhocAttendanceLocked||!names.length;}
 const previousWinners=draws.map(d=>(d.recipient||"").toLowerCase());
 const uniqueWheelNames=state.adhocAttendanceLocked?adhocPresentNames().filter(n=>!previousWinners.includes(n.toLowerCase())):adhocPresentNames();
 const weightedNames=uniqueWheelNames.flatMap(n=>{const g=state.givers.find(x=>x.name.toLowerCase()===n.toLowerCase());const qty=g?Math.max(1,Math.min(30,Number(g.qty)||1)):1;return Array.from({length:qty},()=>n)});
 const savedOrder=Array.isArray(state.adhocWheelOrder)?state.adhocWheelOrder:[];
 const wheelNames=savedOrder.length===weightedNames.length&&savedOrder.slice().sort().join("|")===weightedNames.slice().sort().join("|")?savedOrder:weightedNames;
 renderAdhocWheel(wheelNames);

 $("adhocResults").innerHTML=draws.length?'<table><thead><tr><th>DRAW</th><th>WINNER</th><th>GIFT</th></tr></thead><tbody>'+draws.map((d,i)=>`<tr><td>${String(i+1).padStart(2,"0")}</td><td><b>${esc(d.recipient)}</b></td><td>Surprise Gift ${String(i+1).padStart(3,"0")}</td></tr>`).join("")+'</tbody></table>':'<p class="muted small">Adhoc draw has not started.</p>';
 const ready=state.adhocAttendanceLocked&&draws.length<total&&total>0&&wheelNames.length>0;
 const spinButton=$("startAdhocDraw");
 if(spinButton){spinButton.disabled=!ready;spinButton.textContent=ready?"🎡 SPIN THE WHEEL":(!gifts.length?"REGISTER SURPRISE GIFTS FIRST":(!state.adhocAttendanceLocked?"LOCK ELIGIBLE LIST FIRST":(adhocPresentNames().length<=draws.length?"NO ELIGIBLE WINNERS LEFT":"ALL GIFTS DRAWN")));}
 const wheelHint=$("adhocWheelHint");if(wheelHint){wheelHint.textContent=!gifts.length?"Step 1: Register the number of surprise gifts above.":(!state.adhocAttendanceLocked?"Step 2: Mark attendance, then tap LOCK ELIGIBLE LIST.":`${Math.max(0,adhocPresentNames().length-draws.length)} eligible PRESENT name(s) remain. Tap SPIN THE WHEEL to draw.`);}
 const qtyInput=$("adhocQty"),addGift=$("addAdhocGift"),addName=$("addAdhocEligible");
 if(qtyInput)qtyInput.disabled=state.adhocStarted;
 if(addGift)addGift.disabled=state.adhocStarted;
 if(addName)addName.disabled=state.adhocAttendanceLocked||state.adhocStarted;
 panel.querySelectorAll('[data-adhoc-remove]').forEach(b=>b.onclick=()=>{if(state.adhocStarted||state.adhocAttendanceLocked)return showToast("Eligible list is locked.");state.adhocExtraEligible.splice(Number(b.dataset.adhocRemove),1);save()});
}
$("addAdhocGift").onclick=()=>{if(!state.started||remainingUnits()!==0||!drawHistoryChainValid(true))return showToast("Complete Exchange Gift first.");const qty=Math.floor(Number($("adhocQty").value));if(!Number.isFinite(qty)||qty<1||qty>30)return showToast("Enter a quantity from 1 to 30.");if(state.adhocStarted)return showToast("Adhoc gifts are locked after the first spin.");state.adhocGifts.push({id:id(),qty});$("adhocQty").value="1";save();showToast(`${qty} surprise gift${qty===1?"":"s"} registered.`)};
$("addAdhocEligible").onclick=()=>{const name=$("adhocEligibleName").value.trim();if(!name)return showToast("Enter an additional eligible name.");if(adhocEligibleNames().some(n=>n.toLowerCase()===name.toLowerCase()))return showToast("Name is already eligible.");if(state.adhocAttendanceLocked||state.adhocStarted)return showToast("Eligible list is locked.");state.adhocExtraEligible.push(name);state.adhocAttendance[name]="PRESENT";$("adhocEligibleName").value="";save()};
$("lockAdhocAttendance").onclick=()=>{if(state.adhocAttendanceLocked)return showToast("Eligible list is already locked.");const names=adhocEligibleNames();if(!names.length)return showToast("No eligible names to confirm.");names.forEach(n=>{if(!state.adhocAttendance[n])state.adhocAttendance[n]="PRESENT"});state.adhocAttendanceLocked=true;save();showToast("Eligible list locked. You can now spin the wheel when gifts are registered.")};
function shuffleList(list){const out=list.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
const mysteryControl=$("toggleAdhocMystery");if(mysteryControl){mysteryControl.textContent=state.adhocMystery?"🎭 MYSTERY: ON":"🎭 MYSTERY: OFF";mysteryControl.setAttribute("aria-pressed",String(!!state.adhocMystery));}
 const durationSelect=$("adhocSpinDuration");if(durationSelect){durationSelect.value=String(state.adhocSpinSeconds||20);durationSelect.onchange=()=>{state.adhocSpinSeconds=Math.max(10,Math.min(60,Math.round(Number(durationSelect.value)/10)*10));save();};}
$("shuffleAdhocWheel").onclick=()=>{if(!state.adhocAttendanceLocked)return showToast("Lock the eligible list before shuffling.");const names=adhocPresentNames().filter(n=>!(state.adhocDraws||[]).some(d=>(d.recipient||"").toLowerCase()===n.toLowerCase()));const weighted=names.flatMap(n=>{const g=state.givers.find(x=>x.name.toLowerCase()===n.toLowerCase());return Array.from({length:g?Math.max(1,Math.min(30,Number(g.qty)||1)):1},()=>n)});if(!weighted.length)return showToast("No eligible wheel entries remain.");state.adhocWheelOrder=shuffleList(weighted);save();renderAdhocWheel(state.adhocWheelOrder);showToast("Wheel entries shuffled.");};
const mysteryButton=$("toggleAdhocMystery");if(mysteryButton){mysteryButton.textContent=state.adhocMystery?"🎭 MYSTERY: ON":"🎭 MYSTERY: OFF";mysteryButton.setAttribute("aria-pressed",String(!!state.adhocMystery));mysteryButton.onclick=()=>{state.adhocMystery=!state.adhocMystery;save();showToast(state.adhocMystery?"Mystery mode ON — names hidden.":"Mystery mode OFF — names visible.");};}
$("startAdhocDraw").onclick=()=>{const total=(state.adhocGifts||[]).reduce((n,g)=>n+g.qty,0);if(!state.started||remainingUnits()!==0||!drawHistoryChainValid(true))return showToast("Finish the main Exchange Gift first.");if(!state.adhocAttendanceLocked)return showToast("Lock PRESENT / BOOGIE attendance first.");if(state.adhocDraws.length>=total)return showToast("All adhoc gifts have been drawn.");const previousWinners=(state.adhocDraws||[]).map(d=>(d.recipient||"").toLowerCase());const eligible=adhocPresentNames().filter(n=>!previousWinners.includes(n.toLowerCase()));if(!eligible.length)return showToast("No eligible PRESENT names remain.");const weighted=eligible.flatMap(n=>{const g=state.givers.find(x=>x.name.toLowerCase()===n.toLowerCase());return Array.from({length:g?Math.max(1,Math.min(30,Number(g.qty)||1)):1},()=>n)});const recipient=pick(weighted),giftNo=state.adhocDraws.length+1;const result={id:id(),recipient,giftNo,createdAt:new Date().toISOString()};state.adhocDraws.push(result);state.adhocStarted=true;save();spinAdhocWheel(state.adhocWheelOrder.length===weighted.length?state.adhocWheelOrder:weighted,recipient,result)};
function renderAdhocWheel(names){
 const wheel=$("adhocWheel");if(!wheel)return;
 const list=Array.isArray(names)?names:[];const colors=["#b52f3b","#1d6848","#d6ad4e","#315f86","#8c3c68"];
 if(!list.length){wheel.style.background="conic-gradient(#dfe7df 0deg 360deg)";wheel.innerHTML='<div class="wheel-center">🎄<small>SDC</small></div>';return;}
 const step=360/list.length;
 wheel.style.background=`conic-gradient(${list.map((n,i)=>`${colors[i%colors.length]} ${i*step}deg ${(i+1)*step}deg`).join(",")})`;
 wheel.innerHTML=list.map((n,i)=>{const angle=i*step+step/2;return `<span class="wheel-name" style="transform:translate(-50%,-50%) rotate(${angle}deg) translateY(-${Math.min(118,(wheel.clientWidth||300)*.34)}px) rotate(${-angle}deg)">${state.adhocMystery?"???":esc(n)}</span>`}).join("")+`<div class="wheel-center">🎄<small>SDC</small></div>`;
}
function spinAdhocWheel(names,winner,result){
 const wheel=$("adhocWheel"),btn=$("startAdhocDraw");if(!wheel){showAdhocWinner(result);return;}
 renderAdhocWheel(names);const step=360/names.length,winnerIndexes=names.map((n,i)=>n===winner?i:-1).filter(i=>i>=0);
 if(!winnerIndexes.length){showToast("Winner could not be located on the wheel.");return;}
 const index=winnerIndexes[Math.floor(Math.random()*winnerIndexes.length)];
 const target=360*8+(360-(index+.5)*step);
 wheel.style.transition="none";wheel.style.transform="rotate(0deg)";void wheel.offsetWidth;
 const seconds=Math.max(10,Math.min(60,Number(state.adhocSpinSeconds)||20));
 wheel.style.transition=`transform ${seconds}s cubic-bezier(.12,.72,.12,1)`;wheel.style.transform=`rotate(${target}deg)`;
 btn.disabled=true;btn.textContent="🎡 WHEEL SPINNING…";
 window.setTimeout(()=>{showAdhocWinner(result);btn.textContent="🎡 SPIN THE WHEEL";renderAdhoc()},seconds*1000+350);
}
function showAdhocWinner(result){const modal=$("adhocWinnerReveal");if(!modal)return;$("adhocWinnerName").textContent=result.recipient;$("adhocWinnerGift").textContent="SURPRISE GIFT "+String(result.giftNo||state.adhocDraws.length).padStart(3,"0");modal.classList.remove("hidden");document.body.classList.add("adhoc-reveal-open");}
function closeAdhocWinner(){const modal=$("adhocWinnerReveal");if(modal)modal.classList.add("hidden");document.body.classList.remove("adhoc-reveal-open");renderAdhoc();}
$("closeAdhocWinner").onclick=closeAdhocWinner;
function renderAll(){renderHome();renderGivers();renderDraw();renderResults();renderAdhoc();syncSetup()}
function renderHome(){$("homeGivers").textContent=state.givers.length;$("homeTotal").textContent=totalGifts();$("homeDrawn").textContent=drawnCount();$("homeRemaining").textContent=remainingUnits();const resume=$("resumeLiveDraw");resume.classList.toggle("hidden",!state.started);resume.textContent=state.draws.length?"▶ RESUME LIVE DRAW • "+drawnCount()+" DRAWN":"▶ RESUME LIVE DRAW • FIRST RECIPIENT SELECTED"}
function renderGivers(){$("giverCount").textContent=state.givers.length;$("giftCount").textContent=totalGifts();const el=$("giverList");if(!state.givers.length){el.innerHTML='<p class="muted small">No contributors registered yet.</p>';return}el.innerHTML='<table><thead><tr><th>GIVER NO.</th><th>GIFT GIVER</th><th>GIFT NO.</th><th>QTY</th><th>ACTION</th></tr></thead><tbody>'+state.givers.map(g=>{let start=giftNoFor(g.id,1),end=giftNoFor(g.id,g.qty),range=g.qty===1?String(start).padStart(3,"0"):String(start).padStart(3,"0")+"–"+String(end).padStart(3,"0");return `<tr><td>${String(g.no).padStart(3,"0")}</td><td>${esc(g.name)}</td><td><b>${range}</b></td><td>${g.qty}</td><td><button data-edit="${g.id}">Edit</button> <button data-del="${g.id}">Remove</button></td></tr>`}).join("")+'</tbody></table>';el.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>{const g=state.givers.find(x=>x.id===b.dataset.edit);if(!g)return;const n=prompt("Edit giver name:",g.name);if(n===null)return;const q=prompt("Edit gift quantity (current "+g.qty+"):",g.qty);if(q===null)return;const qty=Math.floor(Number(q));if(!n.trim()||!Number.isFinite(qty)||qty<1||qty>30)return showToast("Invalid name or quantity.");const already=state.draws.filter(d=>d.giverId===g.id).length;if(qty<already)return showToast("Quantity cannot be lower than gifts already drawn.");if(state.draws.some(d=>d.giverId===g.id||d.recipientId===g.id)&&n.trim()!==g.name)return showToast("Cannot rename a participant already shown in draw history.");if(state.started&&qty!==g.qty)return showToast("After drawing starts, keep existing gift quantities unchanged. Add a late giver as a new entry instead.");g.name=n.trim();g.qty=qty;save();showToast("Giver updated.")});el.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{const g=state.givers.find(x=>x.id===b.dataset.del);if(!g)return;if(state.draws.some(d=>d.giverId===g.id||d.recipientId===g.id))return showToast("Cannot remove a participant already in draw history.");if(state.started&&state.givers[state.givers.length-1]?.id!==g.id)return showToast("During a live draw, only the last unselected giver can be removed so gift numbers stay fixed.");if(!confirm("Remove this giver and their remaining gift units?"))return;state.givers=state.givers.filter(x=>x.id!==g.id);if(!state.started)state.givers.forEach((x,i)=>x.no=i+1);save()})}
function syncDrawPhaseUI(){
 const onDrawPage=document.getElementById("page-draw")?.classList.contains("active");
 const complete=!!(state.started&&remainingUnits()===0&&drawHistoryChainValid(true));
 document.body.classList.toggle("main-draw-complete",!!onDrawPage&&complete);
 document.body.classList.toggle("draw-mode",!!onDrawPage&&!complete&&remainingUnits()>0);
 const action=$("drawAction"),nextPrompt=$("nextGiverActionPrompt"),result=$("resultPanel");
 if(complete){
  action.classList.add("hidden");action.disabled=true;
  nextPrompt.classList.add("hidden");
  if(result)result.classList.remove("hidden");
  $("drawHint").textContent="All gift units have been drawn. Merry Christmas!";
 }
 return complete;
}
function renderDraw(){
 const mainComplete=syncDrawPhaseUI();
 document.body.classList.toggle("first-recipient-ready",!state.started);
 $("drawAvailable").textContent=remainingUnits();$("drawDone").textContent=drawnCount();$("drawGiversLeft").textContent=new Set(giftUnits().map(u=>u.giverId)).size;
 const pool=$("poolList"),left=state.givers.map(g=>({...g,remaining:giftUnits().filter(u=>u.giverId===g.id).length})).filter(g=>g.remaining>0);
 pool.innerHTML=left.length?left.map(g=>{let nums=giftUnits().filter(u=>u.giverId===g.id).map(u=>String(u.giftNo).padStart(3,"0")).join(", ");return `<div class="pool-row"><span><b>GIVER ${String(g.no).padStart(3,"0")} · ${esc(g.name)}</b><br><small>Gift no. ${nums} remaining</small></span><b>${g.remaining}</b></div>`}).join(""):'<p class="muted small">No gifts remaining.</p>';
 if(!state.started){
  $("drawAction").classList.remove("hidden");$("nextGiverActionPrompt").classList.add("hidden");$("drawStatus").textContent="READY TO START?";$("recipientName").textContent="—";$("drawHint").textContent="Admin taps once. Santa will randomly select the first recipient.";updateDrawActionLabel("🎅 ADMIN: TAP FOR FIRST RECIPIENT");$("drawAction").classList.remove("hidden");$("drawAction").disabled=false;
 }else if(state.started&&remainingUnits()===0&&state.draws.length){
  $("drawStatus").textContent="EXCHANGE GIFT COMPLETED";$("recipientName").textContent="ALL GIFTS DRAWN";$("drawHint").textContent="All gift units have been drawn. Merry Christmas!";$("drawAction").classList.add("hidden");$("drawAction").disabled=true;$("nextGiverActionPrompt").classList.add("hidden");
 }else if(state.currentRecipientId){
  $("drawAction").classList.toggle("hidden",remainingUnits()===0);
  $("drawStatus").textContent=state.draws.length?"NEXT RECIPIENT IN CHAIN":"FIRST RECIPIENT SELECTED";$("recipientName").textContent=giverName(state.currentRecipientId);
  if(!state.draws.length){
   $("drawHint").textContent="First recipient: "+giverName(state.currentRecipientId)+". Tap to draw a gift.";updateDrawActionLabel($("resultPanel").classList.contains("hidden")?"🎁 TAP YOUR GIFT":"🎁 "+giverName(state.currentRecipientId).toUpperCase()+" — TAP YOUR GIFT");$("drawAction").disabled=false;
  }else if(!$("resultPanel").classList.contains("hidden")){
   $("drawHint").textContent="Next recipient: "+giverName(state.currentRecipientId)+". The previous giver becomes the next recipient.";updateDrawActionLabel(remainingUnits()>0?"🎁 TAP FOR NEXT GIFT":"🎄 EXCHANGE COMPLETE");$("drawAction").disabled=remainingUnits()===0;
  }else{
   $("drawHint").textContent="Current recipient: tap to draw.";updateDrawActionLabel("🎁 TAP YOUR GIFT");$("drawAction").disabled=false;
  }
 }
 // Final phase sync runs after all legacy branches so no stale branch can re-show the main button.
 syncDrawPhaseUI();
 if(typeof renderAdhoc==="function")renderAdhoc();
}

function renderResults(){
 const total=totalGifts(),done=drawnCount();
 $("resultTotal").textContent=total;$("resultDrawn").textContent=done;$("resultLeft").textContent=remainingUnits();
 const el=$("resultsTable");
 if(!state.draws.length){el.innerHTML='<p class="muted small">No draw results yet.</p>';return;}
 const chainOk=drawHistoryChainValid(done===total);
 const planMatch=Array.isArray(state.activeDrawPlan)&&state.activeDrawPlan.length===total&&state.draws.every((d,i)=>{const p=state.activeDrawPlan[i];return p&&p.giverId===d.giverId&&p.recipientId===d.recipientId&&Number(p.giftNo)===Number(d.giftNo)&&Number(p.unitNo)===Number(d.unitNo)})&&state.activeDrawPlan.every((d,i,plan)=>plan[(i+1)%plan.length]?.recipientId===d.giverId);
 const verified=chainOk&&planMatch;
 const status=verified?(done===total?'✓ CLOSED CHAIN VERIFIED':'✓ CHAIN CONTINUITY VERIFIED SO FAR'):'⚠ CHAIN MISMATCH — STOP AND REVIEW';
 el.innerHTML='<p class="small '+(verified?'chain-pass':'chain-wait')+'">'+status+'</p><table><thead><tr><th>DRAW</th><th>GIFT NO.</th><th>GIFT GIVER</th><th>RECIPIENT</th></tr></thead><tbody>'+state.draws.map(d=>`<tr><td>${String(d.seq).padStart(2,'0')}</td><td><b>${String(d.giftNo||giftNoFor(d.giverId,d.unitNo)).padStart(3,'0')}</b></td><td>${esc(giverName(d.giverId))}</td><td>${esc(giverName(d.recipientId))}</td></tr>`).join('')+'</tbody></table>';
}
function syncSetup(){$("eventName").value=state.eventName;$("eventDate").value=state.eventDate;$("duration").value=String(state.duration);$("sound").value=state.sound;$("noRepeatAnim").checked=state.noRepeatAnim;$("noReciprocal").checked=state.noReciprocal}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("exportCsv").onclick=()=>{let rows=[["Draw #","Gift No.","Gift Giver No.","Gift Giver","Recipient","Gift Unit","Animation","Timestamp"],...state.draws.map(d=>[d.seq,d.giftNo||giftNoFor(d.giverId,d.unitNo),state.givers.find(g=>g.id===d.giverId)?.no||"",giverName(d.giverId),giverName(d.recipientId),d.unitNo,d.animation,d.createdAt])];download("sdc-christmas-results.csv",rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\n"),"text/csv")};
$("shareText").onclick=async()=>{let txt=`🎄 ${state.eventName}\nGIFT EXCHANGE RESULTS\n\n`+state.draws.map(d=>`${String(d.seq).padStart(2,"0")}. GIFT ${String(d.giftNo||giftNoFor(d.giverId,d.unitNo)).padStart(3,"0")}: ${giverName(d.giverId)} → ${giverName(d.recipientId)}`).join("\n")+`\n\nTotal gifts: ${drawnCount()}\nMerry Christmas! – Sabah Diecast Club`;try{await navigator.clipboard.writeText(txt);showToast("Results copied. Paste into your group.")}catch(e){showToast("Clipboard unavailable. Use Export CSV or Print.")}};
$("printResults").onclick=()=>window.print();
$("backupJson").onclick=()=>download("sdc-christmas-backup.json",JSON.stringify(state,null,2),"application/json");
$("restoreJson").onclick=()=>$("restoreFile").click();
$("restoreFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{let obj=JSON.parse(await f.text());if(!Array.isArray(obj.givers)||!Array.isArray(obj.draws))throw Error();if(!confirm("Replace current app data with this backup?"))return;state={...defaultState,...obj};save();showToast("Backup restored.")}catch(err){showToast("Invalid backup file.")}};
function download(name,content,type){let blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
$("adminBadge").onclick=()=>showToast("V1.9.8 admin controls are local and not password-protected.");
$("exitDraw").onclick=()=>page("home");
$("homePauseDraw").onclick=()=>{page("home");showToast(state.started?"Event paused. Progress saved — tap RESUME LIVE DRAW when ready.":"Returned to homepage.")};
$("resumeLiveDraw").onclick=()=>page("draw");
renderAll();syncSetup();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).then(reg=>reg.update()).catch(()=>{}));
