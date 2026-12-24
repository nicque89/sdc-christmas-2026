const KEY="sdc_christmas_v1";
const $=id=>document.getElementById(id);
const defaultState={eventName:"SDC CHRISTMAS 2026",eventDate:"",duration:8,sound:"on",noRepeatAnim:true,noReciprocal:false,givers:[],draws:[],started:false,currentRecipientId:null,lastAnim:-1,firstRecipientId:null};
let state=load();
const santaTypes=[{name:"Sneaky Santa",emoji:"🤫🎅",cls:"anim-sneaky"},{name:"Speedy Santa",emoji:"💨🎅",cls:"anim-speedy"},{name:"Snow Slider",emoji:"⛷️🎅",cls:"anim-slide"},{name:"Surprise Santa",emoji:"🎁🎅",cls:"anim-surprise"},{name:"Cheeky Santa",emoji:"😜🎅",cls:"anim-cheeky"},{name:"Santa Spin",emoji:"🌀🎅",cls:"anim-spin"},{name:"Chimney Santa",emoji:"🎅🏠",cls:"anim-chimney"},{name:"Flying Santa",emoji:"🛷🎅",cls:"anim-flying"},{name:"Innocent Santa",emoji:"😇🎅",cls:"anim-innocent"},{name:"Bye Bye Santa",emoji:"👋🎅",cls:"anim-bye"}];
function load(){try{return {...defaultState,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch(e){return structuredClone(defaultState)}}
function save(){localStorage.setItem(KEY,JSON.stringify(state));renderAll()}
function id(){return "g"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function totalGifts(){return state.givers.reduce((n,g)=>n+g.qty,0)}
function drawnCount(){return state.draws.length}
function remainingUnits(){return totalGifts()-drawnCount()}
function giverName(gid){return state.givers.find(g=>g.id===gid)?.name||"Unknown"}
function showToast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function page(name){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+name));document.querySelectorAll("[data-page]").forEach(b=>b.classList.toggle("selected",b.dataset.page===name));document.body.classList.toggle("draw-mode",name==="draw");window.scrollTo({top:0,behavior:"smooth"});if(name==="draw")renderDraw();if(name==="results")renderResults()}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>page(b.dataset.page)));
$("addGiver").onclick=()=>{let name=$("giverName").value.trim(),qty=Math.floor(+$("giverQty").value);if(!name)return showToast("Enter a contributor name.");if(!Number.isFinite(qty)||qty<1||qty>30)return showToast("Quantity must be 1–30.");if(state.started)return showToast("Registration is locked after the first draw.");if(state.givers.some(g=>g.name.toLowerCase()===name.toLowerCase()))return showToast("This name is already registered.");state.givers.push({id:id(),no:state.givers.length+1,name,qty});$("giverName").value="";$("giverQty").value="1";save();showToast("Gift giver added.")};
$("clearGivers").onclick=()=>{if(state.started)return showToast("Event has started; registration is locked.");if(confirm("Clear all gift givers?")){state.givers=[];save()}};
$("saveSetup").onclick=()=>{if(state.started)return showToast("Settings are locked after the first draw.");state.eventName=$("eventName").value.trim()||"SDC CHRISTMAS 2026";state.eventDate=$("eventDate").value;state.duration=+$("duration").value;state.sound=$("sound").value;state.noRepeatAnim=$("noRepeatAnim").checked;state.noReciprocal=$("noReciprocal").checked;save();showToast("Settings saved.")};
$("nextStart").onclick=()=>{if(!state.givers.length)return showToast("Add gift givers first.");if(state.started){if(!confirm("Reset the event and erase all draw results? Export a backup first."))return;state.draws=[];state.started=false;state.currentRecipientId=null;state.firstRecipientId=null;state.lastAnim=-1;save();showToast("Event reset. Registration remains.");return;}if(totalGifts()<2)return showToast("At least 2 gift units are required.");if(state.givers.length<2)return showToast("At least 2 different participants are required.");state.started=true;const first=pick(state.givers.map(g=>g.id));state.currentRecipientId=first;state.firstRecipientId=first;save();showToast("First recipient selected randomly.")};
$("drawAction").onclick=()=>{if(!state.started){$("nextStart").click();return}if(remainingUnits()<=0)return finishDraw();performDraw()};
$("skipAnimation").onclick=()=>{if(!state.draws.length)return showToast("No saved result to reveal.");showSavedResult(state.draws[state.draws.length-1])};
function pick(arr){return arr[Math.floor(Math.random()*arr.length)]}
function giftUnits(){let units=[],giftNo=0;for(const g of state.givers){for(let i=1;i<=g.qty;i++){giftNo++;let used=state.draws.some(d=>d.giverId===g.id&&d.unitNo===i);if(!used)units.push({giverId:g.id,unitNo:i,giftNo})}}return units}
function giftNoFor(giverId,unitNo){let n=0;for(const g of state.givers){for(let i=1;i<=g.qty;i++){n++;if(g.id===giverId&&i===unitNo)return n}}return 0}
function pairUsed(giverId,recipientId){return state.draws.some(d=>d.giverId===giverId&&d.recipientId===recipientId)}
function eligibleUnits(recipientId){return giftUnits().filter(u=>u.giverId!==recipientId&&!pairUsed(u.giverId,recipientId))}
function performDraw(){
 const recipientId=state.currentRecipientId;
 if(!recipientId)return showToast("Admin must start the event first.");
 let eligible=eligibleUnits(recipientId);
 if(!eligible.length){showToast("No valid gift remains for this recipient. Admin needs to resolve the chain.");$("drawHint").textContent="No eligible gift unit for this recipient. Admin intervention required.";return}
 const unit=pick(eligible);
 // Lock the real result immediately, before the animation begins.
 const draw={id:id(),seq:state.draws.length+1,recipientId,giverId:unit.giverId,unitNo:unit.unitNo,giftNo:unit.giftNo,createdAt:new Date().toISOString(),animation:null};
 state.draws.push(draw);
 state.currentRecipientId=unit.giverId;
 let anim=pickAnim();draw.animation=anim.name;state.lastAnim=anim.index;save();
 runAnimation(anim,draw);
}
function pickAnim(){let choices=santaTypes.map((x,i)=>({...x,index:i}));if(state.noRepeatAnim&&state.lastAnim>=0&&choices.length>1)choices=choices.filter(x=>x.index!==state.lastAnim);return pick(choices)}
function runAnimation(anim,draw){
 const btn=$("drawAction"),scene=$("stealScene");
 btn.disabled=true;btn.textContent="SANTA IS STEALING THE PAPER…";
 $("resultPanel").classList.add("hidden");
 $("drawStatus").textContent="PAPER DRAWN!";
 $("paperNumber").textContent="📜";
 $("drawHint").textContent="A hand reaches into the red sack… Santa is coming!";
 $("santaEmoji").classList.add("hidden");

 // Force the animation scene above Safari, navigation and the normal draw card.
 document.body.classList.add("santa-animation-active","draw-mode");
 scene.className="steal-scene";
 scene.style.cssText="display:flex!important;position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;min-height:100vh!important;z-index:999999!important;visibility:visible!important;opacity:1!important;border-radius:0!important;overflow:hidden!important;";
 $("sceneCaption").textContent=anim.name.toUpperCase()+" IS STEALING THE PAPER!";
 $("sceneHand").textContent=["🧤","🖐️","🤚","🧤","✋","🖐️","🤚","🧤","✋","🖐️"][anim.index];
 $("sceneSanta").textContent=["🎅","🎅🏻","🎅🏽","🎅","🎅🏻","🎅🏽","🎅","🎅🏻","🎅🏽","🎅"][anim.index];
 $("scenePaper").textContent="📜";
 // Restart all CSS keyframes deterministically on every draw.
 void scene.offsetWidth;
 scene.classList.add("active","steal-v"+(anim.index+1));
 const dur=Math.max(7200,Number(state.duration||8)*1000);
 const flashAt=dur-650;
 window.setTimeout(()=>{
   const flash=$("drawFlash");
   flash.style.cssText="display:block!important;position:fixed!important;inset:0!important;z-index:1000001!important;background:#fff!important;pointer-events:none!important;";
   flash.classList.remove("show");void flash.offsetWidth;flash.classList.add("show");
   window.setTimeout(()=>{flash.classList.remove("show");flash.style.cssText="";},650);
 },flashAt);
 window.setTimeout(()=>{
   scene.className="steal-scene";
   scene.style.cssText="";
   document.body.classList.remove("santa-animation-active","draw-mode");
   showSavedResult(draw);
   btn.disabled=false;
   btn.textContent="🎁 NEXT GIFT / CONTINUE";
 },dur);
}
function showSavedResult(d){
 $("drawStatus").textContent="GIFT REVEALED!";$("recipientName").textContent=giverName(d.recipientId);$("paperNumber").textContent="✨";$("drawHint").textContent=`Draw #${d.seq} • ${d.animation||"Santa surprise"}`;
 $("resultNo").textContent="GIFT NO. "+String(d.giftNo||giftNoFor(d.giverId,d.unitNo)||"???").padStart(3,"0");
 $("resultGiver").textContent=giverName(d.giverId);$("resultUnit").textContent="Gift unit "+d.unitNo+" • Giver: "+String(state.givers.find(g=>g.id===d.giverId)?.no||"?").padStart(3,"0")+" • Recipient: "+giverName(d.recipientId);
 $("resultPanel").classList.remove("hidden");
 if(remainingUnits()===0){$("drawAction").textContent="🎄 EXCHANGE COMPLETE";$("drawAction").disabled=true;$("drawHint").textContent="All gift units have been drawn. Merry Christmas!"}
 else{$("drawAction").textContent="🎁 NEXT GIFT / CONTINUE";$("drawAction").disabled=false}
 renderDraw();
}
function finishDraw(){showToast("All gift units have been drawn. Merry Christmas!")}
function renderAll(){renderHome();renderGivers();renderDraw();renderResults();syncSetup()}
function renderHome(){$("homeGivers").textContent=state.givers.length;$("homeTotal").textContent=totalGifts();$("homeDrawn").textContent=drawnCount();$("homeRemaining").textContent=remainingUnits()}
function renderGivers(){$("giverCount").textContent=state.givers.length;$("giftCount").textContent=totalGifts();const el=$("giverList");if(!state.givers.length){el.innerHTML='<p class="muted small">No contributors registered yet.</p>';return}el.innerHTML='<table><thead><tr><th>GIVER NO.</th><th>GIFT GIVER</th><th>GIFT NO.</th><th>QTY</th><th></th></tr></thead><tbody>'+state.givers.map(g=>{let start=giftNoFor(g.id,1),end=giftNoFor(g.id,g.qty),range=g.qty===1?String(start).padStart(3,"0"):String(start).padStart(3,"0")+"–"+String(end).padStart(3,"0");return `<tr><td>${String(g.no).padStart(3,"0")}</td><td>${esc(g.name)}</td><td><b>${range}</b></td><td>${g.qty}</td><td><button data-del="${g.id}" ${state.started?"disabled":""}>Remove</button></td></tr>`}).join("")+'</tbody></table>';el.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{if(state.started)return;if(confirm("Remove this gift giver?")){state.givers=state.givers.filter(g=>g.id!==b.dataset.del);state.givers.forEach((g,i)=>g.no=i+1);save()}})}
function renderDraw(){$("drawAvailable").textContent=remainingUnits();$("drawDone").textContent=drawnCount();$("drawGiversLeft").textContent=new Set(giftUnits().map(u=>u.giverId)).size;const pool=$("poolList");const left=state.givers.map(g=>({...g,remaining:giftUnits().filter(u=>u.giverId===g.id).length})).filter(g=>g.remaining>0);pool.innerHTML=left.length?left.map(g=>{let nums=giftUnits().filter(u=>u.giverId===g.id).map(u=>String(u.giftNo).padStart(3,"0")).join(", ");return `<div class="pool-row"><span><b>GIVER ${String(g.no).padStart(3,"0")} · ${esc(g.name)}</b><br><small>Gift no. ${nums} remaining</small></span><b>${g.remaining}</b></div>`}).join(""):'<p class="muted small">No gifts remaining.</p>';if(!state.started){$("drawStatus").textContent="READY TO START?";$("recipientName").textContent="—";$("drawHint").textContent="Admin starts the first recipient draw.";$("drawAction").textContent="🎅 START DRAW";$("drawAction").disabled=false}else if(state.currentRecipientId){$("drawStatus").textContent="CURRENT RECIPIENT";$("recipientName").textContent=giverName(state.currentRecipientId);if(!state.draws.length){$("drawHint").textContent="This is the first recipient. Tap to draw a gift giver.";$("drawAction").textContent="🎁 TAP YOUR GIFT";$("drawAction").disabled=false}else if(!$("resultPanel").classList.contains("hidden")){$("drawHint").textContent="The selected giver is next in the chain."}else{$("drawHint").textContent="Current recipient: tap to draw.";$("drawAction").textContent="🎁 TAP YOUR GIFT";$("drawAction").disabled=false}}}
function renderResults(){$("resultTotal").textContent=totalGifts();$("resultDrawn").textContent=drawnCount();$("resultLeft").textContent=remainingUnits();const el=$("resultsTable");if(!state.draws.length){el.innerHTML='<p class="muted small">No draw results yet.</p>';return}el.innerHTML='<table><thead><tr><th>DRAW</th><th>GIFT NO.</th><th>GIFT GIVER</th><th>RECIPIENT</th></tr></thead><tbody>'+state.draws.map(d=>`<tr><td>${String(d.seq).padStart(2,"0")}</td><td><b>${String(d.giftNo||giftNoFor(d.giverId,d.unitNo)).padStart(3,"0")}</b></td><td>${esc(giverName(d.giverId))}</td><td>${esc(giverName(d.recipientId))}</td></tr>`).join("")+'</tbody></table>'}
function syncSetup(){$("eventName").value=state.eventName;$("eventDate").value=state.eventDate;$("duration").value=String(state.duration);$("sound").value=state.sound;$("noRepeatAnim").checked=state.noRepeatAnim;$("noReciprocal").checked=state.noReciprocal}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("exportCsv").onclick=()=>{let rows=[["Draw #","Gift No.","Gift Giver No.","Gift Giver","Recipient","Gift Unit","Animation","Timestamp"],...state.draws.map(d=>[d.seq,d.giftNo||giftNoFor(d.giverId,d.unitNo),state.givers.find(g=>g.id===d.giverId)?.no||"",giverName(d.giverId),giverName(d.recipientId),d.unitNo,d.animation,d.createdAt])];download("sdc-christmas-results.csv",rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\n"),"text/csv")};
$("shareText").onclick=async()=>{let txt=`🎄 ${state.eventName}\nGIFT EXCHANGE RESULTS\n\n`+state.draws.map(d=>`${String(d.seq).padStart(2,"0")}. GIFT ${String(d.giftNo||giftNoFor(d.giverId,d.unitNo)).padStart(3,"0")}: ${giverName(d.giverId)} → ${giverName(d.recipientId)}`).join("\n")+`\n\nTotal gifts: ${drawnCount()}\nMerry Christmas! – Sabah Diecast Club`;try{await navigator.clipboard.writeText(txt);showToast("Results copied. Paste into your group.")}catch(e){showToast("Clipboard unavailable. Use Export CSV or Print.")}};
$("printResults").onclick=()=>window.print();
$("backupJson").onclick=()=>download("sdc-christmas-backup.json",JSON.stringify(state,null,2),"application/json");
$("restoreJson").onclick=()=>$("restoreFile").click();
$("restoreFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{let obj=JSON.parse(await f.text());if(!Array.isArray(obj.givers)||!Array.isArray(obj.draws))throw Error();if(!confirm("Replace current app data with this backup?"))return;state={...defaultState,...obj};save();showToast("Backup restored.")}catch(err){showToast("Invalid backup file.")}};
function download(name,content,type){let blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
$("adminBadge").onclick=()=>showToast("V1.1 admin controls are local and not password-protected.");
$("exitDraw").onclick=()=>page("home");
renderAll();syncSetup();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
