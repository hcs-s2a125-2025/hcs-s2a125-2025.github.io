(()=>{
"use strict";
const $=id=>document.getElementById(id),canvas=$("arena"),ctx=canvas.getContext("2d"),W=720,H=720;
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
const CHARGE_COSTS={watermelon:[22,32],coconut:[20,30],corn:[24,36],avocado:[22,32],pizza:[25,38],sushi:[18,28],taco:[22,32],donut:[25,38],icecream:[20,30],chocolate:[24,36]};
const SPECIAL_COSTS={watermelon:20,coconut:30,corn:25,avocado:30,pizza:35,sushi:20,taco:25,donut:35,icecream:40,chocolate:30};
let chosen=[null,null],selecting=0,players=[],shots=[],zones=[],active=false,last=0,raf=0,keys=new Set(),chargeStart=[0,0],charging=[false,false],cooldowns=[0,0],winner=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function show(id){document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));$(id).classList.add("active")}
function renderRoster(){ $("roster").innerHTML=roster.map(c=>'<button class="character '+(chosen.includes(c.id)?"selected":"")+'" data-id="'+c.id+'"><span class="emoji">'+c.emoji+'</span><b>'+c.name+'</b><small>'+c.style+'<br>'+c.desc+'</small></button>').join("");document.querySelectorAll(".character").forEach(b=>b.addEventListener("click",()=>pick(b.dataset.id)))}
function pick(id){chosen[selecting]=id;if(selecting===0){$("selectionSummary").textContent="1P："+roster.find(c=>c.id===id).emoji+" "+roster.find(c=>c.id===id).name+" を選択。続けて2Pを選んでください。";$("confirmSelect").disabled=false;$("confirmSelect").textContent="2Pの選択へ"}else{$("selectionSummary").textContent="1P："+roster.find(c=>c.id===chosen[0]).emoji+"　／　2P："+roster.find(c=>c.id===id).emoji+"　選択完了。";$("confirmSelect").disabled=false;$("confirmSelect").textContent="戦闘開始"}renderRoster()}
function beginSelect(){chosen=[null,null];selecting=0;$("turn1").classList.add("current");$("turn2").classList.remove("current");$("confirmSelect").disabled=true;$("confirmSelect").textContent="2Pの選択へ";$("selectionSummary").textContent="1Pのキャラクターを選んでください。";renderRoster();show("selectScreen")}
function nextSelect(){if(!chosen[0])return;if(selecting===0){selecting=1;$("turn1").classList.remove("current");$("turn2").classList.add("current");$("confirmSelect").disabled=true;$("confirmSelect").textContent="戦闘開始";$("selectionSummary").textContent="2Pのキャラクターを選んでください。";renderRoster()}else if(chosen[1])startBattle()}
function initPlayers(){players=[{id:1,x:360,y:610,face:roster.find(c=>c.id===chosen[0]),color:"#8bc59a",dir:-1,charge:0,energy:ENERGY_MAX,special:0,slow:0,energyWarning:0},{id:2,x:360,y:110,face:roster.find(c=>c.id===chosen[1]),color:"#e69bb0",dir:1,charge:0,energy:ENERGY_MAX,special:0,slow:0,energyWarning:0}];shots=[];zones=[];winner=0;charging=[false,false];chargeStart=[0,0];cooldowns=[0,0];$("fighter1").innerHTML='<span class="emoji">'+players[0].face.emoji+'</span><div class="fighter-info"><b>1P / '+players[0].face.name+'</b><small>'+players[0].face.style+'</small><div class="energy-ui"><div class="energy-meta"><span>ENERGY</span><b id="energyValue1">100 / 100</b></div><div class="energy-track"><i id="energyFill1"></i></div></div></div>';$("fighter2").innerHTML='<span class="emoji">'+players[1].face.emoji+'</span><div class="fighter-info"><b>2P / '+players[1].face.name+'</b><small>'+players[1].face.style+'</small><div class="energy-ui"><div class="energy-meta"><span>ENERGY</span><b id="energyValue2">100 / 100</b></div><div class="energy-track"><i id="energyFill2"></i></div></div></div>';updateEnergyHud()}
function updateEnergyHud(){players.forEach(p=>{const value=$("energyValue"+p.id),fill=$("energyFill"+p.id);if(!value||!fill)return;value.textContent=p.energyWarning>0?"ENERGY LOW":Math.floor(p.energy)+" / "+ENERGY_MAX;value.classList.toggle("low",p.energy<20||p.energyWarning>0);fill.style.width=(p.energy/ENERGY_MAX*100)+"%";fill.classList.toggle("low",p.energy<20)})}
function startBattle(){initPlayers();active=true;show("battleScreen");$("resultOverlay").classList.add("hidden");last=performance.now();if(!raf)raf=requestAnimationFrame(loop)}
function beginCharge(i){if(!active||charging[i])return;charging[i]=true;chargeStart[i]=performance.now()}
function releaseCharge(i){if(!charging[i]||!active)return;const duration=Math.min(2.2,(performance.now()-chargeStart[i])/1000);charging[i]=false;players[i].charge=0;shoot(players[i],duration)}
function shoot(p,charge){const c=p.face,level=charge<.55?0:charge<1.25?1:2,cost=level===0?NORMAL_COST:CHARGE_COSTS[c.id][level-1];if(p.energy<cost){p.energyWarning=.8;return false}p.energy-=cost;const base={x:p.x,y:p.y+p.dir*30,owner:p.id,age:0,life:2.8,v:p.id===1?-1:1};let list=[];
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
function special(p){if(!active||p.special>0)return;const c=p.face,cost=SPECIAL_COSTS[c.id],dir=p.id===1?-1:1;if(p.energy<cost){p.energyWarning=.8;return}p.energy-=cost;p.special=3.2;
switch(c.id){
case"watermelon":p.x=clamp(p.x+dir*125,42,678);break;
case"coconut":p.x=clamp(p.x-dir*70,42,678);shots.push({x:p.x,y:p.y+dir*30,owner:p.id,age:0,life:1.4,v:dir,speed:8,size:14,kind:"heavy",angle:0,originX:p.x});break;
case"corn":p.x=clamp(p.x+dir*165,42,678);p.special=3.8;break;
case"avocado":p.x=clamp(p.x+dir*100,42,678);break;
case"pizza":for(let n=-2;n<=2;n++)shots.push({x:p.x,y:p.y+dir*25,owner:p.id,age:0,life:1.4,v:dir,speed:5,size:7,kind:"normal",angle:n*.34,originX:p.x});break;
case"sushi":p.x=clamp(p.x+dir*155,42,678);break;
case"taco":p.x=clamp(p.x+(Math.random()-.5)*210,42,678);break;
case"donut":zones.push({x:p.x,y:p.y+dir*65,owner:p.id,age:0,life:1.3,r:55,kind:"orbit"});break;
case"icecream":zones.push({x:players[1-(p.id-1)].x,y:players[1-(p.id-1)].y,owner:p.id,age:0,life:2.2,r:105,kind:"slow"});break;
case"chocolate":zones.push({x:p.x,y:p.y+dir*95,owner:p.id,age:0,life:1.3,r:34,kind:"trap"});break;
}}
function update(dt,now){players.forEach((p,i)=>{const left=i===0?keys.has("a"):keys.has("ArrowLeft"),right=i===0?keys.has("d"):keys.has("ArrowRight");const slow=p.slow>0?0.48:1;p.x=clamp(p.x+((right?1:0)-(left?1:0))*5.2*dt*60*slow,35,685);p.special=Math.max(0,p.special-dt);p.slow=Math.max(0,p.slow-dt);p.energyWarning=Math.max(0,p.energyWarning-dt);if(charging[i]){p.charge=Math.min(2.2,(now-chargeStart[i])/1000)}else{p.energy=Math.min(ENERGY_MAX,p.energy+ENERGY_REGEN*dt)}});updateEnergyHud();shots.forEach(s=>{s.age+=dt;s.x+=Math.sin(s.angle)*s.speed*dt*60;s.y+=s.v*s.speed*Math.cos(s.angle)*dt*60;if(s.kind==="curve")s.x+=Math.sin(s.age*4)*s.curve;if(s.curve&&s.kind!=="boomerang")s.x+=(s.x<s.originX?1:-1)*s.curve*dt*22;if(s.zig)s.x+=Math.sin(s.age*13)*s.zig;if(s.kind==="boomerang"&&s.age>0.55){s.v*=-1;s.kind="returning"}if(s.kind==="delayed"&&s.age>s.delay&&!s.didSplit){s.didSplit=true;for(let n=0;n<s.split;n++)shots.push({x:s.x,y:s.y,owner:s.owner,age:0,life:1.1,v:s.v,speed:5.3,size:5,angle:(n-(s.split-1)/2)*.24,originX:s.x})}if(s.kind==="frost"){players.forEach(p=>{if(p.id!==s.owner&&Math.hypot(p.x-s.x,p.y-s.y)<75)p.slow=.35})}if(s.age>s.life||s.y<0||s.y>H||s.x<0||s.x>W)s.dead=true;const target=players[1-(s.owner-1)];if(!s.dead&&Math.hypot(s.x-target.x,s.y-target.y)<(s.size+21)){finish(s.owner);s.dead=true}if(!s.dead&&s.split>0&&s.age>.42&&!s.didSplit&&s.kind!=="delayed"){s.didSplit=true;for(let n=0;n<s.split;n++)shots.push({x:s.x,y:s.y,owner:s.owner,age:0,life:1.1,v:s.v,speed:5.6,size:5,angle:(n-(s.split-1)/2)*.25,originX:s.x})}});shots=shots.filter(s=>!s.dead);zones.forEach(z=>{z.age+=dt;if(z.kind==="slow"){players.forEach(p=>{if(p.id!==z.owner&&Math.hypot(p.x-z.x,p.y-z.y)<z.r)p.slow=.2})}if(z.kind==="orbit"){const target=players[1-(z.owner-1)];if(Math.hypot(target.x-z.x,target.y-z.y)<z.r)finish(z.owner)}if(z.kind==="trap"&&z.age>z.life){for(let n=-1;n<=1;n++)shots.push({x:z.x,y:z.y,owner:z.owner,age:0,life:1.3,v:z.owner===1?-1:1,speed:6,size:7,angle:n*.22,originX:z.x});z.dead=true}});zones=zones.filter(z=>!z.dead&&z.age<z.life)}
function finish(id){if(!active)return;active=false;winner=id;$("resultTitle").textContent=id===1?"1P WIN":"2P WIN";$("resultText").textContent=players[id-1].face.emoji+" "+players[id-1].face.name+" の一撃が命中。"+players[2-id].face.emoji+" "+players[2-id].face.name+" は敗北。";$("resultOverlay").classList.remove("hidden")}
function draw(){ctx.clearRect(0,0,W,H);const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,"#1c2920");g.addColorStop(.5,"#0b120e");g.addColorStop(1,"#1c2920");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.strokeStyle="#26372c";ctx.lineWidth=1;for(let x=40;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(let y=40;y<H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}ctx.setLineDash([8,10]);ctx.strokeStyle="#425247";ctx.beginPath();ctx.moveTo(0,360);ctx.lineTo(W,360);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle="#7e9082";ctx.font="12px sans-serif";ctx.textAlign="center";ctx.fillText("FOOD FIGHT ARENA",360,350);
zones.forEach(z=>{ctx.beginPath();ctx.arc(z.x,z.y,z.r,0,Math.PI*2);ctx.fillStyle=z.kind==="slow"?"#a9d9ed22":"#dca2c533";ctx.fill();ctx.strokeStyle=z.kind==="slow"?"#a9d9ed88":"#dca2c588";ctx.stroke()});
players.forEach(p=>{ctx.save();ctx.shadowColor=p.color;ctx.shadowBlur=20;ctx.beginPath();ctx.arc(p.x,p.y,31,0,Math.PI*2);ctx.fillStyle=p.color+"22";ctx.fill();ctx.strokeStyle=p.color;ctx.lineWidth=2;ctx.stroke();ctx.shadowBlur=0;ctx.font="42px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(p.face.emoji,p.x,p.y);ctx.fillStyle=p.color;ctx.font="bold 13px sans-serif";ctx.fillText(p.id===1?"1P":"2P",p.x,p.y+(p.id===1?51:-48));if(p.special>0){ctx.strokeStyle=p.color+"99";ctx.beginPath();ctx.arc(p.x,p.y,39,0,Math.PI*2);ctx.stroke()}const gx=clamp(p.x-54,10,W-118),gy=p.id===1?p.y+69:p.y-82,gw=108,gh=9,ratio=clamp(p.charge/2.2,0,1);ctx.shadowBlur=0;ctx.textAlign="center";ctx.textBaseline="alphabetic";ctx.font="bold 10px sans-serif";ctx.fillStyle=p.color;ctx.fillText((p.id===1?"1P":"2P")+" CHARGE",gx+gw/2,gy-5);ctx.fillStyle="#070d09";ctx.fillRect(gx,gy,gw,gh);ctx.fillStyle=p.color;ctx.fillRect(gx+1,gy+1,(gw-2)*ratio,gh-2);ctx.strokeStyle=p.color+"99";ctx.lineWidth=1;ctx.strokeRect(gx+.5,gy+.5,gw-1,gh-1);ctx.restore()});
shots.forEach(s=>{ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.age*5);ctx.beginPath();ctx.arc(0,0,s.size,0,Math.PI*2);ctx.fillStyle=s.owner===1?"#a8e7b5":"#f0afc2";ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=14;ctx.fill();ctx.restore()});
ctx.fillStyle="#91a095";ctx.font="11px sans-serif";ctx.textAlign="left";ctx.fillText("ONE HIT TO WIN",16,20);ctx.textAlign="right";ctx.fillText("NO HEAL / NO SECOND CHANCE",704,20)}
function loop(now){const dt=Math.min(.035,(now-last)/1000);last=now;if(active)update(dt,now);draw();if(active)raf=requestAnimationFrame(loop);else raf=0}
window.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","Space","Enter","ShiftLeft","ShiftRight"].includes(e.code))e.preventDefault();if(e.repeat)return;keys.add(e.key);if(e.key.toLowerCase()==="s")beginCharge(0);if(e.code==="Enter")beginCharge(1);if(e.code==="Space"&&active)special(players[0]);if((e.code==="ShiftLeft"||e.code==="ShiftRight")&&active)special(players[1])});
window.addEventListener("keyup",e=>{keys.delete(e.key);if(e.key.toLowerCase()==="s")releaseCharge(0);if(e.code==="Enter")releaseCharge(1)});
$("goSelect").onclick=beginSelect;$("backStart").onclick=()=>show("startScreen");$("confirmSelect").onclick=nextSelect;$("reselect").onclick=()=>{active=false;show("selectScreen");beginSelect()};$("restart").onclick=()=>startBattle();$("again").onclick=()=>startBattle();$("toTitle").onclick=()=>{$("resultOverlay").classList.add("hidden");active=false;show("startScreen")};
renderRoster();draw();
})();
