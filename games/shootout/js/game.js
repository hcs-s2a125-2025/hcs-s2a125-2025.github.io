(()=>{
"use strict";
const $=id=>document.getElementById(id),canvas=$("arena"),ctx=canvas.getContext("2d"),W=960,H=600;
const roster=[
{id:"watermelon",emoji:"🍉",name:"スイカ",style:"分裂する弾",desc:"着弾後に小弾へ分裂",charge:"分裂数が増える",special:"横方向へ高速スライド",color:"#8bd58c"},
{id:"coconut",emoji:"🥥",name:"ココナッツ",style:"重量級ショット",desc:"大きく重い弾で狙い撃つ",charge:"弾速とサイズが上昇",special:"強い反動で後退",color:"#d2b48c"},
{id:"corn",emoji:"🌽",name:"トウモロコシ",style:"連続散弾",desc:"小さな弾を3連射",charge:"連射数が増える",special:"前方へ大きくステップ",color:"#f2d45c"},
{id:"avocado",emoji:"🥑",name:"アボカド",style:"カーブ弾",desc:"相手へ向かって曲がる",charge:"カーブが強くなる",special:"狙った方向へ短距離ワープ",color:"#9dc66c"},
{id:"pizza",emoji:"🍕",name:"ピザ",style:"扇状攻撃",desc:"横に広がる3方向ショット",charge:"扇の幅と弾数が増える",special:"前方へ5方向の拡散弾",color:"#f0a34e"},
{id:"sushi",emoji:"🍣",name:"寿司",style:"精密射撃",desc:"高速でまっすぐ飛ぶ",charge:"さらに高速・大型化",special:"一瞬だけ高速ダッシュ",color:"#f18d9c"},
{id:"taco",emoji:"🌮",name:"タコス",style:"ジグザグ弾",desc:"左右に揺れながら進む",charge:"揺れ幅が大きくなる",special:"位置をずらすフェイント",color:"#d9b15b"},
{id:"donut",emoji:"🍩",name:"ドーナツ",style:"旋回ブーメラン",desc:"弧を描いて戻ってくる",charge:"旋回半径が大きくなる",special:"回転する接近トラップを設置",color:"#d88bb0"},
{id:"icecream",emoji:"🍦",name:"ソフトクリーム",style:"減速フィールド",desc:"弾が通過すると減速する",charge:"フィールドが広がる",special:"相手側に短時間の減速域",color:"#b7d8e8"},
{id:"chocolate",emoji:"🍫",name:"チョコレート",style:"時間差分裂弾",desc:"一定時間後に小弾へ分裂",charge:"分裂タイミングが短縮",special:"その場に遅延トラップを設置",color:"#b98165"}
];
const ENERGY_MAX=100,ENERGY_REGEN=8,NORMAL_COST=10;
const CHARGE_MAX=2.2,CHARGE_TIER_1=.55,CHARGE_TIER_2=1.25;
const chargeLevel=seconds=>seconds+1e-8<CHARGE_TIER_1?0:seconds+1e-8<CHARGE_TIER_2?1:2;
// Shared match rules. Character attacks and costs are tuned separately.
const POINTS_TO_WIN=3, MAX_ROUNDS=7, ROUND_TIME=30, PRESSURE_TIME=10;
const READY_TIME=1.5, POINT_TIME=1.25, TICK=1/60;
const IMPACT_TIME=.36, SCORE_POP_TIME=.26;
const SHOT_COLORS=["#d4e89a","#ff9879"];
let impacts=[];
const motionPreference=window.matchMedia?.("(prefers-reduced-motion: reduce)");
const reduceMotion=()=>motionPreference?.matches===true;
const MIN_X=35, MAX_X=W-MIN_X, PRESSURE_INSET=210;
let movementSpeed=2.6;
let score=[0,0],round=0,phase="idle",phaseLeft=0,roundLeft=0,point=0,accumulator=0;
const canPlay=()=>active&&!paused&&phase==="play";
const lane=(seconds=roundLeft)=>{
 const inset=PRESSURE_INSET*clamp(1-seconds/PRESSURE_TIME,0,1);
 return [MIN_X+inset,MAX_X-inset];
};
const CHARGE_COSTS={watermelon:[22,32],coconut:[20,30],corn:[24,36],avocado:[22,32],pizza:[25,38],sushi:[18,28],taco:[22,32],donut:[25,38],icecream:[20,30],chocolate:[24,36]};
const SPECIAL_COSTS={watermelon:20,coconut:30,corn:25,avocado:30,pizza:35,sushi:20,taco:25,donut:35,icecream:40,chocolate:30};
let chosen=[null,null],selecting=0,players=[],shots=[],zones=[],active=false,paused=false,last=0,raf=0,charging=[null,null];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function show(id){document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));$(id).classList.add("active")}
function renderRoster(){
 $("roster").innerHTML=roster.map(c=>'<button type="button" class="character" data-id="'+c.id+'" aria-pressed="false"><span class="emoji">'+c.emoji+'</span><b>'+c.name+'</b><small>'+c.style+'<br>'+c.desc+'</small></button>').join("");
 $("roster").querySelectorAll(".character").forEach(b=>b.addEventListener("click",()=>pick(b.dataset.id)));
}
function updateRoster(){
 $("roster").querySelectorAll(".character").forEach(b=>{
  b.classList.toggle("selected",chosen.includes(b.dataset.id));
  b.setAttribute("aria-pressed",String(chosen[selecting]===b.dataset.id));
 });
}
function focusRoster(){ $("roster").querySelector(".character").focus(); }
function pick(id){chosen[selecting]=id;if(selecting===0){$("selectionSummary").textContent="1P："+roster.find(c=>c.id===id).emoji+" "+roster.find(c=>c.id===id).name+" を選択。続けて2Pを選んでください。";$("confirmSelect").disabled=false;$("confirmSelect").textContent="2Pの選択へ"}else{$("selectionSummary").textContent="1P："+roster.find(c=>c.id===chosen[0]).emoji+"　／　2P："+roster.find(c=>c.id===id).emoji+"　選択完了。";$("confirmSelect").disabled=false;$("confirmSelect").textContent="戦闘開始"}updateRoster()}
function beginSelect(){chosen=[null,null];selecting=0;$("turn1").classList.add("current");$("turn2").classList.remove("current");$("confirmSelect").disabled=true;$("confirmSelect").textContent="2Pの選択へ";$("selectionSummary").textContent="1Pのキャラクターを選んでください。";updateRoster();show("selectScreen");focusRoster()}
function nextSelect(){if(!chosen[0])return;if(selecting===0){selecting=1;$("turn1").classList.remove("current");$("turn2").classList.add("current");$("confirmSelect").disabled=true;$("confirmSelect").textContent="戦闘開始";$("selectionSummary").textContent="2Pのキャラクターを選んでください。";updateRoster();focusRoster()}else if(chosen[1])startBattle()}
const pageContent=document.querySelectorAll("body > header, main");
let modal=null,focusBeforePause=null;
function openModal(id,buttonId){
 modal=$(id);
 modal.classList.remove("hidden");
 pageContent.forEach(el=>{el.inert=true});
 $(buttonId).focus();
}
function closeModal(){
 if(!modal)return;
 modal.classList.add("hidden");
 modal=null;
 pageContent.forEach(el=>{el.inert=false});
}
function showTitle(){closeModal();cancelCharges();active=false;paused=false;show("startScreen");$("goSelect").focus()}
function cancelCharge(i){
 charging[i]=null;
 if(players[i])players[i].charge=0;
 $("touchFire"+(i+1)).removeAttribute?.("data-held");
}
function cancelCharges(){cancelCharge(0);cancelCharge(1)}
function pauseGame(){
 focusBeforePause=$("battleScreen").contains(document.activeElement)?document.activeElement:canvas;
 paused=true;cancelCharges();openModal("pauseOverlay","resumeGame");
}
function resumeGame(){
 if(!paused)return;
 paused=false;closeModal();
 (focusBeforePause===$("touchPause")?canvas:focusBeforePause)?.focus({preventScroll:true});
 focusBeforePause=null;last=performance.now();
}
function startRound(){
 round++;
 // Swap spawn sides each round; both lanes have identical geometry.
 const side=round%2===1?1:-1;
 players=chosen.map((id,i)=>({
  id:i+1,x:W/2+(i===0?-1:1)*side*140,y:i===0?510:90,
  moveDir:i===0?side:-side,face:roster.find(c=>c.id===id),
  color:i===0?"#91ad55":"#e66b50",dir:i===0?-1:1,
  charge:0,energy:ENERGY_MAX,special:0,slow:0,energyWarning:0
 }));
 shots=[];zones=[];impacts=[];cancelCharges();
 phase="ready";phaseLeft=READY_TIME;roundLeft=ROUND_TIME;point=0;
}
function startBattle(){
 score=[0,0];round=0;accumulator=0;startRound();active=true;paused=false;
 closeModal();focusBeforePause=null;show("battleScreen");
 canvas.focus({preventScroll:true});last=performance.now();if(!raf)raf=requestAnimationFrame(loop);
}
function beginCharge(i,source="keyboard"){
 if(!canPlay()||charging[i]!==null)return false;
 charging[i]=source;players[i].charge=0;return true;
}
function releaseCharge(i,source="keyboard"){
 if(!canPlay()||charging[i]!==source)return;
 const p=players[i],duration=p.charge;
 cancelCharge(i);shoot(p,duration);
}
function shoot(p,charge){const c=p.face,level=chargeLevel(charge),cost=level===0?NORMAL_COST:CHARGE_COSTS[c.id][level-1];if(p.energy<cost){p.energyWarning=.8;return false}p.energy-=cost;const base={x:p.x,y:p.y+p.dir*30,owner:p.id,age:0,life:2.8,v:p.id===1?-1:1};let list=[];
const add=(angle=0,extra={})=>list.push({...base,angle,speed:extra.speed||6.2,size:extra.size||7,kind:extra.kind||"normal",split:extra.split||0,delay:extra.delay||0,curve:extra.curve||0,zig:extra.zig||0,returning:false,originX:p.x});
switch(c.id){
case"watermelon":add(0,{speed:5.8,size:9,split:level+1});break;
case"coconut":add(0,{speed:3.8+level*1.1,size:12+level*2,kind:"heavy"});break;
case"corn":for(let n=0;n<3+level*2;n++)add((n-(2+level*2)/2)*.09,{speed:6.4,size:5});break;
case"avocado":add(0,{speed:5.2,size:8,curve:.8+level*.45});break;
case"pizza":for(let n=-1-level;n<=1+level;n++)add(n*.2,{speed:5.5,size:7});break;
case"sushi":add(0,{speed:10+level*3,size:7+level*2});break;
case"taco":add(0,{speed:6,size:8,zig:1.2+level*.55});break;
case"donut":add(0,{speed:5.2,size:10,kind:"boomerang",curve:1.8+level*.4});break;
case"icecream":add(0,{speed:5.3,size:8,kind:"frost"});break;
case"chocolate":add(0,{speed:5,size:9,kind:"delayed",delay:Math.max(.35,1-level*.25),split:2+level});break;
}
shots.push(...list);return true}
function special(p){if(!canPlay()||p.special>0)return;const c=p.face,cost=SPECIAL_COSTS[c.id],dir=p.id===1?-1:1;if(p.energy<cost){p.energyWarning=.8;return}p.energy-=cost;p.special=3.2;
switch(c.id){
case"watermelon":p.x=clamp(p.x+dir*125,42,918);break;
case"coconut":p.x=clamp(p.x-dir*70,42,918);shots.push({x:p.x,y:p.y+dir*30,owner:p.id,age:0,life:1.4,v:dir,speed:8,size:14,kind:"heavy",angle:0,originX:p.x});break;
case"corn":p.x=clamp(p.x+dir*165,42,918);p.special=3.8;break;
case"avocado":p.x=clamp(p.x+dir*100,42,918);break;
case"pizza":for(let n=-2;n<=2;n++)shots.push({x:p.x,y:p.y+dir*25,owner:p.id,age:0,life:1.4,v:dir,speed:5,size:7,kind:"normal",angle:n*.34,originX:p.x});break;
case"sushi":p.x=clamp(p.x+dir*155,42,918);break;
case"taco":p.x=clamp(p.x+(Math.random()-.5)*210,42,918);break;
case"donut":zones.push({x:p.x,y:p.y+dir*65,owner:p.id,age:0,life:1.3,r:55,kind:"orbit"});break;
case"icecream":zones.push({x:players[1-(p.id-1)].x,y:players[1-(p.id-1)].y,owner:p.id,age:0,life:2.2,r:105,kind:"slow"});break;
case"chocolate":zones.push({x:p.x,y:p.y+dir*95,owner:p.id,age:0,life:1.3,r:34,kind:"trap"});break;
}}
function useSpecial(i){
 const p=players[i],[lo,hi]=lane();
 special(p);
 p.x=clamp(p.x,lo,hi);
}
function advanceMatch(dt){
 if(phase==="ready"||phase==="point"){
  phaseLeft=Math.max(0,phaseLeft-dt);
  if(phaseLeft>1e-8)return;
  if(phase==="ready")phase="play";
  else if(score.includes(POINTS_TO_WIN)||round>=MAX_ROUNDS)finishMatch();
  else startRound();
  return;
 }
 if(phase!=="play")return;
 roundLeft=Math.max(0,roundLeft-dt);
 const [lo,hi]=lane(),hits=new Map();
 const registerHit=(owner,x,y)=>{
  if(!hits.has(owner))hits.set(owner,{owner,x,y});
 };
 players.forEach((p,i)=>{
  const slow=p.slow>0?.48:1;
  p.x=clamp(p.x,lo,hi)+p.moveDir*movementSpeed*dt*60*slow;
  if(p.x<lo){p.x=lo+(lo-p.x);p.moveDir=1}
  else if(p.x>hi){p.x=hi-(p.x-hi);p.moveDir=-1}
  p.special=Math.max(0,p.special-dt);p.slow=Math.max(0,p.slow-dt);
  p.energyWarning=Math.max(0,p.energyWarning-dt);
  if(charging[i])p.charge=Math.min(CHARGE_MAX,p.charge+dt);
  else p.energy=Math.min(ENERGY_MAX,p.energy+ENERGY_REGEN*dt);
 });
 shots.forEach(s=>{s.age+=dt;s.x+=Math.sin(s.angle)*s.speed*dt*60;s.y+=s.v*s.speed*Math.cos(s.angle)*dt*60;if(s.kind==="curve")s.x+=Math.sin(s.age*4)*s.curve;if(s.curve&&s.kind!=="boomerang")s.x+=(s.x<s.originX?1:-1)*s.curve*dt*22;if(s.zig)s.x+=Math.sin(s.age*13)*s.zig;if(s.kind==="boomerang"&&s.age>0.55){s.v*=-1;s.kind="returning"}if(s.kind==="delayed"&&s.age>s.delay&&!s.didSplit){s.didSplit=true;for(let n=0;n<s.split;n++)shots.push({x:s.x,y:s.y,owner:s.owner,age:0,life:1.1,v:s.v,speed:5.3,size:5,angle:(n-(s.split-1)/2)*.24,originX:s.x})}if(s.kind==="frost"){players.forEach(p=>{if(p.id!==s.owner&&Math.hypot(p.x-s.x,p.y-s.y)<75)p.slow=.35})}if(s.age>s.life||s.y<0||s.y>H||s.x<0||s.x>W)s.dead=true;const target=players[1-(s.owner-1)];if(!s.dead&&Math.hypot(s.x-target.x,s.y-target.y)<(s.size+21)){registerHit(s.owner,s.x,s.y);s.dead=true}if(!s.dead&&s.split>0&&s.age>.42&&!s.didSplit&&s.kind!=="delayed"){s.didSplit=true;for(let n=0;n<s.split;n++)shots.push({x:s.x,y:s.y,owner:s.owner,age:0,life:1.1,v:s.v,speed:5.6,size:5,angle:(n-(s.split-1)/2)*.25,originX:s.x})}});shots=shots.filter(s=>!s.dead);zones.forEach(z=>{z.age+=dt;if(z.kind==="slow"){players.forEach(p=>{if(p.id!==z.owner&&Math.hypot(p.x-z.x,p.y-z.y)<z.r)p.slow=.2})}if(z.kind==="orbit"){const target=players[1-(z.owner-1)];if(Math.hypot(target.x-z.x,target.y-z.y)<z.r)registerHit(z.owner,target.x,target.y)}if(z.kind==="trap"&&z.age>z.life){for(let n=-1;n<=1;n++)shots.push({x:z.x,y:z.y,owner:z.owner,age:0,life:1.3,v:z.owner===1?-1:1,speed:6,size:7,angle:n*.22,originX:z.x});z.dead=true}});zones=zones.filter(z=>!z.dead&&z.age<z.life)
 if(hits.size)impacts=[...hits.values()];
 if(hits.size===1)awardPoint(hits.keys().next().value);
 else if(hits.size===2)awardPoint(0,"相打ち");
 else if(roundLeft<=1e-8)awardPoint(0,"時間切れ");
}
function awardPoint(id,reason){
 point=id;pointReason=reason;phase="point";phaseLeft=POINT_TIME;
 if(id)score[id-1]++;
 cancelCharges();
}
let pointReason="";
function finishMatch(){
 active=false;paused=false;phase="done";
 const winner=score[0]===score[1]?0:score[0]>score[1]?1:2;
 $("resultTitle").textContent=winner?winner+"P WIN":"DRAW";
 const verdict=winner?players[winner-1].face.emoji+" "+players[winner-1].face.name+" の勝利。":"引き分け。";
 $("resultText").textContent=verdict+" 最終スコア "+score.join(" – ");
 openModal("resultOverlay","again");
}
function drawResourceHud(){
 players.forEach(p=>{
  const isFirst=p.id===1,w=264,h=52,x=isFirst?8:W-w-8,y=isFirst?H-h-4:4;
  const left=x+8,meterX=x+105,meterW=151;
  const energyRatio=clamp(p.energy/ENERGY_MAX,0,1);
  const chargeRatio=clamp(p.charge/CHARGE_MAX,0,1);
  const tier=chargeLevel(p.charge);
  const canUseSpecial=p.special<=0&&p.energy>=SPECIAL_COSTS[p.face.id];
  const specialLabel=p.special>0?"SPECIAL "+(Math.ceil(p.special*10)/10).toFixed(1)+"s":
    canUseSpecial?"SPECIAL READY":"SPECIAL LOW ENERGY";
  ctx.save();
  ctx.fillStyle="#2b1d16";ctx.globalAlpha=.94;ctx.fillRect(x,y,w,h);ctx.globalAlpha=1;
  ctx.strokeStyle=p.color;ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
  ctx.textAlign="left";ctx.textBaseline="alphabetic";ctx.font="bold 13px sans-serif";
  ctx.fillStyle="#fff0d6";ctx.fillText(p.id+"P ENERGY",left,y+14);
  ctx.fillText("CHARGE "+tier+"/2",left,y+30);
  ctx.fillStyle=canUseSpecial?"#cce29d":p.special>0?"#fff0d6":"#ffc0ae";
  ctx.fillText(specialLabel,left,y+46);
  ctx.fillStyle="#07100b";ctx.fillRect(meterX,y+6,76,9);
  ctx.fillStyle=p.energyWarning>0?"#e47777":p.color;ctx.fillRect(meterX,y+6,76*energyRatio,9);
  ctx.fillStyle="#fff0d6";ctx.textAlign="right";ctx.fillText(Math.floor(p.energy)+"/"+ENERGY_MAX,x+w-8,y+14);
  ctx.fillStyle="#07100b";ctx.fillRect(meterX,y+21,meterW,10);
  ctx.fillStyle=p.color;ctx.fillRect(meterX,y+21,meterW*chargeRatio,10);
  [CHARGE_TIER_1,CHARGE_TIER_2].forEach(time=>{
   const mark=meterX+Math.round(meterW*time/CHARGE_MAX);
   ctx.fillStyle="#2b1d16";ctx.fillRect(mark-1,y+20,3,12);
   ctx.fillStyle="#fff0d6";ctx.fillRect(mark,y+20,1,12);
  });
  ctx.restore();
 });
}
function drawImpacts(){
 if(phase!=="point"||reduceMotion())return;
 const t=(POINT_TIME-phaseLeft)/IMPACT_TIME;
 if(t>=1)return;
 const out=1-(1-t)**3, fade=(1-t)**1.6;
 for(const {x,y,owner} of impacts){
  const ink=SHOT_COLORS[owner-1];
  ctx.save();ctx.translate(x,y);
  ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.globalAlpha=.9*fade;
  ctx.beginPath();ctx.arc(0,0,10+out*39,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle="#fff7da";ctx.lineWidth=2;ctx.globalAlpha=fade*.8;
  ctx.beginPath();ctx.arc(0,0,6+out*22,0,Math.PI*2);ctx.stroke();
  // Fixed offsets keep presentation independent of gameplay randomness.
  for(let i=0;i<8;i++){
   const angle=i*(Math.PI/4)+owner*.24;
   const distance=12+out*(34+(i%3)*8);
   const x=Math.cos(angle)*distance,y=Math.sin(angle)*distance;
   ctx.globalAlpha=fade;ctx.fillStyle=i%3===0?"#fff7da":ink;
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);
   const r=(i%2===0?3.4:2.4)*(1-.45*t);
   ctx.beginPath();ctx.ellipse(0,0,r*1.65,r,0,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  ctx.restore();
 }
}
function drawShot(s){
 const ink=SHOT_COLORS[s.owner-1];
 ctx.save();ctx.translate(s.x,s.y);
 if(!reduceMotion()){
  const tail=Math.min(24,4+s.speed*2);
  ctx.lineWidth=Math.max(2,s.size*.65);ctx.lineCap="round";
  ctx.globalAlpha=.30;ctx.strokeStyle=ink;ctx.beginPath();ctx.moveTo(0,0);
  ctx.lineTo(-Math.sin(s.angle)*tail,-s.v*Math.cos(s.angle)*tail);ctx.stroke();
  ctx.globalAlpha=1;
 }
 ctx.beginPath();ctx.arc(0,0,s.size,0,Math.PI*2);ctx.fillStyle=ink;ctx.fill();
 ctx.strokeStyle="#302219";ctx.lineWidth=1.5;ctx.stroke();
 ctx.beginPath();ctx.arc(-s.size*.25,-s.size*.28,s.size*.32,0,Math.PI*2);ctx.fillStyle="#fff7db";ctx.fill();
 ctx.restore();
}
function drawScore(){
 ctx.fillStyle="#2b1d16";ctx.fillRect(W/2-136,7,272,53);
 ctx.font="bold 16px sans-serif";ctx.fillStyle="#ead5b0";ctx.fillText("1P",W/2-78,24);ctx.fillText("2P",W/2+78,24);
 ctx.fillText(":",W/2,24);
 score.forEach((value,i)=>{
  const scored=phase==="point"&&point===i+1;
  const t=clamp((POINT_TIME-phaseLeft)/SCORE_POP_TIME,0,1);
  const pulse=scored&&!reduceMotion()?Math.sin(t*Math.PI):0;
  const x=W/2+(i===0?-1:1)*34;
  ctx.save();ctx.translate(x,24);ctx.scale(1+.26*pulse,1+.26*pulse);
  ctx.font="bold 24px sans-serif";ctx.fillStyle=scored?"#fff5c5":SHOT_COLORS[i];
  ctx.fillText(String(value),0,0);ctx.restore();
 });
}
function drawMatchHud(){
 if(!round)return;
 const [lo,hi]=lane();
 ctx.save();
 ctx.textAlign="center";ctx.textBaseline="middle";
 if(roundLeft<PRESSURE_TIME&&phase!=="ready"){
  ctx.fillStyle="#29131680";ctx.fillRect(0,57,lo-31,H-114);ctx.fillRect(hi+31,57,W-hi-31,H-114);
  ctx.strokeStyle="#f8b87c";ctx.setLineDash([7,7]);
  for(const x of [lo-31,hi+31]){
   ctx.beginPath();ctx.moveTo(x,57);ctx.lineTo(x,H-57);ctx.stroke();
  }
  ctx.setLineDash([]);
 }
 drawScore();
 ctx.font="bold 14px sans-serif";ctx.fillStyle=roundLeft<=PRESSURE_TIME?"#ffb583":"#e8cfa9";
 ctx.fillText("ROUND "+round+"/"+MAX_ROUNDS+"   •   "+Math.ceil(roundLeft)+"s",W/2,46);
 if(phase==="ready"||phase==="point"){
  const label=phase==="ready"?(phaseLeft>.75?"READY":"GO"):point?point+"P POINT":pointReason;
  ctx.fillStyle="#2b1d16ed";ctx.fillRect(W/2-150,H/2-36,300,72);
  const accent=phase==="point"&&point?SHOT_COLORS[point-1]:"#e8cfa9";
  ctx.fillStyle=accent;ctx.fillRect(W/2-150,H/2-36,5,72);
  ctx.font="bold 34px sans-serif";ctx.fillStyle="#fff0d6";ctx.fillText(label,W/2,H/2);
 }
 ctx.restore();
}
function draw(){ctx.clearRect(0,0,W,H);const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#684a35");g.addColorStop(.5,"#3f2b21");g.addColorStop(1,"#684a35");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.strokeStyle="#795c43";ctx.lineWidth=1;for(let x=40;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(let y=40;y<H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}ctx.setLineDash([8,10]);ctx.strokeStyle="#b58b5e";ctx.beginPath();ctx.moveTo(0,300);ctx.lineTo(W,300);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle="#e4c99b";ctx.font="12px sans-serif";ctx.textAlign="center";if(phase==="play")ctx.fillText("FOOD FIGHT ARENA",480,290);
zones.forEach(z=>{ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,Math.PI*2);ctx.fillStyle=z.kind==="slow"?"#a9d9ed22":"#dca2c533";ctx.fill();ctx.strokeStyle=z.kind==="slow"?"#a9d9ed88":"#dca2c588";ctx.stroke()});
players.forEach(p=>{ctx.save();ctx.shadowColor=p.color;ctx.shadowBlur=20;ctx.beginPath();ctx.arc(p.x,p.y,31,0,Math.PI*2);ctx.fillStyle=p.color+"22";ctx.fill();ctx.strokeStyle=p.color;ctx.lineWidth=2;ctx.stroke();ctx.shadowBlur=0;ctx.font="42px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(p.face.emoji,p.x,p.y);ctx.fillStyle=p.color;ctx.font="bold 13px sans-serif";ctx.fillText((p.moveDir<0?"◀ ":"")+(p.id===1?"1P":"2P")+(p.moveDir>0?" ▶":""),p.x,p.y+(p.id===1?-48:51));if(p.special>0){ctx.strokeStyle=p.color+"99";ctx.beginPath();ctx.arc(p.x,p.y,39,0,Math.PI*2);ctx.stroke()}ctx.restore()});
shots.forEach(drawShot);drawImpacts();
if(!touchMode())drawResourceHud();
drawMatchHud();updateTouchHud()}
function loop(now){
 const dt=clamp((now-last)/1000,0,.1);last=now;
 if(active&&!paused){
  accumulator+=dt;
  while(accumulator+1e-9>=TICK&&active&&!paused){
   accumulator=Math.max(0,accumulator-TICK);advanceMatch(TICK);
  }
 }
 draw();raf=active?requestAnimationFrame(loop):0;
}
const touchQuery=window.matchMedia?.("(any-pointer: coarse)");
function touchMode(){return touchQuery?.matches===true}
function changeText(el,value){if(el.textContent!==value)el.textContent=value}
function updateTouchHud(){
 if(!touchMode()||!round)return;
 changeText($("touchMatchStatus"),"R "+round+" / "+MAX_ROUNDS+"  ·  "+Math.ceil(roundLeft)+"秒");
 players.forEach((p,i)=>{
  const meter=$("touchEnergy"+p.id),bar=$("touchFire"+p.id);
  const energy=Math.floor(p.energy);
  if(meter.value!==energy)meter.value=energy;
  const scoreLabel=$("touchPlayer"+p.id);
  changeText(scoreLabel,p.id+"P · "+score[i]+"点");
  const scoring=phase==="point"&&point===p.id;
  if(scoreLabel.hasAttribute("data-point")!==scoring)scoreLabel.toggleAttribute("data-point",scoring);
  const special=p.special>0?Math.ceil(p.special)+"秒":p.energy<SPECIAL_COSTS[p.face.id]?"エネ不足":"必殺 OK";
  changeText($("touchSpecial"+p.id),special);
  const tier=String(chargeLevel(p.charge));
  if(bar.dataset.tier!==tier)bar.dataset.tier=tier;
 });
}
function setDirection(i,dir){if(canPlay())players[i].moveDir=dir}
function touchAction(button,source){
 const i=Number(button.dataset.player)-1;
 if(!canPlay())return;
 if(button.hasAttribute("data-move"))setDirection(i,Number(button.dataset.move));
 else if(button.hasAttribute("data-special"))useSpecial(i);
 else if(beginCharge(i,source))button.setAttribute("data-held","");
}
for(const button of document.querySelectorAll(".touch-buttons button")){
 const i=Number(button.dataset.player)-1;
 const source=e=>"pointer:"+e.pointerId;
 button.addEventListener("pointerdown",e=>{
  if(e.button!==0||!canPlay())return;
  e.preventDefault();
  if(button.hasAttribute("data-fire"))button.setPointerCapture(e.pointerId);
  touchAction(button,source(e));
 });
 button.addEventListener("pointerup",e=>releaseCharge(i,source(e)));
 const cancel=e=>{if(charging[i]===source(e))cancelCharge(i)};
 button.addEventListener("pointercancel",cancel);
 button.addEventListener("lostpointercapture",cancel);
 // Clicks created by keyboard/assistive tech act as an uncharged tap.
 button.addEventListener("click",e=>{
  if(e.detail!==0||!canPlay())return;
  const source="control";
  touchAction(button,source);
  releaseCharge(i,source);
 });
 button.addEventListener("contextmenu",e=>e.preventDefault());
}
$("touchPause").onclick=()=>{if(active&&!paused)pauseGame()};
const battleKeys=new Set(["KeyA","KeyD","Fire1","ArrowLeft","ArrowRight","Space","Enter","ShiftLeft","ShiftRight"]);
window.addEventListener("keydown",e=>{
 if(e.code==="Escape"&&active){
  e.preventDefault();
  if(!e.repeat)(paused?resumeGame:pauseGame)();
  return;
 }
 if(modal){
  if(e.key==="Tab"){
   const buttons=modal.querySelectorAll("button");
   const first=buttons[0],last=buttons[buttons.length-1],current=document.activeElement;
   if((e.shiftKey&&current===first)||(!e.shiftKey&&current===last)){
    e.preventDefault();(e.shiftKey?last:first).focus();
   }
  }
  return;
 }
 const action=e.key.toLowerCase()==="s"?"Fire1":e.code;
 if(!canPlay()||e.altKey||e.ctrlKey||e.metaKey||!battleKeys.has(action))return;
 if(e.target instanceof HTMLElement&&e.target.closest("button, input, textarea, select, a[href], [contenteditable]"))return;
 e.preventDefault();
 if(e.repeat)return;
 switch(action){
  case "KeyA":setDirection(0,-1);break;
  case "KeyD":setDirection(0,1);break;
  case "ArrowLeft":setDirection(1,-1);break;
  case "ArrowRight":setDirection(1,1);break;
  case "Fire1":beginCharge(0);break;
  case "Enter":beginCharge(1);break;
  case "Space":useSpecial(0);break;
  case "ShiftLeft":case "ShiftRight":useSpecial(1);break;
 }
});
window.addEventListener("keyup",e=>{
 if(!canPlay())return;
 if(e.key.toLowerCase()==="s")releaseCharge(0);
 if(e.code==="Enter")releaseCharge(1);
});
window.addEventListener("blur",()=>{if(active&&!paused)pauseGame()});
$("goSelect").onclick=beginSelect;
$("backStart").onclick=showTitle;
$("confirmSelect").onclick=nextSelect;
$("resumeGame").onclick=resumeGame;
$("pauseRestart").onclick=startBattle;
$("pauseReselect").onclick=()=>{active=false;paused=false;closeModal();beginSelect()};
$("pauseTitle").onclick=showTitle;
$("again").onclick=startBattle;
$("toTitle").onclick=showTitle;

const movementSpeedInput=$("movementSpeed"),movementSpeedValue=$("movementSpeedValue");
if(movementSpeedInput&&movementSpeedValue){
 movementSpeedInput.addEventListener("input",()=>{
  movementSpeed=Number(movementSpeedInput.value);
  movementSpeedValue.value=movementSpeed.toFixed(1);
  movementSpeedValue.textContent=movementSpeed.toFixed(1);
 });
 movementSpeed=Number(movementSpeedInput.value);
}
renderRoster();draw();
})();
