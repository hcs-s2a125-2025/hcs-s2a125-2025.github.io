// ============================================================================
// メインゲームループ・UI制御・バトル計算・Canvas描画
// ============================================================================

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const INSANE_EMOJI_SRC = "../../assets/emoji/emoji_u1faea.svg";
const insaneEmojiImage = new Image();
insaneEmojiImage.src = INSANE_EMOJI_SRC;

let renderScale = 1;
function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  // Cap the backing store: huge devicePixelRatio values multiply every Canvas draw cost.
  const sc = Math.max(1, Math.min(1.5, (rect.width / VIEW_WIDTH) * dpr));
  const w = Math.round(VIEW_WIDTH * sc);
  const h = Math.round(VIEW_HEIGHT * sc);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  renderScale = w / VIEW_WIDTH;
}

const battleHud = document.getElementById("battleHud");
const p1Hud = document.getElementById("p1Hud");
const p2Hud = document.getElementById("p2Hud");
const stageHud = document.getElementById("stageHud");

const stageScreen = document.getElementById("stageScreen");
const stageGrid = document.getElementById("stageGrid");
const toCharSelectBtn = document.getElementById("toCharSelectBtn");

const charScreen = document.getElementById("charScreen");
const selectedStageBanner = document.getElementById("selectedStageBanner");
const cpuModeToggle = document.getElementById("cpuModeToggle");
const cpuDifficultySelect = document.getElementById("cpuDifficulty");
const cpuP1Toggle = document.getElementById("cpuP1Toggle");
const backToStageBtn = document.getElementById("backToStageBtn");
const startBattleBtn = document.getElementById("startBattleBtn");

const p1Grid = document.getElementById("p1Grid");
const p2Grid = document.getElementById("p2Grid");
const p1GearGrid = document.getElementById("p1GearGrid");
const p2GearGrid = document.getElementById("p2GearGrid");
const p1GearInfo = document.getElementById("p1GearInfo");
const p2GearInfo = document.getElementById("p2GearInfo");
const p1Preview = document.getElementById("p1Preview");
const p2Preview = document.getElementById("p2Preview");
const p1AbilityName = document.getElementById("p1AbilityName");
const p1AbilityDesc = document.getElementById("p1AbilityDesc");
const p1SpecialDesc = document.getElementById("p1SpecialDesc");
const p2AbilityName = document.getElementById("p2AbilityName");
const p2AbilityDesc = document.getElementById("p2AbilityDesc");
const p2SpecialDesc = document.getElementById("p2SpecialDesc");

const p1Stats = document.getElementById("p1Stats");
const p2Stats = document.getElementById("p2Stats");
const p1Random = document.getElementById("p1Random");
const p2Random = document.getElementById("p2Random");
const resultSub = document.getElementById("resultSub");
const pauseOverlay = document.getElementById("pauseOverlay");
const soundBtn = document.getElementById("soundBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resumeBtn = document.getElementById("resumeBtn");
const pauseRestartBtn = document.getElementById("pauseRestartBtn");
const pauseMenuBtn = document.getElementById("pauseMenuBtn");
const resultOverlay = document.getElementById("resultOverlay");
const resultTitle = document.getElementById("resultTitle");
const rematchBtn = document.getElementById("rematchBtn");
const toCharBtn = document.getElementById("toCharBtn");
const toStageBtn = document.getElementById("toStageBtn");

// アシスト設定UI
const p1AutoFireEl = document.getElementById("p1AutoFire");
const p1AutoAimEl = document.getElementById("p1AutoAim");
const p1FullAutoEl = document.getElementById("p1FullAutoAttack");
const p2AutoFireEl = document.getElementById("p2AutoFire");
const p2AutoAimEl = document.getElementById("p2AutoAim");
const p2FullAutoEl = document.getElementById("p2FullAutoAttack");
const pauseP1AutoFireEl = document.getElementById("pauseP1AutoFire");
const pauseP1AutoAimEl = document.getElementById("pauseP1AutoAim");
const pauseP1FullAutoEl = document.getElementById("pauseP1FullAutoAttack");
const pauseP2AutoFireEl = document.getElementById("pauseP2AutoFire");
const pauseP2AutoAimEl = document.getElementById("pauseP2AutoAim");
const pauseP2FullAutoEl = document.getElementById("pauseP2FullAutoAttack");

const assistOptions = {
  p1: { autoFire: false, autoAim: false, fullAuto: false },
  p2: { autoFire: false, autoAim: false, fullAuto: false }
};

function syncAssistUI() {
  p1AutoFireEl.checked = assistOptions.p1.autoFire;
  pauseP1AutoFireEl.checked = assistOptions.p1.autoFire;
  p1AutoAimEl.checked = assistOptions.p1.autoAim;
  pauseP1AutoAimEl.checked = assistOptions.p1.autoAim;
  p1FullAutoEl.checked = assistOptions.p1.fullAuto;
  pauseP1FullAutoEl.checked = assistOptions.p1.fullAuto;

  p2AutoFireEl.checked = assistOptions.p2.autoFire;
  pauseP2AutoFireEl.checked = assistOptions.p2.autoFire;
  p2AutoAimEl.checked = assistOptions.p2.autoAim;
  pauseP2AutoAimEl.checked = assistOptions.p2.autoAim;
  p2FullAutoEl.checked = assistOptions.p2.fullAuto;
  pauseP2FullAutoEl.checked = assistOptions.p2.fullAuto;
  if (screenMode === "battle") updateHud();
}

p1AutoFireEl.addEventListener("change", (e) => { assistOptions.p1.autoFire = e.target.checked; syncAssistUI(); });
pauseP1AutoFireEl.addEventListener("change", (e) => { assistOptions.p1.autoFire = e.target.checked; syncAssistUI(); });
p1AutoAimEl.addEventListener("change", (e) => { assistOptions.p1.autoAim = e.target.checked; syncAssistUI(); });
pauseP1AutoAimEl.addEventListener("change", (e) => { assistOptions.p1.autoAim = e.target.checked; syncAssistUI(); });
p1FullAutoEl.addEventListener("change", (e) => { assistOptions.p1.fullAuto = e.target.checked; syncAssistUI(); });
pauseP1FullAutoEl.addEventListener("change", (e) => { assistOptions.p1.fullAuto = e.target.checked; syncAssistUI(); });

p2AutoFireEl.addEventListener("change", (e) => { assistOptions.p2.autoFire = e.target.checked; syncAssistUI(); });
pauseP2AutoFireEl.addEventListener("change", (e) => { assistOptions.p2.autoFire = e.target.checked; syncAssistUI(); });
p2AutoAimEl.addEventListener("change", (e) => { assistOptions.p2.autoAim = e.target.checked; syncAssistUI(); });
pauseP2AutoAimEl.addEventListener("change", (e) => { assistOptions.p2.autoAim = e.target.checked; syncAssistUI(); });
p2FullAutoEl.addEventListener("change", (e) => { assistOptions.p2.fullAuto = e.target.checked; syncAssistUI(); });
pauseP2FullAutoEl.addEventListener("change", (e) => { assistOptions.p2.fullAuto = e.target.checked; syncAssistUI(); });
let selectedStageIndex = 0;
let activeBattleStage = null;
let lastCityTimeTheme = null;
let selectedP1 = "🤯";
let selectedP2 = "💩";
let selectedGearP1 = null;
let selectedGearP2 = null;
let cpuMode = false;
let cpuP1Mode = false;
let cpuBrain = { p1: null, p2: null };
let savedP1AssistOptions = null;
let savedP2AssistOptions = null;
let screenMode = "stage"; // "stage" | "char" | "battle" | "result"

const p1Input = { left: false, right: false, jumpPressed: false, pulseHeld: false, pulseReleased: false, specialPressed: false };
const p2Input = { left: false, right: false, jumpPressed: false, pulseHeld: false, pulseReleased: false, specialPressed: false };

let fighters = [];
let pulses = [];
let shockwaves = [];
let hazardZones = [];
let slotMachines = [];
let floatingPopups = [];
let ufoDrones = [];
let fieldItems = [];
let itemSpawnTimer = 5.5;
let particles = [];
let impactFlashes = [];
let hugTugEffects = [];
let timeElapsed = 0;
let screenShakeTimer = 0;
let screenShakeMagnitude = 0;

let paused = false;
let countdownTimer = 0;
let fightBannerTimer = 0;
let hitStopTimer = 0;
let koTimer = 0;
let matchTimer = MATCH_TIME;
let suddenDeath = false;
let resultInfo = null;
let resultBannerText = "K.O.!";
const scores = { p1: 0, p2: 0 };

function refreshSoundBtn() {
  soundBtn.textContent = Sound.isMuted() ? "🔇" : "🔊";
}

const CITY_TIME_VARIANTS = [
  {
    theme: "city_day",
    label: "☀️ 昼",
    palette: {
      bgTop: "#76b8e8", bgBottom: "#d0b5a6",
      floorFill: "#202d3b", floorTop: "#405568", floorBottom: "#182532", floorAccent: "#71d4e8",
      shelfFill: "#334b5e", shelfAccent: "#9be5ec", wallFill: "#243849", wallAccent: "#9be5ec"
    }
  },
  {
    theme: "city_evening",
    label: "🌆 夕方",
    palette: {
      bgTop: "#514d83", bgBottom: "#f29b78",
      floorFill: "#30243d", floorTop: "#61404d", floorBottom: "#211a30", floorAccent: "#ffad83",
      shelfFill: "#493047", shelfAccent: "#ffc18f", wallFill: "#392841", wallAccent: "#ffad83"
    }
  },
  {
    theme: "city_sunset",
    label: "🌇 夕焼け",
    palette: {
      bgTop: "#583c76", bgBottom: "#f18b68",
      floorFill: "#39243b", floorTop: "#70404b", floorBottom: "#281b32", floorAccent: "#ff9c75",
      shelfFill: "#553344", shelfAccent: "#ffd18e", wallFill: "#43283a", wallAccent: "#ffb27c"
    }
  },
  {
    theme: "city_night",
    label: "🌃 深夜",
    palette: {
      bgTop: "#101b3d", bgBottom: "#30234e",
      floorFill: "#171c36", floorTop: "#30385b", floorBottom: "#101528", floorAccent: "#8a9cff",
      shelfFill: "#252d50", shelfAccent: "#78e1ff", wallFill: "#202744", wallAccent: "#a28cff"
    }
  }
];

function prepareBattleStage() {
  const baseStage = STAGES[selectedStageIndex];
  if (baseStage.id !== "city-arena") {
    activeBattleStage = baseStage;
    return activeBattleStage;
  }

  // Avoid repeating the same time of day in consecutive city matches.
  const choices = CITY_TIME_VARIANTS.filter((variant) => variant.theme !== lastCityTimeTheme);
  const variant = choices[Math.floor(Math.random() * choices.length)];
  lastCityTimeTheme = variant.theme;
  activeBattleStage = {
    ...baseStage,
    ...variant.palette,
    theme: variant.theme,
    timeLabel: variant.label
  };
  return activeBattleStage;
}

function getCurrentStage() {
  if ((screenMode === "battle" || screenMode === "result") && activeBattleStage) {
    return activeBattleStage;
  }
  return STAGES[selectedStageIndex];
}

function triggerScreenShake(duration, magnitude) {
  if (prefersReducedMotion) return;
  screenShakeTimer = Math.max(screenShakeTimer, duration);
  screenShakeMagnitude = Math.max(screenShakeMagnitude, magnitude);
}

function drawBackdropPolygon(targetCtx, points, fill, stroke = null, lineWidth = 1) {
  targetCtx.beginPath();
  targetCtx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) targetCtx.lineTo(points[i][0], points[i][1]);
  targetCtx.closePath();
  targetCtx.fillStyle = fill;
  targetCtx.fill();
  if (stroke) {
    targetCtx.strokeStyle = stroke;
    targetCtx.lineWidth = lineWidth;
    targetCtx.stroke();
  }
}

function drawBackdropCloud(targetCtx, x, y, scale, color) {
  targetCtx.save();
  targetCtx.fillStyle = color;
  targetCtx.beginPath();
  targetCtx.arc(x, y, 17 * scale, Math.PI, 0);
  targetCtx.arc(x + 20 * scale, y - 8 * scale, 22 * scale, Math.PI, 0);
  targetCtx.arc(x + 43 * scale, y, 15 * scale, Math.PI, 0);
  targetCtx.lineTo(x + 43 * scale, y + 8 * scale);
  targetCtx.lineTo(x, y + 8 * scale);
  targetCtx.closePath();
  targetCtx.fill();
  targetCtx.restore();
}

function drawBackdropStars(targetCtx, color = "rgba(255,255,255,0.72)") {
  const stars = [
    [54, 62, 1.8], [132, 112, 1.3], [208, 48, 1.5], [304, 94, 1.2],
    [390, 52, 1.6], [506, 92, 1.2], [606, 48, 1.7], [705, 104, 1.3],
    [812, 56, 1.8], [900, 128, 1.2], [748, 180, 1.0], [250, 170, 1.0]
  ];
  targetCtx.fillStyle = color;
  for (const [x, y, r] of stars) {
    targetCtx.beginPath();
    targetCtx.arc(x, y, r, 0, Math.PI * 2);
    targetCtx.fill();
  }
}

function drawThemedBackdrop(targetCtx, stage, elapsed = 0) {
  const theme = stage.theme || "city_night";
  const sky = targetCtx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.bgTop);
  sky.addColorStop(1, stage.bgBottom);
  targetCtx.fillStyle = sky;
  targetCtx.fillRect(0, 0, VIEW_WIDTH, GROUND_Y);

  if (theme.startsWith("city_")) {
    const night = theme === "city_night";
    const warm = theme === "city_evening" || theme === "city_sunset";
    if (theme === "city_day") {
      targetCtx.fillStyle = "rgba(255,241,190,0.88)";
      targetCtx.beginPath();
      targetCtx.arc(770, 112, 42, 0, Math.PI * 2);
      targetCtx.fill();
      drawBackdropCloud(targetCtx, 120, 125, 0.8, "rgba(255,255,255,0.42)");
      drawBackdropCloud(targetCtx, 540, 88, 0.65, "rgba(255,255,255,0.34)");
    } else if (theme === "city_evening") {
      targetCtx.fillStyle = "rgba(255,197,145,0.86)";
      targetCtx.beginPath();
      targetCtx.arc(690, 265, 62, 0, Math.PI * 2);
      targetCtx.fill();
      drawBackdropCloud(targetCtx, 170, 142, 0.7, "rgba(255,205,178,0.20)");
      drawBackdropCloud(targetCtx, 565, 170, 0.55, "rgba(255,217,187,0.18)");
    } else if (theme === "city_sunset") {
      targetCtx.fillStyle = "rgba(255,190,115,0.9)";
      targetCtx.beginPath();
      targetCtx.arc(480, 260, 82, 0, Math.PI * 2);
      targetCtx.fill();
      for (let i = 0; i < 4; i++) {
        targetCtx.fillStyle = "rgba(111,60,89,0.12)";
        targetCtx.fillRect(0, 300 + i * 27, VIEW_WIDTH, 5);
      }
    } else {
      drawBackdropStars(targetCtx, "rgba(196,219,255,0.72)");
      targetCtx.fillStyle = "rgba(222,235,255,0.88)";
      targetCtx.beginPath();
      targetCtx.arc(760, 92, 29, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.fillStyle = stage.bgTop;
      targetCtx.beginPath();
      targetCtx.arc(773, 82, 27, 0, Math.PI * 2);
      targetCtx.fill();
    }

    const skyline = [
      [-22, 92, 132], [62, 72, 208], [126, 86, 158], [204, 68, 246],
      [267, 94, 174], [354, 78, 216], [430, 106, 148], [528, 74, 225],
      [596, 90, 184], [680, 70, 252], [744, 102, 160], [840, 80, 214],
      [914, 74, 140]
    ];
    for (let layer = 0; layer < 2; layer++) {
      const offset = layer === 0 ? 0 : 34;
      const baseline = layer === 0 ? 392 : 435;
      for (let i = 0; i < skyline.length; i++) {
        const [x, w, rawH] = skyline[i];
        const h = Math.max(54, rawH * (layer === 0 ? 0.78 : 0.48));
        const bx = x + offset;
        const by = baseline - h;
        targetCtx.fillStyle = layer === 0
          ? (night ? "rgba(7,13,35,0.88)" : warm ? "rgba(43,35,59,0.78)" : "rgba(42,68,84,0.54)")
          : (night ? "rgba(16,24,52,0.92)" : warm ? "rgba(58,43,62,0.68)" : "rgba(69,100,114,0.42)");
        targetCtx.fillRect(bx, by, w, h);
        if (i % 3 === 1) {
          targetCtx.fillRect(bx + w * 0.42, by - 12, 5, 12);
          targetCtx.fillRect(bx + w * 0.42 - 4, by - 13, 13, 3);
        }
        const windowColor = night
          ? "rgba(136,205,255,0.62)"
          : warm ? "rgba(255,197,125,0.62)" : "rgba(255,246,202,0.52)";
        targetCtx.fillStyle = windowColor;
        for (let wy = by + 18; wy < baseline - 10; wy += 23) {
          for (let wx = bx + 10; wx < bx + w - 8; wx += 18) {
            if (((Math.floor(wx * 7 + wy * 3 + i * 11) % 5) + 5) % 5 < (night ? 3 : 2)) {
              targetCtx.fillRect(wx, wy, 5, 8);
            }
          }
        }
      }
    }
    if (night) {
      targetCtx.strokeStyle = "rgba(111,169,255,0.17)";
      targetCtx.lineWidth = 1;
      for (let x = 0; x < VIEW_WIDTH; x += 80) {
        targetCtx.beginPath(); targetCtx.moveTo(x, 210); targetCtx.lineTo(x, GROUND_Y); targetCtx.stroke();
      }
    }
    return;
  }

  if (theme === "factory") {
    // A steel mill, not another row of buildings: blast furnace, chimneys and pipework.
    drawBackdropPolygon(targetCtx,
      [[0,390],[95,360],[175,378],[260,345],[360,374],[470,348],[590,382],[710,350],[820,378],[960,344],[960,468],[0,468]],
      "rgba(20,31,34,0.9)");

    // Main mill hall with a saw-tooth roof profile.
    drawBackdropPolygon(targetCtx,
      [[105,438],[105,292],[190,244],[255,292],[340,235],[405,292],[485,250],[555,292],[650,250],[730,292],[815,260],[880,300],[880,455]],
      "#26383b", "#536365", 4);
    targetCtx.fillStyle = "rgba(12,22,25,0.72)";
    targetCtx.fillRect(135,320,715,130);
    targetCtx.strokeStyle = "rgba(128,151,145,0.38)";
    targetCtx.lineWidth = 5;
    for (let x=155;x<850;x+=58) {
      targetCtx.beginPath(); targetCtx.moveTo(x,310); targetCtx.lineTo(x,450); targetCtx.stroke();
    }
    targetCtx.fillStyle = "rgba(255,182,91,0.56)";
    for (let x=172;x<830;x+=82) {
      targetCtx.fillRect(x,355,34,25);
      targetCtx.fillRect(x+7,390,20,13);
    }

    // Four unmistakable industrial chimneys with collars and smoke.
    for (const [x,top,w] of [[82,170,36],[225,118,42],[742,154,40],[866,205,32]]) {
      targetCtx.fillStyle = "#536366";
      targetCtx.fillRect(x,top,w,438-top);
      targetCtx.fillStyle = "#788987";
      targetCtx.fillRect(x-5,top,w+10,12);
      targetCtx.fillStyle = "#263538";
      targetCtx.fillRect(x-8,top-8,w+16,9);
      targetCtx.fillStyle = "rgba(255,180,83,0.48)";
      targetCtx.fillRect(x+7,top+28,5,8);
      targetCtx.fillRect(x+w-12,top+52,5,8);
    }
    for (const [sx,sy,phase] of [[98,160,0],[246,108,1.4],[762,144,2.7],[882,195,4.1]]) {
      const drift=Math.sin(elapsed*0.6+phase)*13;
      targetCtx.fillStyle="rgba(211,224,218,0.14)";
      for(let k=0;k<5;k++) {
        targetCtx.beginPath();
        targetCtx.arc(sx+drift+k*9,sy-k*17,10+k*2.5,0,Math.PI*2);
        targetCtx.fill();
      }
    }

    // Molten furnace opening and its orange heat glow.
    const furnaceGlow=targetCtx.createRadialGradient(482,365,8,482,365,120);
    furnaceGlow.addColorStop(0,"rgba(255,119,45,0.52)");
    furnaceGlow.addColorStop(1,"rgba(255,119,45,0)");
    targetCtx.fillStyle=furnaceGlow;
    targetCtx.fillRect(350,245,270,220);
    targetCtx.fillStyle="#172528";
    targetCtx.fillRect(414,315,136,136);
    targetCtx.strokeStyle="#87918a";
    targetCtx.lineWidth=9;
    targetCtx.strokeRect(414,315,136,136);
    targetCtx.fillStyle="#ff9b45";
    targetCtx.fillRect(434,352,96,82);
    targetCtx.fillStyle="rgba(255,224,135,0.82)";
    targetCtx.fillRect(453,366,58,58);

    // Heavy pipes run across the mill and connect the pressure tanks.
    targetCtx.lineCap="round";
    targetCtx.strokeStyle="#9a9f91";
    targetCtx.lineWidth=13;
    targetCtx.beginPath();
    targetCtx.moveTo(0,270); targetCtx.lineTo(145,270); targetCtx.lineTo(145,225);
    targetCtx.lineTo(350,225); targetCtx.lineTo(350,285);
    targetCtx.moveTo(590,285); targetCtx.lineTo(590,215); targetCtx.lineTo(960,215);
    targetCtx.stroke();
    targetCtx.strokeStyle="rgba(24,39,41,0.95)";
    targetCtx.lineWidth=5;
    targetCtx.beginPath();
    targetCtx.moveTo(0,270); targetCtx.lineTo(145,270); targetCtx.lineTo(145,225);
    targetCtx.lineTo(350,225); targetCtx.lineTo(350,285);
    targetCtx.moveTo(590,285); targetCtx.lineTo(590,215); targetCtx.lineTo(960,215);
    targetCtx.stroke();

    // Pressure tanks, valves and a conveyor carrying dark ore.
    for (const [x,y,w,h] of [[22,340,78,104],[660,330,64,114],[890,345,58,99]]) {
      targetCtx.fillStyle="#657572";
      targetCtx.fillRect(x,y,w,h);
      targetCtx.fillStyle="#879894";
      targetCtx.fillRect(x+8,y-8,w-16,10);
      targetCtx.fillStyle="#253638";
      targetCtx.fillRect(x+10,y+20,w-20,18);
      targetCtx.strokeStyle="#263639";
      targetCtx.lineWidth=4;
      targetCtx.beginPath(); targetCtx.arc(x+w/2,y+55,13,0,Math.PI*2); targetCtx.stroke();
    }
    targetCtx.strokeStyle="#18282b";
    targetCtx.lineWidth=15;
    targetCtx.beginPath(); targetCtx.moveTo(80,432); targetCtx.lineTo(300,382); targetCtx.lineTo(385,382); targetCtx.stroke();
    targetCtx.strokeStyle="#d38a48";
    targetCtx.lineWidth=3;
    targetCtx.beginPath(); targetCtx.moveTo(80,423); targetCtx.lineTo(300,373); targetCtx.lineTo(385,373); targetCtx.stroke();
    targetCtx.fillStyle="#40484a";
    for(const [x,y,r] of [[130,406,12],[170,397,9],[220,384,13],[270,374,10]]) {
      targetCtx.beginPath(); targetCtx.arc(x,y,r,0,Math.PI*2); targetCtx.fill();
    }

    // A few sparks make the machinery feel active.
    targetCtx.fillStyle="rgba(255,205,105,0.82)";
    for(let i=0;i<9;i++) {
      const x=420+((i*47+Math.floor(elapsed*38))%150);
      const y=300+((i*29+Math.floor(elapsed*24))%126);
      targetCtx.fillRect(x,y,2,4);
    }
    return;
  }

  if (theme === "castle") {
    drawBackdropStars(targetCtx, "rgba(221,226,255,0.62)");
    targetCtx.fillStyle = "rgba(225,234,250,0.92)";
    targetCtx.beginPath(); targetCtx.arc(790,96,36,0,Math.PI*2); targetCtx.fill();
    targetCtx.fillStyle=stage.bgTop;
    targetCtx.beginPath(); targetCtx.arc(806,86,33,0,Math.PI*2); targetCtx.fill();

    // Remote mountain valley and a dark pine forest, with no city skyline.
    drawBackdropPolygon(targetCtx,
      [[0,354],[105,238],[205,350],[330,205],[465,358],[590,230],[720,350],[835,215],[960,345],[960,468],[0,468]],
      "rgba(29,43,63,0.78)");
    for(const [x,y,scale] of [[55,370,0.9],[155,385,0.7],[770,382,0.86],[890,378,1.0]]) {
      targetCtx.fillStyle="#142b2b";
      targetCtx.fillRect(x-4,y,8,70);
      for(let tier=0;tier<3;tier++) {
        const yy=y-tier*22;
        drawBackdropPolygon(targetCtx,[[x,yy-38*scale],[x-22*scale,yy+5],[x+22*scale,yy+5]],"#183a34");
      }
    }

    // Stone base and white-plastered Japanese keep.
    drawBackdropPolygon(targetCtx,[[260,455],[300,390],[660,390],[700,455]],"#454b5a","#8d8d91",3);
    targetCtx.fillStyle="#d7d9d8";
    targetCtx.fillRect(318,320,324,125);
    targetCtx.fillRect(356,267,248,125);
    targetCtx.fillRect(402,214,156,105);
    targetCtx.fillRect(438,170,84,62);
    targetCtx.fillStyle="#566071";
    targetCtx.fillRect(332,337,296,108);
    targetCtx.fillStyle="#e0e3e2";
    targetCtx.fillRect(342,326,276,112);
    targetCtx.fillRect(373,273,214,112);
    targetCtx.fillRect(416,220,128,94);
    targetCtx.fillRect(448,176,64,56);

    // Layered curved tile roofs and upward tips identify the Japanese castle silhouette.
    const roofs=[[285,315,390],[335,263,290],[383,211,194],[424,166,112]];
    for(const [x,y,w] of roofs) {
      drawBackdropPolygon(targetCtx,
        [[x,y+20],[x+28,y+4],[x+w*0.18,y-7],[x+w*0.82,y-7],[x+w-28,y+4],[x+w,y+20],
         [x+w-18,y+16],[x+w*0.72,y+29],[x+w*0.5,y+34],[x+w*0.28,y+29],[x+18,y+16]],
        "#313b50","#9ca4af",2);
      targetCtx.strokeStyle="rgba(230,233,236,0.55)";
      targetCtx.lineWidth=2;
      targetCtx.beginPath(); targetCtx.moveTo(x+30,y+5); targetCtx.lineTo(x+w-30,y+5); targetCtx.stroke();
    }
    // Windows, white gables and a red entry gate.
    targetCtx.fillStyle="#24334a";
    for(const [x,y,w] of [[355,350,22],[583,350,22],[391,292,20],[549,292,20],[446,236,17],[497,236,17],[466,188,10]]) {
      targetCtx.fillRect(x,y,w,20);
    }
    targetCtx.fillStyle="#a84e4d";
    targetCtx.fillRect(454,382,52,63);
    targetCtx.fillStyle="#d8a56b";
    targetCtx.fillRect(466,382,5,63);
    targetCtx.fillRect(490,382,5,63);
    targetCtx.strokeStyle="#d9c29a";
    targetCtx.lineWidth=3;
    targetCtx.beginPath(); targetCtx.moveTo(480,169); targetCtx.lineTo(480,126); targetCtx.stroke();
    drawBackdropPolygon(targetCtx,[[480,128],[522,143],[480,158]],"#c65f58");

    // Stone ramparts and a quiet moat at the bottom of the valley.
    targetCtx.fillStyle="rgba(114,147,165,0.28)";
    targetCtx.fillRect(0,438,VIEW_WIDTH,30);
    targetCtx.strokeStyle="rgba(190,208,214,0.28)";
    targetCtx.lineWidth=2;
    for(let x=0;x<VIEW_WIDTH;x+=44) {
      targetCtx.beginPath(); targetCtx.moveTo(x,447); targetCtx.lineTo(x+22,447); targetCtx.stroke();
    }
    return;
  }

  if (theme === "construction") {
    // Open construction site: exposed steel frame, scaffolding and a working tower crane.
    drawBackdropPolygon(targetCtx,
      [[0,420],[90,382],[190,406],[285,365],[390,410],[520,370],[635,405],[770,360],[875,398],[960,370],[960,468],[0,468]],
      "rgba(93,89,72,0.42)");

    // Two unfinished structures made from visible beams instead of solid city blocks.
    targetCtx.strokeStyle="#38494d";
    targetCtx.lineWidth=11;
    for(const [left,right,top,bottom] of [[78,330,242,440],[365,575,302,440]]) {
      for(let x=left;x<=right;x+=52) {
        targetCtx.beginPath(); targetCtx.moveTo(x,top); targetCtx.lineTo(x,bottom); targetCtx.stroke();
      }
      for(let y=top+12;y<bottom;y+=54) {
        targetCtx.beginPath(); targetCtx.moveTo(left,y); targetCtx.lineTo(right,y); targetCtx.stroke();
      }
      targetCtx.lineWidth=5;
      for(let x=left;x<right-52;x+=104) {
        for(let y=top+12;y<bottom-30;y+=54) {
          targetCtx.beginPath(); targetCtx.moveTo(x,y); targetCtx.lineTo(x+52,y+54); targetCtx.stroke();
          targetCtx.beginPath(); targetCtx.moveTo(x+52,y); targetCtx.lineTo(x,y+54); targetCtx.stroke();
        }
      }
      targetCtx.lineWidth=11;
    }

    // Plank scaffolding and temporary guard rails.
    targetCtx.strokeStyle="rgba(196,157,99,0.9)";
    targetCtx.lineWidth=4;
    for(let y=280;y<425;y+=46) {
      targetCtx.beginPath(); targetCtx.moveTo(60,y); targetCtx.lineTo(348,y); targetCtx.stroke();
    }
    for(let x=62;x<350;x+=48) {
      targetCtx.beginPath(); targetCtx.moveTo(x,265); targetCtx.lineTo(x,445); targetCtx.stroke();
    }

    // Tower crane mast, jib, counter-jib and hanging hook.
    targetCtx.strokeStyle="#dcae48";
    targetCtx.lineWidth=12;
    targetCtx.beginPath(); targetCtx.moveTo(765,115); targetCtx.lineTo(765,444); targetCtx.stroke();
    targetCtx.lineWidth=8;
    targetCtx.beginPath(); targetCtx.moveTo(330,132); targetCtx.lineTo(920,132); targetCtx.stroke();
    targetCtx.lineWidth=5;
    targetCtx.beginPath();
    targetCtx.moveTo(765,115); targetCtx.lineTo(690,132);
    targetCtx.moveTo(765,115); targetCtx.lineTo(845,132);
    targetCtx.moveTo(690,132); targetCtx.lineTo(765,185);
    targetCtx.moveTo(845,132); targetCtx.lineTo(765,185);
    targetCtx.moveTo(330,132); targetCtx.lineTo(370,180);
    targetCtx.moveTo(920,132); targetCtx.lineTo(880,180);
    targetCtx.stroke();
    targetCtx.strokeStyle="rgba(42,53,53,0.85)";
    targetCtx.lineWidth=2;
    for(let x=350;x<920;x+=34) {
      targetCtx.beginPath(); targetCtx.moveTo(x,132); targetCtx.lineTo(x+28,176); targetCtx.stroke();
    }
    targetCtx.strokeStyle="#333f42";
    targetCtx.lineWidth=3;
    targetCtx.beginPath(); targetCtx.moveTo(540,132); targetCtx.lineTo(540,250); targetCtx.stroke();
    targetCtx.fillStyle="#e0b34b";
    targetCtx.fillRect(528,246,24,15);
    targetCtx.strokeStyle="#333f42";
    targetCtx.lineWidth=5;
    targetCtx.beginPath(); targetCtx.moveTo(540,261); targetCtx.lineTo(540,278); targetCtx.lineTo(552,286); targetCtx.stroke();

    // Concrete stacks, rebar and a striped site barricade.
    targetCtx.fillStyle="#737b79";
    targetCtx.fillRect(610,392,95,48);
    targetCtx.fillRect(720,410,72,30);
    targetCtx.strokeStyle="#2e3d40";
    targetCtx.lineWidth=3;
    for(let x=620;x<700;x+=16) {
      targetCtx.beginPath(); targetCtx.moveTo(x,382); targetCtx.lineTo(x,410); targetCtx.stroke();
    }
    targetCtx.fillStyle="#3e4947";
    targetCtx.fillRect(34,438,892,10);
    for(let x=42;x<920;x+=44) {
      targetCtx.fillStyle="#efbd4d";
      targetCtx.beginPath();
      targetCtx.moveTo(x,438); targetCtx.lineTo(x+18,438); targetCtx.lineTo(x+32,448); targetCtx.lineTo(x+14,448);
      targetCtx.closePath(); targetCtx.fill();
    }
    return;
  }

  if (theme === "campsite") {
    drawBackdropStars(targetCtx, "rgba(224,245,220,0.82)");
    targetCtx.fillStyle = "rgba(236,241,204,0.88)";
    targetCtx.beginPath(); targetCtx.arc(790,85,24,0,Math.PI*2); targetCtx.fill();
    drawBackdropPolygon(targetCtx, [[0,360],[115,215],[230,355],[360,185],[515,360],[675,220],[820,350],[930,205],[960,250],[960,468],[0,468]], "rgba(34,64,64,0.8)");
    drawBackdropPolygon(targetCtx, [[0,405],[140,300],[270,410],[420,280],[560,408],[725,302],[870,410],[960,340],[960,468],[0,468]], "rgba(22,51,48,0.9)");
    // Pine tree silhouettes.
    for (const [x,y,size] of [[65,350,1.0],[145,365,0.72],[255,365,0.82],[700,362,0.9],[855,360,1.0],[925,372,0.68]]) {
      targetCtx.fillStyle = "#142f2d";
      targetCtx.fillRect(x-4,y,8,65);
      for(let k=0;k<3;k++) {
        const yy=y-k*24;
        drawBackdropPolygon(targetCtx, [[x,yy-size*42],[x-size*23*(1-k*0.16),yy+5],[x+size*23*(1-k*0.16),yy+5]], k===1 ? "#1b4238" : "#17382f");
      }
    }
    // Tent and campfire.
    drawBackdropPolygon(targetCtx, [[275,420],[330,334],[390,420]], "#bd7456", "#edc18d", 3);
    drawBackdropPolygon(targetCtx, [[330,420],[330,360],[390,420]], "#714c46");
    targetCtx.fillStyle = "#f7b85e";
    targetCtx.beginPath(); targetCtx.arc(690,418,9+Math.sin(elapsed*8)*2,0,Math.PI*2); targetCtx.fill();
    drawBackdropPolygon(targetCtx, [[680,430],[690,398],[700,430]], "#ffcf71");
    targetCtx.strokeStyle = "rgba(255,190,108,0.55)";
    targetCtx.lineWidth = 2;
    targetCtx.beginPath(); targetCtx.moveTo(674,430); targetCtx.lineTo(705,430); targetCtx.stroke();
  }
}


/**
 * 奥行き演出: 背景の空気遠近・動く雲/霧・テーマ別の手前シルエット。
 * キャラクターや当たり判定には触れず、Canvasだけで軽量に描画する。
 */
function drawParallaxDepth(targetCtx, stage, elapsed = 0) {
  const theme = stage.theme || "city_night";
  const night = theme.includes("night") || theme === "castle" || theme === "campsite";
  const warm = theme.includes("evening") || theme.includes("sunset");
  const atmosphere = targetCtx.createLinearGradient(0, 260, 0, GROUND_Y);
  atmosphere.addColorStop(0, "rgba(190,210,220,0)");
  atmosphere.addColorStop(0.62, night ? "rgba(105,137,165,0.07)" : "rgba(244,225,194,0.11)");
  atmosphere.addColorStop(1, night ? "rgba(20,32,48,0.22)" : "rgba(74,71,66,0.13)");
  targetCtx.fillStyle = atmosphere;
  targetCtx.fillRect(0, 250, VIEW_WIDTH, GROUND_Y - 250);

  // 2つの低速レイヤー。画面端で折り返すため、背景が止まった板に見えにくい。
  const driftFar = (elapsed * 3.2) % 220;
  const driftNear = (elapsed * 8.5) % 300;
  targetCtx.save();
  targetCtx.globalAlpha = night ? 0.14 : 0.19;
  targetCtx.fillStyle = warm ? "#f2c6a3" : night ? "#b5c8df" : "#ffffff";
  for (let i = -1; i < 6; i++) {
    const x = i * 220 - driftFar;
    targetCtx.beginPath();
    targetCtx.ellipse(x + 62, 286 + Math.sin(elapsed * 0.24 + i) * 5, 92, 13, 0, 0, Math.PI * 2);
    targetCtx.ellipse(x + 128, 292 + Math.sin(elapsed * 0.2 + i * 1.7) * 4, 74, 10, 0, 0, Math.PI * 2);
    targetCtx.fill();
  }
  targetCtx.restore();

  // 近景の地形/構造物を画面の両端に寄せ、戦闘スペースの視認性を確保する。
  targetCtx.save();
  targetCtx.globalAlpha = 0.38;
  if (theme.startsWith("city_")) {
    const color = night ? "#101b31" : warm ? "#4a3948" : "#314b59";
    for (let side = 0; side < 2; side++) {
      const x = side === 0 ? 0 : VIEW_WIDTH;
      const sign = side === 0 ? 1 : -1;
      targetCtx.fillStyle = color;
      targetCtx.beginPath();
      targetCtx.moveTo(x, 390);
      targetCtx.lineTo(x + sign * 68, 360);
      targetCtx.lineTo(x + sign * 68, 315);
      targetCtx.lineTo(x + sign * 96, 315);
      targetCtx.lineTo(x + sign * 96, 350);
      targetCtx.lineTo(x + sign * 132, 350);
      targetCtx.lineTo(x + sign * 132, 405);
      targetCtx.lineTo(x + sign * 174, 405);
      targetCtx.lineTo(x + sign * 174, 438);
      targetCtx.lineTo(x, 438);
      targetCtx.closePath();
      targetCtx.fill();
      targetCtx.fillStyle = warm ? "rgba(255,190,120,0.38)" : "rgba(151,199,255,0.3)";
      for (let row = 0; row < 3; row++) {
        targetCtx.fillRect(x + sign * (side === 0 ? 28 : 28), 374 + row * 17, 4, 7);
        targetCtx.fillRect(x + sign * (side === 0 ? 76 : 76), 366 + row * 17, 4, 7);
      }
    }
  } else if (theme === "factory" || theme === "construction") {
    targetCtx.strokeStyle = theme === "factory" ? "#657775" : "#c2a05e";
    targetCtx.lineWidth = 9;
    for (const x of [18, 940]) {
      targetCtx.beginPath();
      targetCtx.moveTo(x, 292); targetCtx.lineTo(x, 438);
      targetCtx.moveTo(x, 328); targetCtx.lineTo(x + (x < 100 ? 46 : -46), 328);
      targetCtx.moveTo(x, 382); targetCtx.lineTo(x + (x < 100 ? 46 : -46), 382);
      targetCtx.stroke();
    }
  } else {
    const forest = theme === "campsite" ? "#102d29" : "#253346";
    for (const side of [0, 1]) {
      const x = side === 0 ? 0 : VIEW_WIDTH;
      const sign = side === 0 ? 1 : -1;
      for (let k = 0; k < 3; k++) {
        const tx = x + sign * (24 + k * 42);
        const base = 438 - (k % 2) * 12;
        targetCtx.fillStyle = forest;
        targetCtx.fillRect(tx - 4, base - 44, 8, 48);
        drawBackdropPolygon(targetCtx, [[tx,base-104],[tx-sign*25,base-48],[tx+sign*25,base-48]], forest);
        drawBackdropPolygon(targetCtx, [[tx,base-78],[tx-sign*31,base-26],[tx+sign*31,base-26]], forest);
      }
    }
  }
  targetCtx.restore();

  // 風に流れる小さな粒子。固定数で描画コストを一定に保つ。
  targetCtx.save();
  targetCtx.globalAlpha = night ? 0.34 : 0.22;
  targetCtx.fillStyle = theme === "factory" ? "#ffc477" : theme === "campsite" ? "#d7edb2" : "#d8e8f5";
  for (let i = 0; i < 14; i++) {
    const x = (i * 83 + elapsed * (10 + (i % 3) * 4)) % VIEW_WIDTH;
    const y = 230 + ((i * 47 + Math.sin(elapsed * 0.5 + i) * 15) % 210);
    const r = i % 4 === 0 ? 2 : 1;
    targetCtx.beginPath(); targetCtx.arc(x, y, r, 0, Math.PI * 2); targetCtx.fill();
  }
  targetCtx.restore();
}

function drawArenaForeground(targetCtx, stage, elapsed = 0) {
  // 床の厚みと消失点を見せる。足元の当たり判定や床の座標は変更しない。
  const floorTop = stage.platforms.find((p) => p.type === "floor");
  if (!floorTop) return;
  const y = floorTop.y;
  const face = targetCtx.createLinearGradient(0, y, 0, VIEW_HEIGHT);
  face.addColorStop(0, "rgba(7,11,17,0.12)");
  face.addColorStop(1, "rgba(3,6,10,0.78)");
  targetCtx.fillStyle = face;
  targetCtx.fillRect(0, y, VIEW_WIDTH, VIEW_HEIGHT - y);

  targetCtx.save();
  targetCtx.beginPath();
  targetCtx.rect(0, y, VIEW_WIDTH, VIEW_HEIGHT - y);
  targetCtx.clip();
  targetCtx.strokeStyle = "rgba(190,205,220,0.11)";
  targetCtx.lineWidth = 1;
  for (let i = -6; i <= 6; i++) {
    targetCtx.beginPath();
    targetCtx.moveTo(VIEW_WIDTH / 2 + i * 18, y);
    targetCtx.lineTo(VIEW_WIDTH / 2 + i * 76, VIEW_HEIGHT);
    targetCtx.stroke();
  }
  const offset = (elapsed * 18) % 26;
  for (let yy = y + 8 + offset; yy < VIEW_HEIGHT; yy += 26) {
    targetCtx.globalAlpha = 0.12 + (yy - y) / Math.max(1, VIEW_HEIGHT - y) * 0.12;
    targetCtx.beginPath(); targetCtx.moveTo(0, yy); targetCtx.lineTo(VIEW_WIDTH, yy); targetCtx.stroke();
  }
  targetCtx.globalAlpha = 1;
  targetCtx.restore();

  // ステージの縁にだけフレームを置き、プレイ領域を塞がない。
  targetCtx.fillStyle = "rgba(8,12,18,0.58)";
  targetCtx.fillRect(0, VIEW_HEIGHT - 10, VIEW_WIDTH, 10);
  targetCtx.fillStyle = stage.floorAccent || "#8aa0b4";
  targetCtx.globalAlpha = 0.38;
  targetCtx.fillRect(0, VIEW_HEIGHT - 10, VIEW_WIDTH, 2);
  targetCtx.globalAlpha = 1;
  for (let x = 18; x < VIEW_WIDTH; x += 48) {
    targetCtx.fillStyle = "rgba(220,230,240,0.24)";
    targetCtx.beginPath(); targetCtx.arc(x, VIEW_HEIGHT - 5, 1.4, 0, Math.PI * 2); targetCtx.fill();
  }
}

function drawStagePreview(miniCanvas, stage) {
  const mctx = miniCanvas.getContext("2d");
  const sx = miniCanvas.width / VIEW_WIDTH;
  const sy = miniCanvas.height / VIEW_HEIGHT;
  mctx.save();
  mctx.scale(sx, sy);
  drawThemedBackdrop(mctx, stage, 0);
  drawParallaxDepth(mctx, stage, 0);
  for (const p of stage.platforms) {
    if (p.type === "floor") {
      mctx.fillStyle = stage.floorFill || "#202532";
      mctx.fillRect(p.x, p.y, p.w, p.h);
      mctx.fillStyle = stage.floorAccent;
      mctx.fillRect(p.x, p.y, p.w, 5);
    } else if (p.type === "wall") {
      mctx.fillStyle = stage.wallFill || "#263044";
      mctx.fillRect(p.x, p.y, p.w, p.h);
      mctx.fillStyle = stage.wallAccent || stage.floorAccent;
      mctx.fillRect(p.x, p.y, p.w, 3);
    } else {
      mctx.fillStyle = stage.shelfFill;
      mctx.fillRect(p.x, p.y, p.w, p.h);
      mctx.fillStyle = stage.shelfAccent;
      mctx.fillRect(p.x + 3, p.y + 2, Math.max(0,p.w - 6), 3);
    }
  }
  drawArenaForeground(mctx, stage, 0);
  mctx.restore();
}


function buildStageSelectUI() {
  stageGrid.innerHTML = "";
  STAGES.forEach((stage, idx) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "stage-card" + (idx === selectedStageIndex ? " active" : "");

    const mini = document.createElement("canvas");
    mini.width = 200;
    mini.height = 112;
    mini.className = "stage-mini-canvas";
    drawStagePreview(mini, stage);

    const nameEl = document.createElement("div");
    nameEl.className = "stage-card-name";
    nameEl.textContent = stage.name;

    const descEl = document.createElement("div");
    descEl.className = "stage-card-desc";
    descEl.textContent = stage.desc;

    card.appendChild(mini);
    card.appendChild(nameEl);
    card.appendChild(descEl);

    card.addEventListener("click", () => { selectStage(idx); animateUiPop(card); });

    stageGrid.appendChild(card);
  });
}

function selectStage(idx) {
  selectedStageIndex = (idx + STAGES.length) % STAGES.length;
  Array.from(stageGrid.children).forEach((el, i) => {
    el.classList.toggle("active", i === selectedStageIndex);
  });
  animateUiPop(stageGrid.children[selectedStageIndex]);
}

function clamp01(v) { return Math.max(0.06, Math.min(1, v)); }

function renderStats(el, def) {
  const items = [
    ["移動", clamp01((def.moveSpeed - 235) / 115)],
    ["跳躍", clamp01(((-def.jumpVel - def.doubleJumpVel) - 1150) / 260)],
    ["射程", clamp01((def.pulseSpeed * def.maxPulseRangeLife) / 520)],
    ["連射", clamp01((1 / def.pulseCooldown - 1.2) / 2.8)],
    ["耐久", clamp01((1 / def.knockbackScale - 0.85) / 0.75)]
  ];
  el.innerHTML = items
    .map(([label, v]) => `<div class="stat-item">${label}<div class="stat-track"><div class="stat-fill" style="width:${Math.round(v * 100)}%"></div></div></div>`)
    .join("");
}

function randomCharacter() {
  return SELECTABLE_CHARACTERS[Math.floor(Math.random() * SELECTABLE_CHARACTERS.length)];
}

function updateGearInfoUI() {
  const update = (grid, info, selected, selectedCharacter) => {
    Array.from(grid.children).forEach((btn) => btn.classList.toggle("active", btn.dataset.gear === (selected || "none")));
    const gear = selected ? EQUIPMENT_DEFS[selected] : null;
    const jumpGearBlocked = !!(gear && gear.jumpBonus && CHARACTER_DEFS[selectedCharacter]?.noAirJump);
    info.textContent = gear
      ? `${gear.emoji} ${gear.name}：${gear.desc}${jumpGearBlocked ? '（🤕のパッシブにより空中ジャンプ効果は無効）' : ''}`
      : "装備なし：キャラクター本来の性能で戦う";
  };
  update(p1GearGrid, p1GearInfo, selectedGearP1, selectedP1);
  update(p2GearGrid, p2GearInfo, selectedGearP2, selectedP2);
}

function buildGearSelectUI() {
  const build = (grid, player) => {
    grid.innerHTML = "";
    EQUIPMENT_CHOICES.forEach((gearEmoji) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gear-btn";
      btn.dataset.gear = gearEmoji || "none";
      btn.textContent = gearEmoji || "なし";
      btn.title = gearEmoji ? `${EQUIPMENT_DEFS[gearEmoji].name}：${EQUIPMENT_DEFS[gearEmoji].desc}` : "装備なし";
      btn.addEventListener("click", () => {
        if (player === "p1") selectedGearP1 = gearEmoji;
        else selectedGearP2 = gearEmoji;
        animateUiPop(btn);
        updateGearInfoUI();
      });
      grid.appendChild(btn);
    });
  };
  build(p1GearGrid, "p1");
  build(p2GearGrid, "p2");
  updateGearInfoUI();
}

function updateAbilityInfoUI() {
  const def1 = CHARACTER_DEFS[selectedP1];
  const def2 = CHARACTER_DEFS[selectedP2];

  if (selectedP1 === "🫪") {
    p1Preview.innerHTML = '<img src="' + INSANE_EMOJI_SRC + '" alt="🫪">';
  } else {
    p1Preview.textContent = def1.selectLabel || def1.emoji;
  }
  p1AbilityName.textContent = def1.abilityName;
  p1AbilityDesc.textContent = def1.abilityDesc;
  p1SpecialDesc.textContent = `${def1.specialName}: ${def1.specialDesc}`;

  if (selectedP2 === "🫪") {
    p2Preview.innerHTML = '<img src="' + INSANE_EMOJI_SRC + '" alt="🫪">';
  } else {
    p2Preview.textContent = def2.selectLabel || def2.emoji;
  }
  p2AbilityName.textContent = def2.abilityName;
  p2AbilityDesc.textContent = def2.abilityDesc;
  p2SpecialDesc.textContent = `${def2.specialName}: ${def2.specialDesc}`;
  renderStats(p1Stats, def1);
  renderStats(p2Stats, def2);
  animateCharacterPreview(p1Preview);
  animateCharacterPreview(p2Preview);
  updateGearInfoUI();
}

function buildCharacterSelectUI() {
  p1Grid.innerHTML = "";
  p2Grid.innerHTML = "";

  SELECTABLE_CHARACTERS.forEach((emoji) => {
    const btn1 = document.createElement("button");
    btn1.type = "button";
    btn1.dataset.emoji = emoji;
    btn1.className = "emoji-btn" + (emoji === selectedP1 ? " active" : "");
    if (emoji === "🫪") {
      const icon = document.createElement("img");
      icon.src = INSANE_EMOJI_SRC;
      icon.alt = "🫪";
      btn1.appendChild(icon);
    } else {
      btn1.textContent = emoji;
    }
    btn1.addEventListener("click", () => {
      selectedP1 = emoji;
      animateUiPop(btn1);
      refreshActiveButtons();
      updateAbilityInfoUI();
    });
    p1Grid.appendChild(btn1);

    const btn2 = document.createElement("button");
    btn2.type = "button";
    btn2.dataset.emoji = emoji;
    btn2.className = "emoji-btn" + (emoji === selectedP2 ? " active" : "");
    if (emoji === "🫪") {
      const icon = document.createElement("img");
      icon.src = INSANE_EMOJI_SRC;
      icon.alt = "🫪";
      btn2.appendChild(icon);
    } else {
      btn2.textContent = emoji;
    }
    btn2.addEventListener("click", () => {
      selectedP2 = emoji;
      animateUiPop(btn2);
      refreshActiveButtons();
      updateAbilityInfoUI();
    });
    p2Grid.appendChild(btn2);
  });

  updateAbilityInfoUI();
  buildGearSelectUI();
}

function refreshActiveButtons() {
  Array.from(p1Grid.children).forEach((el) => {
    el.classList.toggle("active", el.dataset.emoji === selectedP1);
  });
  Array.from(p2Grid.children).forEach((el) => {
    el.classList.toggle("active", el.dataset.emoji === selectedP2);
  });
}

function clearInputs() {
  p1Input.left = false;
  p1Input.right = false;
  p1Input.jumpPressed = false;
  p1Input.pulseHeld = false;
  p1Input.pulseReleased = false;
  p1Input.specialPressed = false;

  p2Input.left = false;
  p2Input.right = false;
  p2Input.jumpPressed = false;
  p2Input.pulseHeld = false;
  p2Input.pulseReleased = false;
  p2Input.specialPressed = false;
}

const reducedMotionMedia = window.matchMedia?.("(prefers-reduced-motion: reduce)");
let prefersReducedMotion = reducedMotionMedia?.matches ?? false;
reducedMotionMedia?.addEventListener?.("change", (event) => {
  prefersReducedMotion = event.matches;
  if (prefersReducedMotion) {
    particles.length = 0;
    screenShakeTimer = 0;
    screenShakeMagnitude = 0;
  }
});

function animatePanelIn(panel) {
  if (!panel || !window.gsap || prefersReducedMotion) return;
  const title = panel.querySelector(".screen-title");
  const cards = panel.querySelectorAll(".stage-card, .player-panel, .action-row > button");
  gsap.killTweensOf([panel, title, ...cards].filter(Boolean));
  gsap.fromTo(panel, { opacity: 0 }, { opacity: 1, duration: 0.24, ease: "power1.out", overwrite: true });
  if (title) {
    gsap.fromTo(title, { y: -18, opacity: 0, scale: 0.96 }, {
      y: 0, opacity: 1, scale: 1, duration: 0.46, ease: "back.out(1.55)", overwrite: true
    });
  }
  if (cards.length) {
    gsap.fromTo(cards, { y: 18, opacity: 0, scale: 0.985 }, {
      y: 0, opacity: 1, scale: 1, duration: 0.38, stagger: 0.045,
      ease: "power2.out", overwrite: true, delay: 0.06
    });
  }
}

function animateUiPop(element) {
  if (!element || !window.gsap || prefersReducedMotion) return;
  gsap.fromTo(element, { scale: 0.88 }, {
    scale: 1, duration: 0.26, ease: "back.out(2.1)", overwrite: true,
    transformOrigin: "50% 50%"
  });
}

function animateCharacterPreview(element) {
  if (!element || !window.gsap || prefersReducedMotion) return;
  gsap.fromTo(element, { scale: 0.68, rotation: -9, opacity: 0.55 }, {
    scale: 1, rotation: 0, opacity: 1, duration: 0.34,
    ease: "back.out(2)", overwrite: true
  });
}

function celebrateVictory() {
  if (prefersReducedMotion || typeof window.confetti !== "function") return;
  const colors = ["#72efdd", "#ff70a6", "#ffd166", "#c77dff", "#ffffff"];
  window.confetti({
    particleCount: 70, spread: 78, startVelocity: 48, ticks: 190,
    gravity: 0.9, scalar: 1.05, origin: { x: 0.12, y: 0.62 },
    colors, disableForReducedMotion: true
  });
  window.confetti({
    particleCount: 70, angle: 120, spread: 78, startVelocity: 48,
    ticks: 190, gravity: 0.9, scalar: 1.05, origin: { x: 0.88, y: 0.62 },
    colors, disableForReducedMotion: true
  });
}

function openStageScreen() {
  clearInputs();
  setPaused(false);
  Sound.setBgm("menu");
  screenMode = "stage";
  battleHud.classList.add("hidden");
  charScreen.classList.add("hidden");
  resultOverlay.classList.add("hidden");
  stageScreen.classList.remove("hidden");
  animatePanelIn(stageScreen);
}

function openCharScreen() {
  clearInputs();
  setPaused(false);
  Sound.setBgm("menu");
  screenMode = "char";
  battleHud.classList.add("hidden");
  stageScreen.classList.add("hidden");
  resultOverlay.classList.add("hidden");
  selectedStageBanner.textContent = `選択ステージ: ${getCurrentStage().name}`;
  charScreen.classList.remove("hidden");
  animatePanelIn(charScreen);
}

function getJumpCapacity(def, gear) {
  // 空中ジャンプ不可のパッシブは、ジャンプ装備より常に優先する
  return def.noAirJump ? 1 : (def.jumpCapacity || MAX_JUMPS) + (gear.jumpBonus || 0);
}

function createFighter(id, label, emoji, gearEmoji, x, facing, accentColor) {
  const def = CHARACTER_DEFS[emoji];
  const gear = gearEmoji ? EQUIPMENT_DEFS[gearEmoji] : {};
  return {
    id,
    label,
    emoji,
    gearEmoji,
    gear,
    def,
    accentColor,
    x,
    y: GROUND_Y - PLAYER_H,
    w: PLAYER_W,
    h: PLAYER_H,
    vx: 0,
    vy: 0,
    maxHp: MAX_HP + (def.maxHpBonus || 0) + (gear.maxHpBonus || 0),
    hp: MAX_HP + (def.maxHpBonus || 0) + (gear.maxHpBonus || 0),
    facing,
    onGround: true,
    jumpsLeft: getJumpCapacity(def, gear),
    invincibleTimer: 0,
    starTimer: 0,
    orbitTimer: 0,
    orbitHitCooldown: 0,
    pulseTimer: 0,
    pulseCooldown: 0,
    pulseChargeTime: 0,
    isChargingPulse: false,
    specialCooldown: 0,
    pendingSpecialCooldown: 0,
    dashStrikeTimer: 0,
    dashStrikeHitIds: new Set(),
    rollAttackTimer: 0,
    rollAttackDirection: 1,
    rollAttackHitIds: new Set(),
    rollAngle: 0,
    meteorSlamActive: false,
    meteorSlamTimer: 0,
    mindChargeTimer: 0,
    mindChargeMax: 0.45,
    barrierTimer: 0,
    stealthTimer: 0,
    chillTimer: 0,
    slowTimer: 0,
    mindControlTimer: 0,
    bandageChangeTimer: 0,
    bandageChangesUsed: 0,
    attackLockTimer: 0,
    swordAttackTimer: 0,
    swordAttackAge: 0,
    swordAttackFacing: 1,
    swordAttackHitIds: new Set(),
    counterTimer: 0,
    counterFlashTimer: 0,
    teddyGuardTimer: 0,
    warpBeacon: null,
    atlasPin: null,
    webAnchor: null,
    webSwingTimer: 0,
    webSwingTarget: null,
    squashX: 1,
    squashY: 1,
    animTime: 0,
    koAngle: 0
  };
}

function startBattle() {
  prepareBattleStage();
  clearInputs();
  pulses = [];
  shockwaves = [];
  hazardZones = [];
  slotMachines = [];
  floatingPopups = [];
  ufoDrones = [];
  fieldItems = [];
  itemSpawnTimer = 5.5;
  particles = [];
  impactFlashes = [];
  screenShakeTimer = 0;
  screenShakeMagnitude = 0;
  const cpuLevel = Number(cpuDifficultySelect.value) || 3;
  cpuBrain = {
    p1: cpuP1Mode ? createCpuBrain(cpuLevel) : null,
    p2: cpuMode ? createCpuBrain(cpuLevel) : null
  };
  fighters = [
    createFighter("p1", cpuP1Mode ? `CPU Lv.${cpuLevel}` : "1P", selectedP1, selectedGearP1, 110, 1, "#72efdd"),
    createFighter("p2", cpuMode ? `CPU Lv.${cpuLevel}` : "2P", selectedP2, selectedGearP2, VIEW_WIDTH - 110 - PLAYER_W, -1, "#ff70a6")
  ];
  screenMode = "battle";
  paused = false;
  pauseOverlay.classList.add("hidden");
  countdownTimer = 3;
  fightBannerTimer = 0;
  hitStopTimer = 0;
  koTimer = 0;
  matchTimer = MATCH_TIME;
  suddenDeath = false;
  resultInfo = null;
  Sound.unlock();
  Sound.setBgm("battle");
  Sound.sfx("count");
  stageScreen.classList.add("hidden");
  charScreen.classList.add("hidden");
  resultOverlay.classList.add("hidden");
  battleHud.classList.remove("hidden");
  const currentStage = getCurrentStage();
  stageHud.textContent = `🏟️ ${currentStage.name}${currentStage.timeLabel ? ` ${currentStage.timeLabel}` : ""}`;
  updateHud();
}


function startNewSeries() {
  scores.p1 = 0;
  scores.p2 = 0;
  startBattle();
}

function setPaused(v) {
  if (screenMode !== "battle") v = false;
  paused = v;
  pauseOverlay.classList.toggle("hidden", !v);
  if (v) clearInputs();
}

function finishMatch(winner, reason) {
  // A match can only finish once. Ignore secondary hits in the same frame.
  if (screenMode !== "battle") return;
  screenMode = "result";
  koTimer = reason === "time" ? 0.7 : 1.15;
  resultBannerText = reason === "time" ? "TIME UP!" : "K.O.!";
  resultInfo = { winner, reason };
  if (winner) scores[winner.id] += 1;
  pulses = [];
  shockwaves = [];
  hazardZones = [];
  slotMachines = [];
  ufoDrones = [];
  fieldItems = [];
  for (const f of fighters) {
    f.invincibleTimer = 0;
    f.starTimer = 0;
    f.orbitTimer = 0;
    f.stealthTimer = 0;
    f.barrierTimer = 0;
    f.bandageChangeTimer = 0;
    f.mindChargeTimer = 0;
    f.mindControlTimer = 0;
    f.dashStrikeTimer = 0;
    f.meteorSlamActive = false;
    f.isChargingPulse = false;
    f.pulseChargeTime = 0;
    f.warpBeacon = null;
    f.atlasPin = null;
    f.webAnchor = null;
    f.webSwingTimer = 0;
    f.webSwingTarget = null;
    f.counterTimer = 0;
    f.swordAttackTimer = 0;

  }
  triggerScreenShake(0.38, 12);
  // A KO's impact belongs to the fighter who went down, not the winner.
  const focus = reason === "ko" ? fighters.find((f) => f.hp <= 0) : winner;
  if (focus) {
    const x = focus.x + focus.w / 2;
    const y = focus.y + focus.h / 2;
    const color = reason === "ko" ? "#ff96ac" : "#ffd166";
    spawnImpactFlash(x, y, color, 100, 0.45);
    spawnParticles(x, y, 26, color);
  }
  Sound.sfx("ko");
  updateHud();
}

function handleTimeUp() {
  const a = fighters[0];
  const b = fighters[1];
  if (a.hp !== b.hp) {
    finishMatch(a.hp > b.hp ? a : b, "time");
  } else {
    suddenDeath = true;
    fighters.forEach((f) => { f.hp = 1; });
    spawnPopup(VIEW_WIDTH / 2, 150, "💀 SUDDEN DEATH!! 💀", "#ff5c8a");
    triggerScreenShake(0.3, 6);
    Sound.sfx("sudden");
    updateHud();
  }
}

function showResultOverlay() {
  const info = resultInfo || { winner: null, reason: "ko" };
  resultTitle.textContent = info.winner
    ? `🏆 ${info.winner.label} ${info.winner.emoji} の勝利！`
    : "🤝 引き分け！";
  resultSub.textContent =
    (info.reason === "time" ? "タイムアップ判定（残りHPが多い方の勝ち）　" : "") +
    `通算  1P ${scores.p1} - ${scores.p2} 2P`;
  resultOverlay.classList.remove("hidden");
  if (window.gsap && !prefersReducedMotion) {
    const title = resultOverlay.querySelector("h2");
    const subtitle = resultOverlay.querySelector(".result-sub");
    const buttons = resultOverlay.querySelectorAll(".result-actions button");
    gsap.fromTo(resultOverlay, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out", overwrite: true });
    if (title) gsap.fromTo(title, { y: 24, scale: 0.72, rotation: -3, opacity: 0 }, {
      y: 0, scale: 1, rotation: 0, opacity: 1, duration: 0.62, ease: "back.out(1.7)", delay: 0.08, overwrite: true
    });
    if (subtitle) gsap.fromTo(subtitle, { y: 12, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.38, delay: 0.2, ease: "power2.out", overwrite: true
    });
    if (buttons.length) gsap.fromTo(buttons, { y: 18, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.34, stagger: 0.07, delay: 0.26, ease: "power2.out", overwrite: true
    });
  }
  if (info.winner) celebrateVictory();
  Sound.sfx("win");
}

function isSpecialActive(f) {
  return (
    f.bandageChangeTimer > 0 ||
    f.webSwingTimer > 0 ||
    f.barrierTimer > 0 ||
    f.counterTimer > 0 ||
    f.stealthTimer > 0 ||
    f.dashStrikeTimer > 0 ||
    f.meteorSlamActive ||
    f.mindChargeTimer > 0 ||
    (f.starCannon && !f.starCannon.cooldownStarted) ||
    f.moonGravityTimer > 0
  );
}

function formatSpBadge(f, keyHint) {
  if (f.def.specialType === "sword_counter" && f.counterTimer > 0) {
    return `<span class="sp-badge active">${keyHint} ⚔️構え ${f.counterTimer.toFixed(1)}s</span>`;
  }
  if (f.def.specialType === "bandage_change") {
    const remaining = Math.max(0, (f.def.bandageChangeLimit || 2) - (f.bandageChangesUsed || 0));
    if (f.bandageChangeTimer > 0) {
      return `<span class="sp-badge active">${keyHint} 🩹包帯交換中 ${f.bandageChangeTimer.toFixed(1)}s</span>`;
    }
    if (remaining <= 0) return `<span class="sp-badge cd">${keyHint} 包帯交換 残0回</span>`;
    if (f.hp >= f.maxHp) return `<span class="sp-badge">${keyHint} HP満タン</span>`;
    if (!f.onGround) return `<span class="sp-badge">${keyHint} 着地して使用</span>`;
    if (f.specialCooldown <= 0) return `<span class="sp-badge">${keyHint} 🩹交換OK 残${remaining}回</span>`;
    const pct = Math.max(0, Math.min(100, (1 - f.specialCooldown / (f.def.specialCooldown || 1)) * 100));
    return `<span class="sp-badge cd" style="--p:${pct.toFixed(0)}%">${keyHint} 🩹CT ${f.specialCooldown.toFixed(1)}s 残${remaining}回</span>`;
  }
  if (f.mindChargeTimer > 0) {
    return `<span class="sp-badge active">${keyHint} 💥臨界チャージ中!</span>`;
  }
  if (isSpecialActive(f)) {
    return `<span class="sp-badge active">${keyHint} 効果中</span>`;
  }
  if (f.warpBeacon) {
    return `<span class="sp-badge active">${keyHint} 🈁ワープOK</span>`;
  }
  if (f.webAnchor) {
    return `<span class="sp-badge active">${keyHint} 🧵スイングOK</span>`;
  }
  if (f.atlasPin) {
    return `<span class="sp-badge active">${keyHint} 📍起爆OK</span>`;
  }
  if (f.specialCooldown <= 0) {
    if (f.def.specialType === "transform_angel_devil" && f.def.morphTarget) {
      return `<span class="sp-badge">${keyHint} →${f.def.morphTarget}変身OK</span>`;
    }
    return `<span class="sp-badge">${keyHint} 特殊OK</span>`;
  }
  const pct = Math.max(0, Math.min(100, (1 - f.specialCooldown / (f.def.specialCooldown || 1)) * 100));
  return `<span class="sp-badge cd" style="--p:${pct.toFixed(0)}%">${keyHint} ${f.specialCooldown.toFixed(1)}s</span>`;
}

// Compare the visible content before changing the DOM: cooldown logic can run
// every frame, but its displayed value (rounded in formatSpBadge) rarely does.
const lastHudMarkup = new WeakMap();
function writeHudMarkup(element, markup) {
  if (lastHudMarkup.get(element) === markup) return;
  lastHudMarkup.set(element, markup);
  element.innerHTML = markup;
}

function updateHud() {
  const f1 = fighters[0];
  const f2 = fighters[1];
  if (!f1 || !f2) return;
  const statusIcons = (f) => {
    let s = "";
    if (f.chillTimer > 0) s += "❄️";
    if (f.mindControlTimer > 0) s += "🧠";
    if (f.slowTimer > 0) s += "🟢";
    if (f.starTimer > 0) s += "⭐";
    if (f.orbitTimer > 0) s += "🔥";
    return s;
  };
  const assistBadge = (pid) => {
    const opt = assistOptions[pid];
    if (!opt.autoFire && !opt.autoAim && !opt.fullAuto) return "";
    const label = (opt.autoFire ? "🔄" : "") + (opt.autoAim ? "🎯" : "") + (opt.fullAuto ? "⚡" : "");
    return `<span class="assist-pill" title="アシスト有効">${label}</span>`;
  };
  const hearts = (f) => {
    const hpUnits = Math.max(0, Math.round(f.hp * 2));
    const maxUnits = Math.max(0, Math.round(f.maxHp * 2));
    const full = Math.floor(hpUnits / 2);
    const half = hpUnits % 2;
    const empty = Math.floor(Math.max(0, maxUnits - hpUnits) / 2);
    return `<span class="hp-hearts" role="img" aria-label="HP ${hpUnits / 2} / ${maxUnits / 2}">${"♥".repeat(full)}${half ? "💔" : ""}${"♡".repeat(empty)}</span>`;
  };
  const wins = (n) => (n > 0 ? `<span class="wins">🏆${n}</span>` : "");
  for (const [element, fighter] of [[p1Hud, f1], [p2Hud, f2]]) {
    element.classList.toggle("is-hit", (fighter.hitCueUntil || 0) > timeElapsed);
    element.classList.toggle("is-ko", fighter.hp <= 0);
  }
  writeHudMarkup(p1Hud, `1P ${f1.emoji}${f1.gearEmoji || ""}${statusIcons(f1)} ${hearts(f1)} ${formatSpBadge(f1, "Q")} ${assistBadge("p1")} ${wins(scores.p1)}`);
  writeHudMarkup(p2Hud, `${wins(scores.p2)} ${assistBadge("p2")} ${f2.label} ${f2.emoji}${f2.gearEmoji || ""}${statusIcons(f2)} ${hearts(f2)} ${formatSpBadge(f2, "左Click")}`);
  const timeText = suddenDeath ? "💀 SUDDEN DEATH" : `⏱ ${Math.max(0, Math.ceil(matchTimer))}`;
  const currentStage = getCurrentStage();
  const stageLabel = `${currentStage.name}${currentStage.timeLabel ? ` ${currentStage.timeLabel}` : ""}`;
  const stageText = `🏟️ ${stageLabel} ｜ ${timeText}`;
  if (stageHud.textContent !== stageText) stageHud.textContent = stageText;
  stageHud.classList.toggle("warn", suddenDeath || (screenMode === "battle" && countdownTimer <= 0 && matchTimer <= 10));
}

function spawnParticles(x, y, count, color) {
  if (prefersReducedMotion) return;
  const safeCount = Math.max(0, Math.min(28, Math.floor(count), 140 - particles.length));
  for (let i = 0; i < safeCount; i++) {
    const angle = (Math.PI * 2 * i / Math.max(1, safeCount)) + (Math.random() - 0.5) * 0.72;
    const speed = 72 + Math.random() * 205;
    const life = 0.28 + Math.random() * 0.34;
    const shape = i % 4 === 0 ? "spark" : i % 3 === 0 ? "circle" : "diamond";
    particles.push({
      x: x + (Math.random() - 0.5) * 9,
      y: y + (Math.random() - 0.5) * 9,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 24,
      gravity: 230 + Math.random() * 180,
      size: 2 + Math.random() * 4.5,
      life,
      maxLife: life,
      color,
      shape,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 9
    });
  }
}

function spawnImpactFlash(x, y, color = "#ffffff", maxRadius = 48, life = 0.22) {
  impactFlashes.push({ x, y, color, maxRadius, life, maxLife: life });
  if (impactFlashes.length > 20) impactFlashes.shift();
}

function spawnPopup(x, y, text, color = "#ffd166") {
  if (floatingPopups.length >= 32) floatingPopups.shift();
  floatingPopups.push({
    x,
    y,
    text,
    color,
    age: 0,
    life: 0.95,
    maxLife: 0.95
  });
}

function spawnFieldItem() {
  if (fieldItems.length >= 2) return;
  const stage = getCurrentStage();
  const candidates = [
    { x: 160 + Math.random() * 640, y: GROUND_Y - 22 }
  ];
  for (const p of stage.platforms) {
    if (p.type === "shelf" && p.w >= 110) {
      candidates.push({
        x: p.x + 28 + Math.random() * (p.w - 56),
        y: p.y - 22
      });
    }
  }
  const spot = candidates[Math.floor(Math.random() * candidates.length)];
  const chosenType = ITEM_TYPES[Math.floor(Math.random() * ITEM_TYPES.length)];
  const def = ITEM_DEFS[chosenType];

  fieldItems.push({
    type: def.type,
    emoji: def.emoji,
    label: def.label,
    color: def.color,
    x: spot.x,
    y: spot.y,
    baseY: spot.y,
    radius: 18,
    age: 0,
    life: 14.0
  });
  spawnParticles(spot.x, spot.y, 12, def.color);
}

function applyItemEffect(fighter, item) {
  const cx = fighter.x + fighter.w / 2;
  const cy = fighter.y + fighter.h / 2;
  Sound.sfx("item");
  fighter.squashX = 1.28;
  fighter.squashY = 0.78;
  spawnParticles(cx, cy, 18, item.color);

  if (item.type === "heal") {
    if (fighter.hp < fighter.maxHp) {
      fighter.hp = Math.min(fighter.maxHp, fighter.hp + 1);
      spawnPopup(cx, cy - 26, "💖 HP +1!", "#ff5c8a");
    } else {
      spawnPopup(cx, cy - 26, "💖 MAX HP BONUS!", "#ff5c8a");
      shockwaves.push({
        ownerId: fighter.id,
        x: cx,
        y: cy,
        maxRadius: 95,
        radius: 14,
        life: 0.25,
        maxLife: 0.25,
        color: "#ff5c8a",
        knockVx: 440,
        hitIds: new Set()
      });
    }
  } else if (item.type === "star") {
    fighter.starTimer = ITEM_DEFS.star.duration;
    spawnPopup(cx, cy - 26, "⭐ 無敵スター！", "#ffd166");
  } else if (item.type === "orbit") {
    fighter.orbitTimer = ITEM_DEFS.orbit.duration;
    fighter.orbitHitCooldown = 0;
    spawnPopup(cx, cy - 26, "🔥 回転ファイア！", "#ff9f1c");
  }
  updateHud();
}

const CRY_FIELD_ALLOWED_SPECIALS = new Set([
  "barrier",        // 自分への防御バリア
  "stealth",        // 自分への透明化・移動強化
  "teddy_guard",    // 自分を守る護衛
  "bandage_change"  // 自分のHP回復
]);

function isInsideEnemyCryField(fighter) {
  const cx = fighter.x + fighter.w / 2;
  const cy = fighter.y + fighter.h / 2;
  return hazardZones.some((zone) => {
    if (zone.type !== "cry_field" || zone.ownerId === fighter.id || zone.life <= 0) return false;
    const rx = Math.max(1, zone.width / 2);
    const ry = Math.max(1, zone.height / 2);
    const nx = (cx - zone.x) / rx;
    const ny = (cy - zone.y) / ry;
    return nx * nx + ny * ny <= 1;
  });
}

function canUseSpecialInsideEnemyCryField(fighter) {
  return CRY_FIELD_ALLOWED_SPECIALS.has(fighter.def.specialType);
}

function getChargedPulseRangeLife(def, chargeRatio, rangeMultiplier = 1) {
  const ratio = Math.max(0, Math.min(1, chargeRatio));
  const exponent = Math.max(1, def.pulseRangeChargeExponent || 1);
  const scaledCharge = Math.pow(ratio, exponent);
  return def.minPulseRangeLife +
    (def.maxPulseRangeLife - def.minPulseRangeLife) * scaledCharge * rangeMultiplier;
}

function triggerPulse(fighter, chargeRatio = 0) {
  if (fighter.pulseCooldown > 0 || fighter.mindChargeTimer > 0 || isInsideEnemyCryField(fighter)) return;
  fighter.pulseTimer = PULSE_DURATION;
  fighter.pulseCooldown = fighter.def.pulseCooldown * (fighter.gear.pulseCooldownMultiplier || 1);
  Sound.sfx("shoot", chargeRatio);
  fighter.attackCue = {
    until: timeElapsed + 0.18,
    facing: fighter.facing,
    charged: chargeRatio >= 0.99
  };
  fighter.squashX = 1.2;
  fighter.squashY = 0.85;
  if (fighter.emoji === "🫪") {
    fighter.insaneLaunchFxUntil = timeElapsed + 0.2;
    fighter.insaneLaunchFxFacing = fighter.facing;
    fighter.squashX = 0.82;
    fighter.squashY = 1.18;
    spawnImpactFlash(fighter.x + fighter.w / 2 + fighter.facing * 18, fighter.y + fighter.h / 2, "#d8c9ff", 44, 0.12);
    spawnParticles(fighter.x + fighter.w / 2 - fighter.facing * 12, fighter.y + fighter.h / 2, 7, "#b7a0ff");
  }
  if (fighter.def.projectileStyle === "sword_melee") {
    fighter.swordAttackTimer = 0.24;
    fighter.swordAttackAge = 0;
    fighter.swordAttackFacing = fighter.facing;
    fighter.swordAttackHitIds = new Set();
    // 😈の攻撃時踏み込みと同じ速度方式を使い、踏み込みを強めにする。
    fighter.vx = fighter.facing * Math.max(Math.abs(fighter.vx), 500);
    fighter.squashX = 1.24;
    fighter.squashY = 0.78;
    spawnParticles(fighter.x + fighter.w / 2 + fighter.facing * 20, fighter.y + fighter.h / 2, 8, "#d9e2ec");
    spawnImpactFlash(fighter.x + fighter.w / 2 + fighter.facing * 28, fighter.y + fighter.h / 2, "#d9e2ec", 38, 0.13);
    return;
  }
  if (fighter.def.projectileStyle === "eight_ball") {
    const charge = Math.max(0, Math.min(1, chargeRatio));
    fighter.rollAttackTimer = 0.14 + charge * 0.48;
    fighter.rollAttackSpeed = 360 + charge * 620;
    fighter.rollAttackDirection = fighter.facing;
    fighter.rollAttackHitIds = new Set();
    fighter.rollAttackPassiveUsed = false;
    fighter.vx = fighter.facing * fighter.rollAttackSpeed;
    spawnPopup(fighter.x + fighter.w / 2, fighter.y - 28, charge >= 0.95 ? "🎱 FULL ROLL!" : "🎱 ROLL!", "#e0e0e0");
    spawnParticles(fighter.x + fighter.w / 2, fighter.y + fighter.h / 2, 10 + Math.round(charge * 8), "#d9d9d9");
    spawnImpactFlash(fighter.x + fighter.w / 2, fighter.y + fighter.h / 2, "#ffffff", 38 + charge * 18, 0.14);
    return;
  }
  if (fighter.stealthTimer > 0) {
    fighter.stealthTimer = 0;
    if (fighter.pendingSpecialCooldown > 0) {
      fighter.specialCooldown = fighter.pendingSpecialCooldown;
      fighter.pendingSpecialCooldown = 0;
    }
  }

  if (fighter.def.attackLungeSpeed) {
    fighter.vx = fighter.facing * Math.max(Math.abs(fighter.vx), fighter.def.attackLungeSpeed);
  }

  const cx = fighter.x + fighter.w / 2;
  const cy = fighter.y + fighter.h / 2;
  const clampedRatio = Math.max(0, Math.min(1, chargeRatio));
  const rangeLife = getChargedPulseRangeLife(
    fighter.def,
    clampedRatio,
    fighter.gear.pulseRangeMultiplier || 1
  );

  const style = fighter.def.projectileStyle || "mega_wave";
  if (style === "web_needle") {
    pulses.push({
      ownerId: fighter.id, playerColor: fighter.accentColor, style,
      x: cx + fighter.facing * 24, y: cy - 4,
      vx: fighter.facing * 560, vy: -390, gravity: 900, dir: fighter.facing,
      radius: 5, damage: 1, knockVx: 300,
      life: 2.4, maxLife: 2.4, age: 0, color: "#d9e2ec"
    });
    spawnParticles(cx + fighter.facing * 24, cy, 4, "#d9e2ec");
    return;
  }
  if (fighter.def.attackLockDuration) fighter.attackLockTimer = fighter.def.attackLockDuration;
  const isBullet = style === "bullet";
  const isArcProjectile = style === "snowball" || style === "candy";
  const isBounceBall = style === "bounce_ball" || style === "playing_card";
  const isPoopBomb = style === "poop_bomb";
  const isSlimeDrop = style === "slime_drop";
  const isTeddyFriend = style === "teddy_friend";
  const isTeddyRoll = style === "teddy_roll";
  const isTearDrop = style === "tear_drop";
  const baseKnock = fighter.def.baseKnockVx || 380;

  const clownColors = ["#ff5c8a", "#ffd166", "#72efdd", "#c77dff"];
  const randomClownColor = clownColors[Math.floor(Math.random() * clownColors.length)];
  const alienLaserEffects = [
    { id: "impact", color: "#ff5c5c", knockbackMultiplier: 1.45 },
    { id: "chill", color: "#5ecbff", chillDuration: 0.8 },
    { id: "slow", color: "#8dff7a", slowDuration: 1.15 },
    { id: "control", color: "#c77dff", mindControlDuration: 0.7 }
  ];
  const alienEffect = style === "alien_laser"
    ? alienLaserEffects[Math.floor(Math.random() * alienLaserEffects.length)]
    : null;
  const projColor = style === "alien_laser"
    ? alienEffect.color
    : fighter.def.projectileColorOverride ||
      (isBullet ? "#ffd166" : isBounceBall ? randomClownColor : fighter.accentColor);
  const projectileLife = style === "teddy_roll"
    ? 5.8
    : style === "teddy_friend"
    ? 1.25 + clampedRatio * 0.55
    : fighter.def.returningProjectile
      ? rangeLife * 1.75
      : style === "mystic_eye"
      ? rangeLife * 4
      : isSlimeDrop
        ? Math.max(rangeLife, 0.48)
        : rangeLife;

  pulses.push({
    ownerId: fighter.id,
    playerColor: fighter.accentColor,
    style,
    x: cx + fighter.facing * (isBullet ? 20 : 22),
    y: fighter.def.groundWave ? GROUND_Y - 10 : cy,
    baseY: fighter.def.groundWave ? GROUND_Y - 10 : cy,
    vx: fighter.facing * fighter.def.pulseSpeed * (fighter.gear.pulseSpeedMultiplier || 1),
    vy: isTeddyFriend ? -390 - clampedRatio * 110 : isTeddyRoll ? 120 : isTearDrop ? -290 - clampedRatio * 90 : style === "playing_card" ? -25 - clampedRatio * 45 : isBounceBall ? -320 - clampedRatio * 120 : isPoopBomb ? -210 - clampedRatio * 95 : isSlimeDrop ? -195 - clampedRatio * 75 : isArcProjectile ? -170 - clampedRatio * 120 : 0,
    gravity: isTeddyFriend ? 1250 : isTeddyRoll ? 900 : isTearDrop ? 980 : style === "playing_card" ? 180 : isBounceBall ? 1350 : isPoopBomb ? 980 : isSlimeDrop ? 1050 : isArcProjectile ? 760 : 0,
    teddyBounces: isTeddyFriend ? 1 + Math.floor(clampedRatio * 2) : 0,
    teddyLanded: 0,
    teddyRoll: isTeddyRoll,
    rollDir: isTeddyRoll ? fighter.facing : 0,
    rollDistance: 0,
    rollPhase: isTeddyRoll ? "drop" : "",
    rollSpeed: isTeddyRoll ? 260 : 0,
    dir: fighter.facing,
    radius: fighter.def.pulseRadius * (fighter.gear.pulseRadiusMultiplier || 1) * (style === "snowball" ? 1 + clampedRatio * 0.2 : ((isArcProjectile || style === "playing_card") ? 1 + clampedRatio * 0.6 : 1)),
    damage: style === "glitch_burst" ? 1.25 + clampedRatio * 0.75 : style === "snowball" ? 1 : ((isArcProjectile || style === "playing_card") ? 1 + Math.round(clampedRatio) : 1),
    knockVx: (style === "glitch_burst" ? 470 + clampedRatio * 110 : baseKnock + clampedRatio * 65) * (fighter.gear.knockbackMultiplier || 1) * (alienEffect?.knockbackMultiplier || 1),
    chillDuration: alienEffect?.chillDuration || fighter.def.chillOnHit || 0,
    alienEffectId: alienEffect?.id || null,
    alienSlowDuration: alienEffect?.slowDuration || 0,
    alienMindControlDuration: alienEffect?.mindControlDuration || 0,
    pullOnHit: !!fighter.def.pullOnHit || style === "crescent",
    pullSpeed: fighter.def.pullSpeed || (style === "crescent" ? 150 : 0),
    pullSpeed: fighter.def.pullSpeed || 0,
    homingStrength: style === "glitch_burst" ? 0 : (fighter.def.homingStrength || 0),
    splitDelay: style === "glitch_burst" ? (fighter.def.glitchSplitDelay || 0.22) + (1 - clampedRatio) * 0.08 : 0,
    splitSpeed: style === "glitch_burst" ? 580 + clampedRatio * 120 : 0,
    splitSpread: style === "glitch_burst" ? 0.32 - clampedRatio * 0.08 : 0,
    glitchHomingStrength: style === "glitch_burst" ? (fighter.def.glitchHomingStrength || 1.35) : 0,
    waveAmplitude: fighter.def.waveAmplitude || 0,
    waveFrequency: fighter.def.waveFrequency || 0,
    groundWave: !!fighter.def.groundWave,
    phaseWalls: !!fighter.def.phaseWalls,
    ricochets: fighter.def.ricochetCount || 0,
    impactBurstRadius: fighter.def.impactBurstRadius || 0,
    slimePoolDuration: fighter.def.slimePoolDuration || 0,
    returningProjectile: !!fighter.def.returningProjectile,
    returnAt: rangeLife * 0.55,
    life: projectileLife,
    maxLife: projectileLife,
    age: 0,
    color: projColor
  });

  if (style === "teddy_friend") {
    const count = 1 + Math.floor(clampedRatio * 3);
    const first = pulses[pulses.length - 1];
    for (let n = 1; n < count; n++) pulses.push({ ...first,
      x: cx + fighter.facing * (22 + n * 9), y: cy - n * 7,
      vx: fighter.facing * (fighter.def.pulseSpeed - n * 36), vy: -340 - clampedRatio * 115 - n * 30,
      life: first.life + 0.12, maxLife: first.maxLife + 0.12, radius: Math.max(15, first.radius - n * 2) });
  }

  if (fighter.def.shockwaveRadius > 0) {
    shockwaves.push({
      ownerId: fighter.id,
      x: cx,
      y: cy,
      maxRadius: fighter.def.shockwaveRadius,
      radius: 12,
      life: 0.22,
      maxLife: 0.22,
      color: fighter.accentColor,
      knockVx: 400,
      hitIds: new Set()
    });
  }

  spawnParticles(cx + fighter.facing * 22, cy, isBullet ? 8 : 12, projColor);
  spawnImpactFlash(cx + fighter.facing * 22, cy, projColor, 34, 0.16);
  if (style === "party_popper") {
    shockwaves.push({
      ownerId: fighter.id, x: cx + fighter.facing * 18, y: cy,
      maxRadius: 38, radius: 10, life: 0.16, maxLife: 0.16,
      color: "#ffd166", knockVx: 220, hitIds: new Set()
    });
    spawnParticles(cx + fighter.facing * 18, cy, 10, "#ffd166");
  }
}

function createSlimePool(pl, x, y) {
  hazardZones.push({
    ownerId: pl.ownerId,
    type: "slime_pool",
    x: Math.max(34, Math.min(VIEW_WIDTH - 34, x)),
    y: Math.min(GROUND_Y, y),
    radius: 46,
    life: pl.slimePoolDuration || 1.45,
    maxLife: pl.slimePoolDuration || 1.45,
    color: "#8dff7a"
  });
  spawnParticles(x, y - 3, 12, "#8dff7a");
}

function spawnProjectileImpact(pl, x, y, hitTargetId = null) {
  spawnImpactFlash(x, y, pl.color || "#ffd166", Math.max(34, pl.impactBurstRadius || 0), 0.22);
  if (pl.impactBurstRadius > 0) {
    shockwaves.push({
      ownerId: pl.ownerId,
      x,
      y,
      maxRadius: pl.impactBurstRadius,
      radius: 9,
      life: 0.24,
      maxLife: 0.24,
      color: pl.color || "#ff9f1c",
      knockVx: Math.max(360, (pl.knockVx || 380) * 0.85),
      hitIds: hitTargetId ? new Set([hitTargetId]) : new Set()
    });
    spawnParticles(x, y, 16, pl.color || "#ff9f1c");
  }
  if (pl.slimePoolDuration > 0) {
    createSlimePool(pl, x, GROUND_Y);
  }
}

function triggerJokerBurst(ownerId, playerColor, x, y, dir) {
  const modes = ["shockwave", "freeze", "scatter", "sniper"];
  const chosen = modes[Math.floor(Math.random() * modes.length)];

  if (chosen === "shockwave") {
    spawnPopup(x, y - 18, "🃏 💥JOKER BOOM!", "#ff5c8a");
    shockwaves.push({
      ownerId,
      x,
      y,
      maxRadius: 96,
      radius: 14,
      life: 0.26,
      maxLife: 0.26,
      color: "#ff5c8a",
      knockVx: 500,
      hitIds: new Set()
    });
    spawnParticles(x, y, 22, "#ff5c8a");
  } else if (chosen === "freeze") {
    spawnPopup(x, y - 18, "🃏 ❄️JOKER FREEZE!", "#70e4ff");
    shockwaves.push({
      ownerId,
      x,
      y,
      maxRadius: 86,
      radius: 14,
      life: 0.24,
      maxLife: 0.24,
      color: "#70e4ff",
      knockVx: 390,
      chillDuration: 2.1,
      hitIds: new Set()
    });
    spawnParticles(x, y, 20, "#70e4ff");
  } else if (chosen === "scatter") {
    spawnPopup(x, y - 18, "🃏 🎪TRICK BALLS!", "#ffd166");
    const angles = [-2.5, -1.9, -1.25, -0.6];
    const colors = ["#ff5c8a", "#ffd166", "#72efdd", "#c77dff"];
    angles.forEach((ang, idx) => {
      pulses.push({
        ownerId,
        playerColor,
        style: "bounce_ball",
        x,
        y: y - 4,
        vx: Math.cos(ang) * 430,
        vy: Math.sin(ang) * 430,
        gravity: 1150,
        dir: Math.cos(ang) >= 0 ? 1 : -1,
        radius: 14,
        knockVx: 390,
        life: 0.58,
        maxLife: 0.58,
        age: 0,
        color: colors[idx % colors.length]
      });
    });
    spawnParticles(x, y, 18, "#ffd166");
  } else {
    spawnPopup(x, y - 18, "🃏 ⚡ACE SHOT!", "#c77dff");
    const target = fighters.find((f) => f.id !== ownerId);
    const aimAngle = target
      ? Math.atan2(target.y + target.h / 2 - y, target.x + target.w / 2 - x)
      : dir > 0
      ? 0
      : Math.PI;
    pulses.push({
      ownerId,
      playerColor,
      style: "joker_card",
      isSubCard: true,
      x,
      y,
      vx: Math.cos(aimAngle) * 760,
      vy: Math.sin(aimAngle) * 760,
      dir: Math.cos(aimAngle) >= 0 ? 1 : -1,
      radius: 18,
      knockVx: 470,
      life: 0.55,
      maxLife: 0.55,
      age: 0,
      color: "#c77dff"
    });
    spawnParticles(x, y, 16, "#c77dff");
  }
}

function triggerJackInBox(pl) {
  const target = fighters.find((fighter) => fighter.id !== pl.ownerId);
  const roll = Math.floor(Math.random() * 4);
  if (roll === 0) {
    shockwaves.push({ ownerId: pl.ownerId, x: pl.x, y: pl.y, maxRadius: 86, radius: 12, life: 0.24, maxLife: 0.24, color: "#ffd166", knockVx: 480, hitIds: new Set() });
    spawnPopup(pl.x, pl.y - 24, "🎭 SPRING TRAP!", "#ffd166");
  } else if (roll === 1 && target) {
    target.slowTimer = Math.max(target.slowTimer || 0, 1.8);
    spawnPopup(target.x + target.w / 2, target.y - 24, "🐍 SNAKE!", "#72efdd");
  } else if (roll === 2) {
    for (let n = -1; n <= 1; n++) pulses.push({ ownerId: pl.ownerId, style: "joker_card", x: pl.x, y: pl.y, vx: n * 170 + (pl.dir || 1) * 420, vy: n * 100, dir: pl.dir || 1, radius: 12, knockVx: 300, life: 0.5, maxLife: 0.5, age: 0, color: "#c77dff", isSubCard: true });
    spawnPopup(pl.x, pl.y - 24, "🃏 CARD SHOWER!", "#c77dff");
  } else {
    shockwaves.push({ ownerId: pl.ownerId, x: pl.x, y: pl.y, maxRadius: 64, radius: 10, life: 0.2, maxLife: 0.2, color: "#ff5c8a", knockVx: 390, hitIds: new Set() });
    spawnPopup(pl.x, pl.y - 24, "💣 BOOM!", "#ff5c8a");
  }
  spawnParticles(pl.x, pl.y, 20, "#c77dff");
}

function triggerSpecialAction(fighter) {
  if (fighter.specialCooldown > 0 || isSpecialActive(fighter) || screenMode !== "battle") return;

  const type = fighter.def.specialType;
  if (type === "passive") return;
  if (isInsideEnemyCryField(fighter) && !canUseSpecialInsideEnemyCryField(fighter)) return;
  const cx = fighter.x + fighter.w / 2;
  const cy = fighter.y + fighter.h / 2;
  Sound.sfx("special");

  if (type === "star_cannon") {
    fighter.specialCooldown = 0;
    fighter.starCannon = { shotsFired: 0, elapsed: 0, visualTimer: 1.35, cooldownStarted: false };
    fighter.pulseTimer = 0.16;
    fighter.squashX = 1.18;
    fighter.squashY = 0.84;
    spawnPopup(cx, cy - 42, "⭐ STAR CANNON!", "#ffd166");
    spawnParticles(cx, fighter.y - 24, 14, "#ffd166");
    spawnImpactFlash(cx, fighter.y - 24, "#ffd166", 46, 0.18);
    updateHud();
  } else if (type === "sword_counter") {
    fighter.counterTimer = fighter.def.counterDuration || 0.75;
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.isChargingPulse = false;
    fighter.pulseChargeTime = 0;
    fighter.vx *= 0.4;
    spawnPopup(cx, cy - 30, "⚔️ PARRY STANCE", "#d9e2ec");
    spawnParticles(cx + fighter.facing * 18, cy, 10, "#d9e2ec");
    updateHud();
  } else if (type === "web_swing") {
    const anchor = fighter.webAnchor;
    if (!anchor) {
      spawnPopup(cx, cy - 28, "🧵 糸を刺して！", "#d9e2ec");
      return;
    }
    const dx = anchor.x - cx;
    const dy = anchor.y - cy;
    const distance = Math.max(1, Math.hypot(dx, dy));
    fighter.webSwingTarget = { x: anchor.x, y: anchor.y };
    fighter.webSwingTimer = Math.min(1.3, Math.max(0.16, distance / 900));
    fighter.vx = dx / distance * 900;
    fighter.vy = dy / distance * 900;
    fighter.webAnchor = null;
    fighter.specialCooldown = fighter.def.specialCooldown;
    for (let i = pulses.length - 1; i >= 0; i--) {
      if (pulses[i].ownerId === fighter.id && pulses[i].style === "web_needle" && pulses[i].anchored) pulses.splice(i, 1);
    }
    fighter.squashX = 0.78;
    fighter.squashY = 1.28;
    spawnPopup(cx, cy - 30, "🧵 SWING!", "#d9e2ec");
    spawnParticles(cx, cy, 14, "#d9e2ec");
  } else if (type === "yoyo_rock_baby") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.isChargingPulse = false;
    fighter.pulseChargeTime = 0;
    const swingLife = 0.9;
    pulses.push({
      ownerId: fighter.id,
      playerColor: fighter.accentColor,
      style: "rock_baby",
      x: cx + fighter.facing * 48,
      y: cy + 16,
      vx: 0,
      vy: 0,
      dir: fighter.facing,
      radius: 15,
      damage: 1,
      knockVx: 350,
      life: swingLife,
      maxLife: swingLife,
      age: 0,
      hitIds: new Set(),
      color: "#72efdd"
    });
    fighter.squashX = 0.88;
    fighter.squashY = 1.12;
    spawnPopup(cx, cy - 34, "🪀 ROCK THE BABY!", "#72efdd");
    spawnParticles(cx + fighter.facing * 34, cy + 10, 12, "#72efdd");
    updateHud();
  } else if (type === "bank_shot") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    pulses.push({ ownerId: fighter.id, playerColor: fighter.accentColor, style: "bank_shot_ball",
      x: cx + fighter.facing * 26, y: cy, vx: fighter.facing * 650, vy: -45,
      dir: fighter.facing, radius: 22, damage: 1, knockVx: 540,
      life: 1.35, maxLife: 1.35, age: 0, ricochets: 1, color: "#252525" });
    fighter.squashX = 1.25; fighter.squashY = 0.82;
    spawnPopup(cx, cy - 30, "🎱 BANK SHOT!", "#e0e0e0");
    spawnParticles(cx, cy, 18, "#d9d9d9");
    spawnImpactFlash(cx, cy, "#ffffff", 48, 0.18);
  } else if (type === "alien_abduction") {
    const target = fighters.find((other) => other.id !== fighter.id && other.hp > 0);
    if (!target) return;
    const targetCx = target.x + target.w / 2;
    const targetCy = target.y + target.h / 2;
    const distance = Math.hypot(targetCx - cx, targetCy - cy);
    if (distance > (fighter.def.mindControlRange || 360)) {
      spawnPopup(cx, cy - 28, "🛸 射程外！", "#7dff5a");
      return;
    }
    target.mindControlTimer = fighter.def.mindControlDuration || 1.8;
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.squashX = 1.18;
    fighter.squashY = 0.86;
    spawnPopup(targetCx, target.y - 34, "🧠 MIND CONTROL!", "#7dff5a");
    spawnParticles(targetCx, targetCy, 18, "#7dff5a");
    spawnParticles(targetCx, target.y - 18, 12, "#c77dff");
    updateHud();
  } else if (type === "trick_or_treat") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    const roll = Math.floor(Math.random() * 4);
    if (roll === 0 || roll === 1) {
      const trickStyle = roll === 0 ? "trick_web" : "trick_ghost";
      const trickColor = roll === 0 ? "#c77dff" : "#e8e6ff";
      pulses.push({
        ownerId: fighter.id, playerColor: fighter.accentColor, style: trickStyle,
        x: cx + fighter.facing * 24, y: cy, vx: fighter.facing * 520, vy: -35,
        dir: fighter.facing, radius: 15, knockVx: roll === 1 ? 560 : 0,
        life: 1.25, maxLife: 1.25, age: 0, color: trickColor
      });
      spawnPopup(cx, cy - 30, roll === 0 ? "🕸️ TRICK!" : "👻 TRICK!", trickColor);
      spawnParticles(cx + fighter.facing * 24, cy, 12, trickColor);
    } else if (roll === 2) {
      if (fighter.hp < fighter.maxHp) {
        fighter.hp = Math.min(fighter.maxHp, fighter.hp + 1);
        spawnPopup(cx, cy - 30, "🍬 HP +1!", "#ff9f1c");
        Sound.sfx("item");
      } else {
        shockwaves.push({ ownerId: fighter.id, x: cx, y: cy, maxRadius: 92, radius: 12, life: 0.25, maxLife: 0.25, color: "#ff9f1c", knockVx: 430, hitIds: new Set() });
        spawnPopup(cx, cy - 30, "🍬 CANDY BURST!", "#ff9f1c");
      }
      spawnParticles(cx, cy, 16, "#ff9f1c");
    } else {
      fighter.candySpeedTimer = 3.0;
      spawnPopup(cx, cy - 30, "🍭 SPEED UP!", "#ff70a6");
      spawnParticles(cx, cy, 16, "#ff70a6");
    }
    fighter.squashX = 1.22; fighter.squashY = 0.82;
  } else if (type === "moon_gravity") {
    fighter.moonGravityTimer = fighter.def.moonGravityDuration || 5;
    fighter.pendingSpecialCooldown = fighter.def.specialCooldown;
    hazardZones.push({ ownerId: fighter.id, type: "moon_gravity", x: VIEW_WIDTH / 2, y: 76, radius: 460, life: fighter.moonGravityTimer, maxLife: fighter.moonGravityTimer, color: "#d9d5ff" });
    spawnPopup(cx, cy - 30, "🌕 MOON GRAVITY!", "#e8e6ff");
    spawnParticles(VIEW_WIDTH / 2, 76, 28, "#e8e6ff");
    fighter.squashX = 1.2; fighter.squashY = 0.82;
  } else if (type === "snowman_summon") {
    const active = hazardZones.filter((zone) => zone.type === "snowman_minion" && zone.ownerId === fighter.id).length;
    if (active >= 2) {
      spawnPopup(cx, cy - 28, "⛄ 2体まで召喚中！", "#d9f5ff");
      return;
    }
    hazardZones.push({ ownerId: fighter.id, type: "snowman_minion", x: cx + fighter.facing * 38, y: cy, radius: 16, life: 12, maxLife: 12, color: "#d9f5ff", shots: 0, shotTimer: 1.5, hp: 1 });
    fighter.specialCooldown = fighter.def.specialCooldown;
    spawnPopup(cx, cy - 28, "⛄ SNOWMAN!", "#d9f5ff");
    spawnParticles(cx, cy, 16, "#d9f5ff");
  } else if (type === "jack_in_box") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    pulses.push({ ownerId: fighter.id, playerColor: fighter.accentColor, style: "jack_box", x: cx + fighter.facing * 24, y: cy, vx: fighter.facing * 390, vy: -230, gravity: 900, dir: fighter.facing, radius: 20, knockVx: 0, life: 1.6, maxLife: 1.6, age: 0, color: "#c77dff" });
    spawnPopup(cx, cy - 28, "🎁 SURPRISE!", "#c77dff");
    spawnParticles(cx, cy, 12, "#c77dff");
  } else if (type === "reality_collapse") {
    const duration = 1.5;
    const radius = 190;
    fighter.specialCooldown = fighter.def.specialCooldown;
    hazardZones.push({
      ownerId: fighter.id,
      type: "reality_collapse",
      x: cx,
      y: cy,
      radius,
      life: duration,
      maxLife: duration,
      color: "#b7a0ff"
    });
    fighter.squashX = 1.24;
    fighter.squashY = 0.78;
    spawnPopup(cx, cy - 34, "REALITY COLLAPSE!", "#d8c9ff");
    spawnImpactFlash(cx, cy, "#b7a0ff", 78, 0.3);
    spawnParticles(cx, cy, 24, "#b7a0ff");
    updateHud();
  } else if (type === "bandage_change") {
    const limit = fighter.def.bandageChangeLimit || 2;
    if ((fighter.bandageChangesUsed || 0) >= limit) {
      spawnPopup(cx, cy - 28, "🩹 包帯はもう残っていない！", "#ff5c8a");
      return;
    }
    if (!fighter.onGround) {
      spawnPopup(cx, cy - 28, "🩹 地上で包帯交換してね", "#ffd166");
      return;
    }
    if (fighter.hp >= fighter.maxHp) {
      spawnPopup(cx, cy - 28, "🩹 HPは満タン！", "#72efdd");
      return;
    }

    fighter.bandageChangesUsed = (fighter.bandageChangesUsed || 0) + 1;
    fighter.bandageChangeTimer = fighter.def.bandageChangeDuration || 2.4;
    fighter.pendingSpecialCooldown = fighter.def.specialCooldown;
    fighter.vx = 0;
    fighter.vy = 0;
    fighter.onGround = true;
    fighter.isChargingPulse = false;
    fighter.pulseChargeTime = 0;
    fighter.squashX = 0.88;
    fighter.squashY = 1.12;
    spawnPopup(cx, cy - 30, "🩹 包帯交換開始！", "#ffd166");
    spawnParticles(cx, cy, 14, "#fff1d0");
    updateHud();
    return;
  } else if (type === "mind_explosion") {
    fighter.pendingSpecialCooldown = fighter.def.specialCooldown;
    fighter.mindChargeMax = fighter.def.chargeDuration || 0.45;
    fighter.mindChargeTimer = fighter.mindChargeMax;
    fighter.vx *= 0.25;
    fighter.vy = Math.min(fighter.vy, -120);
    fighter.squashX = 0.78;
    fighter.squashY = 1.28;
    spawnPopup(cx, cy - 30, "🤯 CHARGING...!", "#ff9f1c");
    spawnParticles(cx, cy, 16, "#ff9f1c");
  } else if (type === "poop_flush") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.pulseTimer = PULSE_DURATION;
    fighter.squashX = 1.28;
    fighter.squashY = 0.76;

    spawnPopup(cx, cy - 28, "🚽 FLUSH TORNADO!", "#70e4ff");
    shockwaves.push({
      ownerId: fighter.id,
      x: cx,
      y: cy,
      maxRadius: 90,
      radius: 14,
      life: 0.26,
      maxLife: 0.26,
      color: "#70e4ff",
      knockVx: 460,
      hitIds: new Set()
    });

    const angles = [-0.62, -0.25, 0.14];
    for (const ang of angles) {
      const speed = 510;
      pulses.push({
        ownerId: fighter.id,
        playerColor: fighter.accentColor,
        style: "poop_bomb",
        x: cx + fighter.facing * 20,
        y: cy - 4,
        vx: Math.cos(ang) * speed * fighter.facing,
        vy: Math.sin(ang) * speed - 80,
        gravity: 960,
        dir: fighter.facing,
        radius: 19,
        knockVx: 410,
        life: 0.62,
        maxLife: 0.62,
        age: 0,
        color: "#b08968"
      });
    }
    spawnParticles(cx, cy, 20, "#70e4ff");
    spawnParticles(cx, cy, 14, "#b08968");
  } else if (type === "atlas_waypoint") {
    if (!fighter.atlasPin) {
      fighter.atlasPin = {
        x: cx,
        y: cy,
        facing: fighter.facing
      };
      fighter.squashX = 1.24;
      fighter.squashY = 0.8;
      spawnPopup(cx, cy - 26, "📍 WAYPOINT SET!", "#ffd166");
      spawnParticles(cx, cy, 16, "#ffd166");
    } else {
      const px = fighter.atlasPin.x;
      const py = fighter.atlasPin.y;
      const pDir = fighter.facing;
      fighter.atlasPin = null;
      fighter.specialCooldown = fighter.def.specialCooldown;
      fighter.squashX = 1.26;
      fighter.squashY = 0.8;

      spawnPopup(px, py - 24, "🗺️ ATLAS STRIKE!", "#72efdd");
      shockwaves.push({
        ownerId: fighter.id,
        x: px,
        y: py,
        maxRadius: 96,
        radius: 14,
        life: 0.26,
        maxLife: 0.26,
        color: "#ffd166",
        knockVx: 480,
        hitIds: new Set()
      });

      const angles = [-0.42, 0, 0.42];
      for (const ang of angles) {
        const speed = 640;
        pulses.push({
          ownerId: fighter.id,
          playerColor: fighter.accentColor,
          style: "compass_arrow",
          x: px,
          y: py,
          vx: Math.cos(ang) * speed * pDir,
          vy: Math.sin(ang) * speed,
          dir: pDir,
          radius: 20,
          knockVx: 400,
          life: 0.48,
          maxLife: 0.48,
          age: 0,
          color: "#ffd166"
        });
      }
      spawnParticles(px, py, 24, "#ffd166");
    }
  } else if (type === "slot_jackpot") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.squashX = 1.26;
    fighter.squashY = 0.8;
    const roll = Math.random();
    const outcome = roll < 0.38 ? "jackpot" : roll < 0.82 ? "coin_shower" : "bomb_miss";
    slotMachines.push({
      ownerId: fighter.id,
      playerColor: fighter.accentColor,
      x: cx,
      y: fighter.y - 34,
      facing: fighter.facing,
      spinTimer: 0.55,
      outcome
    });
    spawnParticles(cx, fighter.y - 24, 14, "#ffd166");
  } else if (type === "joker_card") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.pulseTimer = PULSE_DURATION;
    fighter.squashX = 1.26;
    fighter.squashY = 0.8;
    pulses.push({
      ownerId: fighter.id,
      playerColor: fighter.accentColor,
      style: "joker_card",
      isSubCard: false,
      x: cx + fighter.facing * 24,
      y: cy,
      vx: fighter.facing * 670,
      vy: 0,
      dir: fighter.facing,
      radius: 21,
      knockVx: 420,
      life: 0.55,
      maxLife: 0.55,
      age: 0,
      color: "#ff5c8a"
    });
    spawnParticles(cx + fighter.facing * 22, cy, 14, "#ffd166");
  } else if (type === "warp_beacon") {
    if (!fighter.warpBeacon) {
      fighter.warpBeacon = {
        x: cx,
        y: cy
      };
      fighter.squashX = 1.25;
      fighter.squashY = 0.8;
      spawnParticles(cx, cy, 16, "#4cc9f0");
    } else {
      const destX = fighter.warpBeacon.x - fighter.w / 2;
      const destY = fighter.warpBeacon.y - fighter.h / 2;
      spawnParticles(cx, cy, 16, "#4cc9f0");
      fighter.x = Math.max(16, Math.min(VIEW_WIDTH - 16 - fighter.w, destX));
      fighter.y = Math.max(16, Math.min(GROUND_Y - fighter.h, destY));
      fighter.vy = Math.min(0, fighter.vy);
      fighter.warpBeacon = null;
      fighter.specialCooldown = fighter.def.specialCooldown;
      fighter.squashX = 0.72;
      fighter.squashY = 1.32;
      shockwaves.push({
        ownerId: fighter.id,
        x: fighter.x + fighter.w / 2,
        y: fighter.y + fighter.h / 2,
        maxRadius: 62,
        radius: 12,
        life: 0.2,
        maxLife: 0.2,
        color: "#4cc9f0",
        knockVx: 360,
        hitIds: new Set()
      });
      spawnParticles(fighter.x + fighter.w / 2, fighter.y + fighter.h / 2, 20, "#ffd166");
    }
  } else if (type === "ufo_airstrike") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.squashX = 1.24;
    fighter.squashY = 0.82;
    const startX = Math.max(60, Math.min(VIEW_WIDTH - 60, cx - fighter.facing * 40));
    ufoDrones.push({
      ownerId: fighter.id,
      playerColor: fighter.accentColor,
      x: startX,
      y: 66,
      vx: fighter.facing * 260,
      dropsLeft: 3,
      dropTimer: 0.12,
      life: 1.25
    });
    spawnParticles(startX, 66, 16, "#b5179e");
  } else if (type === "blizzard_nova") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.pulseTimer = PULSE_DURATION;
    fighter.squashX = 1.28;
    fighter.squashY = 0.78;
    shockwaves.push({
      ownerId: fighter.id,
      x: cx,
      y: cy,
      maxRadius: 88,
      radius: 14,
      life: 0.25,
      maxLife: 0.25,
      color: "#70e4ff",
      knockVx: 410,
      chillDuration: 2.2,
      hitIds: new Set()
    });
    const angles = [-0.28, 0, 0.28];
    for (const ang of angles) {
      const speed = 640;
      pulses.push({
        ownerId: fighter.id,
        playerColor: fighter.accentColor,
        style: "ice_crystal",
        x: cx + fighter.facing * 22,
        y: cy,
        vx: Math.cos(ang) * speed * fighter.facing,
        vy: Math.sin(ang) * speed,
        dir: fighter.facing,
        radius: 20,
        knockVx: 390,
        chillDuration: 2.2,
        life: 0.42,
        maxLife: 0.42,
        age: 0,
        color: "#70e4ff"
      });
    }
    spawnParticles(cx, cy, 20, "#70e4ff");
    spawnParticles(cx + fighter.facing * 20, cy, 10, "#ffffff");
  } else if (type === "transform_angel_devil") {
    const nextEmoji = fighter.def.morphTarget || (fighter.emoji === "😇" ? "😈" : "😇");
    const nextDef = CHARACTER_DEFS[nextEmoji];
    fighter.emoji = nextEmoji;
    fighter.def = nextDef;
    fighter.specialCooldown = nextDef.specialCooldown;
    fighter.squashX = 1.35;
    fighter.squashY = 0.72;
    if (!fighter.onGround) {
      fighter.vy = Math.min(fighter.vy, -240);
    }
    const morphColor = nextEmoji === "😈" ? "#ff5c8a" : "#ffd166";
    shockwaves.push({
      ownerId: fighter.id,
      x: cx,
      y: cy,
      maxRadius: 56,
      radius: 14,
      life: 0.2,
      maxLife: 0.2,
      color: morphColor,
      knockVx: 320,
      hitIds: new Set()
    });
    spawnParticles(cx, cy, 20, morphColor);
  } else if (type === "dash_strike") {
    fighter.pendingSpecialCooldown = fighter.def.specialCooldown;
    fighter.dashStrikeTimer = fighter.def.dashDuration;
    fighter.dashStrikeHitIds.clear();
    fighter.vx = fighter.facing * fighter.def.dashSpeed;
    fighter.vy = 0;
    fighter.squashX = 1.32;
    fighter.squashY = 0.75;
    spawnParticles(cx, cy, 14, "#ffd166");
  } else if (type === "meteor_slam") {
    fighter.pendingSpecialCooldown = fighter.def.specialCooldown;
    fighter.meteorSlamActive = true;
    fighter.meteorSlamTimer = 1.25;
    fighter.vy = Math.max(fighter.vy, 960);
    fighter.vx *= 0.2;
    fighter.squashX = 0.75;
    fighter.squashY = 1.3;
    spawnParticles(cx, cy, 12, "#c77dff");
  } else if (type === "barrier") {
    fighter.pendingSpecialCooldown = fighter.def.specialCooldown;
    fighter.barrierTimer = fighter.def.barrierDuration;
    fighter.squashX = 1.15;
    fighter.squashY = 0.9;
    spawnParticles(cx, cy, 12, "#72efdd");
  } else if (type === "stealth") {
    fighter.pendingSpecialCooldown = fighter.def.specialCooldown;
    fighter.stealthTimer = fighter.def.stealthDuration;
    fighter.squashX = 0.82;
    fighter.squashY = 1.2;
    spawnParticles(cx, cy, 14, "#a9b2d4");
  } else if (type === "triple_shot") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.pulseTimer = PULSE_DURATION;
    fighter.squashX = 1.3;
    fighter.squashY = 0.78;
    const angles = [-0.48, 0, 0.48];
    const rangeLife = fighter.def.tripleRangeLife;
    const pColor = fighter.accentColor;
    const subGlow = fighter.id === "p1" ? "#38b6ff" : "#ffd166";

    shockwaves.push({
      ownerId: fighter.id,
      x: cx + fighter.facing * 18,
      y: cy,
      maxRadius: 68,
      radius: 14,
      life: 0.22,
      maxLife: 0.22,
      color: pColor,
      knockVx: 300,
      hitIds: new Set()
    });

    for (const ang of angles) {
      const speed = 760;
      pulses.push({
        ownerId: fighter.id,
        playerColor: pColor,
        secondaryColor: subGlow,
        style: "cool_triple_wave",
        x: cx + fighter.facing * 22,
        y: cy,
        vx: Math.cos(ang) * speed * fighter.facing,
        vy: Math.sin(ang) * speed,
        dir: fighter.facing,
        radius: 26,
        knockVx: 430,
        life: rangeLife,
        maxLife: rangeLife,
        age: 0,
        color: pColor
      });
    }
    spawnParticles(cx + fighter.facing * 24, cy, 18, pColor);
    spawnParticles(cx + fighter.facing * 24, cy, 10, subGlow);
   } else if (type === "monocle_arc") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    spawnPopup(cx, cy - 28, "🧐 BIG MONOCLE!", "#8bd3ff");
    pulses.push({ ownerId: fighter.id, playerColor: fighter.accentColor, style: "monocle", x: cx + fighter.facing * 24, y: cy - 4,
      vx: fighter.facing * 310, vy: -500, gravity: 1120, dir: fighter.facing, radius: 27, knockVx: 510,
      chillDuration: 0, life: 0.58, maxLife: 0.58, age: 0, color: "#8bd3ff" });
    spawnParticles(cx + fighter.facing * 22, cy, 18, "#8bd3ff");
  } else if (type === "teddy_guard") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.teddyGuardTimer = fighter.def.teddyGuardDuration || 1.8;
    spawnPopup(cx, cy - 30, "🧸 BODYGUARDS!", "#c58a55");
    spawnParticles(cx - 28, cy, 16, "#c58a55"); spawnParticles(cx + 28, cy, 16, "#c58a55");
  } else if (type === "cry_field") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    const fx = cx + fighter.facing * (fighter.def.cryFieldWidth / 2 + 20);
    hazardZones.push({ ownerId: fighter.id, type: "cry_field", x: fx, y: cy + 15, radius: fighter.def.cryFieldWidth / 2,
      width: fighter.def.cryFieldWidth, height: fighter.def.cryFieldHeight, facing: fighter.facing,
      life: fighter.def.cryFieldDuration, maxLife: fighter.def.cryFieldDuration, color: "#79caff" });
    spawnPopup(cx, cy - 30, "😭 PLEASE DON'T ATTACK!", "#79caff"); spawnParticles(fx, cy, 30, "#79caff");
  } else if (type === "deduction_pulse") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.squashX = 1.22;
    fighter.squashY = 0.82;
    shockwaves.push({
      ownerId: fighter.id,
      x: cx,
      y: cy,
      maxRadius: 105,
      radius: 12,
      life: 0.32,
      maxLife: 0.32,
      color: "#8bd3ff",
      knockVx: 270,
      chillDuration: 1.1,
      hitIds: new Set()
    });
    spawnPopup(cx, cy - 28, "🔎 CASE SOLVED!", "#8bd3ff");
    spawnParticles(cx, cy, 24, "#8bd3ff");
  } else if (type === "cry_burst") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.squashX = 0.78;
    fighter.squashY = 1.28;
    shockwaves.push({
      ownerId: fighter.id,
      x: cx,
      y: cy,
      maxRadius: 100,
      radius: 12,
      life: 0.28,
      maxLife: 0.28,
      color: "#79caff",
      knockVx: 510,
      chillDuration: 1.4,
      hitIds: new Set()
    });
    spawnPopup(cx, cy - 30, "😭 CRY BURST!", "#79caff");
    spawnParticles(cx, cy, 28, "#79caff");
    spawnParticles(cx, cy, 12, "#ffffff");
  } else if (type === "hug_grab") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.pulseTimer = PULSE_DURATION;
    fighter.squashX = 1.38;
    fighter.squashY = 0.72;
    const target = fighters.find((other) => other.id !== fighter.id);
    if (target) {
      const tx = target.x + target.w / 2;
      const ty = target.y + target.h / 2;
      const dx = tx - cx;
      const dy = ty - cy;
      const range = fighter.def.hugRange || 108;
      if (Math.abs(dx) <= range && Math.abs(dy) <= 82 && Math.sign(dx || fighter.facing) === fighter.facing) {
        // Lunge into the hug and pull the target toward the caster. It deals exactly two hearts.
        fighter.vx = fighter.facing * 360;
        hitFighter(target, cx, 0, 0, fighter.def.hugDamage || 2, fighter.def.hugPullSpeed || 660);
        if (screenMode !== "battle") return;
        spawnPopup((cx + tx) / 2, (cy + ty) / 2 - 28, "🫂 HUG! -2", "#ff82bd");
        spawnParticles((cx + tx) / 2, (cy + ty) / 2, 24, "#ff82bd");
        spawnParticles((cx + tx) / 2, (cy + ty) / 2, 12, "#ffffff");
      } else {
        spawnPopup(cx, cy - 28, "🫂 TOO FAR!", "#ff82bd");
        spawnParticles(cx, cy, 8, "#ff82bd");
      }
    }
  } else if (type === "mega_quake") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.squashX = 1.28;
    fighter.squashY = 0.78;
    shockwaves.push({
      ownerId: fighter.id,
      x: cx,
      y: cy,
      maxRadius: fighter.def.megaQuakeRadius,
      radius: 14,
      life: 0.34,
      maxLife: 0.34,
      color: "#72efdd",
      knockVx: 470,
      chillDuration: fighter.def.megaQuakeChillDuration || 1.25,
      hitIds: new Set()
    });
    spawnParticles(cx, cy, 18, "#72efdd");
    spawnPopup(cx, cy - 30, "🌐 GROUND QUAKE!", "#72efdd");
  } else if (type === "long_snipe") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.pulseTimer = PULSE_DURATION;
    fighter.squashX = 1.25;
    fighter.squashY = 0.82;
    const rangeLife = fighter.def.snipeRangeLife;
    pulses.push({
      ownerId: fighter.id,
      playerColor: fighter.accentColor,
      style: "bullet",
      x: cx + fighter.facing * 22,
      y: cy,
      vx: fighter.facing * fighter.def.snipeSpeed,
      vy: 0,
      dir: fighter.facing,
      radius: 9,
      knockVx: 540,
      life: rangeLife,
      maxLife: rangeLife,
      age: 0,
      color: "#ff5c8a"
    });
    spawnParticles(cx + fighter.facing * 24, cy, 12, "#ffd166");
  } else if (type === "boomerang") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.pulseTimer = PULSE_DURATION;
    fighter.squashX = 1.24;
    fighter.squashY = 0.82;
    pulses.push({
      ownerId: fighter.id,
      playerColor: fighter.accentColor,
      style: "boomerang",
      x: cx + fighter.facing * 22,
      y: cy,
      vx: fighter.facing * 640,
      vy: 0,
      accelX: -fighter.facing * 1350,
      dir: fighter.facing,
      radius: 25,
      knockVx: 470,
      life: 0.95,
      maxLife: 0.95,
      age: 0,
      color: "#c77dff"
    });
    spawnParticles(cx + fighter.facing * 24, cy, 12, "#c77dff");
  } else if (type === "melt_pool") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.squashX = 1.32;
    fighter.squashY = 0.72;
    hazardZones.push({
      ownerId: fighter.id,
      x: cx,
      y: fighter.y + fighter.h,
      radius: 56,
      life: 3.0,
      maxLife: 3.0,
      color: "#ffd166"
    });
    spawnParticles(cx, fighter.y + fighter.h, 16, "#ffd166");
  } else if (type === "mystic_orb") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.squashX = 1.24;
    fighter.squashY = 0.82;
    const orbX = Math.max(40, Math.min(VIEW_WIDTH - 40, cx + fighter.facing * 54));
    const orbY = cy - 8;
    spawnPopup(orbX, orbY - 24, "🪬 ORACLE EYE!", "#4cc9f0");
    hazardZones.push({
      ownerId: fighter.id, type: "mystic_orb", x: orbX, y: orbY,
      radius: 34, life: 3.4, maxLife: 3.4, color: "#4cc9f0",
      hitIds: new Set()
    });
    spawnParticles(orbX, orbY, 18, "#4cc9f0");
  } else if (type === "mecha_barrage") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.squashX = 1.28;
    fighter.squashY = 0.78;
    fighter.hoverTimer = 0.62;
    fighter.vy = -210;
    spawnPopup(cx, cy - 28, "🤖 MISSILE LOCK!", "#72efdd");
    const angles = [0.28, 0.48, 0.68, 0.88]; // 前方から斜め下へ広がる4発
    angles.forEach((ang, idx) => {
      const speed = 570 + idx * 30;
      pulses.push({
        ownerId: fighter.id, playerColor: fighter.accentColor,
        style: "mecha_missile", x: cx + fighter.facing * 20,
        y: cy - 10 + idx * 4, vx: Math.cos(ang) * speed * fighter.facing,
        vy: Math.sin(ang) * speed, dir: fighter.facing,
        radius: 15, knockVx: 410, life: 0.68, maxLife: 0.68,
        age: 0, color: "#ff9f1c"
      });
    });
    spawnParticles(cx, cy, 20, "#72efdd");
  } else if (type === "party_carnival") {
    fighter.specialCooldown = fighter.def.specialCooldown;
    fighter.pulseTimer = PULSE_DURATION;
    fighter.squashX = 1.32;
    fighter.squashY = 0.74;
    spawnPopup(cx, cy - 30, "🥳 PARTY TIME!!", "#ffd166");
    shockwaves.push({
      ownerId: fighter.id, x: cx, y: cy, maxRadius: 84,
      radius: 14, life: 0.24, maxLife: 0.24,
      color: "#ff5c8a", knockVx: 430, hitIds: new Set()
    });
    const partyColors = ["#ff5c8a", "#ffd166", "#72efdd", "#c77dff", "#4cc9f0", "#ff9f1c"];
    const angles = [-2.55, -2.2, -1.85, -1.3, -0.95, -0.6];
    angles.forEach((ang, idx) => {
      pulses.push({
        ownerId: fighter.id, playerColor: fighter.accentColor,
        style: "bounce_ball", x: cx, y: cy - 12,
        vx: Math.cos(ang) * 420, vy: Math.sin(ang) * 440 - 60,
        gravity: 1120, dir: Math.cos(ang) >= 0 ? 1 : -1,
        radius: 16, knockVx: 390, life: 0.72, maxLife: 0.72,
        age: 0, color: partyColors[idx % partyColors.length]
      });
    });
    spawnParticles(cx, cy, 26, "#ffd166");
    spawnParticles(cx, cy, 18, "#ff5c8a");
  }

  updateHud();
}

function hitFighter(target, attackerCenterX, baseKnockVx = 340, chillDuration = 0, damage = 1, pullSpeed = 0, ignoreCounter = false) {
  if (screenMode !== "battle") return;
  if (target.teddyGuardTimer > 0) { spawnParticles(target.x+target.w/2,target.y+target.h/2,6,"#c58a55"); return; }
  const targetCenterX = target.x + target.w / 2;
  const targetCenterY = target.y + target.h / 2;
  const incomingFromFront = (attackerCenterX - targetCenterX) * target.facing > 0;
  if (!ignoreCounter && target.counterTimer > 0 && incomingFromFront) {
    target.counterTimer = 0;
    target.counterFlashTimer = 0.28;
    target.pulseCooldown = 0;
    target.isChargingPulse = false;
    target.pulseChargeTime = 0;
    const attacker = fighters.find((other) => other.id !== target.id && other.hp > 0);
    const distance = attacker ? Math.hypot(attacker.x + attacker.w / 2 - targetCenterX, attacker.y + attacker.h / 2 - targetCenterY) : Infinity;
    if (attacker && distance <= (target.def.counterRange || 115)) {
      hitFighter(attacker, targetCenterX, target.def.counterKnockback || 600, 0, target.def.counterDamage || 1.5, 0, true);
      if (screenMode === "battle") spawnPopup(targetCenterX, target.y - 34, "⚔️ PARRY! -1.5", "#d9e2ec");
    } else {
      spawnPopup(targetCenterX, target.y - 34, "⚔️ PARRY!", "#d9e2ec");
    }
    spawnParticles(targetCenterX + target.facing * 20, targetCenterY, 18, "#d9e2ec");
    spawnImpactFlash(targetCenterX + target.facing * 24, targetCenterY, "#ffffff", 52, 0.18);
    updateHud();
    return;
  }
  if (target.invincibleTimer > 0 || target.starTimer > 0) {
    if (pullSpeed > 0) { const side = (target.x + target.w / 2) >= attackerCenterX ? 1 : -1; target.vx = -side * Math.min(300, pullSpeed * 0.46); target.vy = -80; target.onGround = false; spawnParticles(target.x + target.w / 2, target.y + target.h / 2, 5, "#ff82bd"); }
    return;
  }
  target.hp -= damage;
  target.hitCueUntil = timeElapsed + 0.28;
  if (target.bandageChangeTimer > 0) {
    target.bandageChangeTimer = 0;
    target.pendingSpecialCooldown = 0;
    target.specialCooldown = target.def.specialCooldown;
    spawnPopup(target.x + target.w / 2, target.y - 30, "🩹 包帯交換中断！", "#ff5c8a");
    spawnParticles(target.x + target.w / 2, target.y + target.h / 2, 12, "#ff5c8a");
  }
  target.invincibleTimer = target.def.invincibleDuration;
  hitStopTimer = Math.max(hitStopTimer, target.hp <= 0 ? 0.16 : 0.07);
  triggerScreenShake(0.14, target.hp <= 0 ? 9 : 4);
  Sound.sfx("hit");
  spawnPopup(target.x + target.w / 2, target.y - 6, `-${damage}`, "#ff5c8a");
  spawnImpactFlash(target.x + target.w / 2, target.y + target.h / 2, "#ff5c8a", 58, 0.24);
  if (chillDuration > 0) {
    target.chillTimer = Math.max(target.chillTimer, chillDuration);
    spawnParticles(target.x + target.w / 2, target.y + target.h / 2, 12, "#70e4ff");
  }
  if (target.stealthTimer > 0) {
    target.stealthTimer = 0;
    if (target.pendingSpecialCooldown > 0) {
      target.specialCooldown = target.pendingSpecialCooldown;
      target.pendingSpecialCooldown = 0;
    }
  }
  const pushDir = (target.x + target.w / 2) >= attackerCenterX ? 1 : -1;
  if (pullSpeed > 0) {
    target.vx = -pushDir * pullSpeed;
    target.vy = -150;
    hugTugEffects.push({ x1: attackerCenterX, y1: target.y + target.h / 2, x2: target.x + target.w / 2, y2: target.y + target.h / 2, life: 0.22, maxLife: 0.22 });
  } else {
    target.vx = pushDir * baseKnockVx * target.def.knockbackScale * (target.gear.knockbackMultiplier || 1);
    target.vy = -340;
  }
  target.onGround = false;
  target.jumpsLeft = 0;
  target.squashX = 1.25;
  target.squashY = 0.78;
  spawnParticles(target.x + target.w / 2, target.y + target.h / 2, 14, "#ff5c8a");
  updateHud();

  if (target.hp <= 0) {
    target.hp = 0;
    finishMatch(fighters.find((f) => f.id !== target.id), "ko");
  }
}

function stepFighter(f, input, dt, platforms) {
  const assist = assistOptions[f.id] || { autoFire: false, autoAim: false, fullAuto: false };
  const opponent = fighters.find((other) => other.id !== f.id);
  const silencedByCryField = isInsideEnemyCryField(f);

  // フィールドに入った時点で、発動待ちの攻撃チャージも中断する
  if (silencedByCryField && f.mindChargeTimer > 0) {
    f.mindChargeTimer = 0;
    if (f.pendingSpecialCooldown > 0) {
      f.specialCooldown = f.pendingSpecialCooldown;
      f.pendingSpecialCooldown = 0;
    }
  }

  if (f.invincibleTimer > 0) f.invincibleTimer = Math.max(0, f.invincibleTimer - dt);
  if (f.starTimer > 0) {
    f.starTimer = Math.max(0, f.starTimer - dt);
    if (Math.random() < 0.5) {
      const starColors = ["#ffd166", "#72efdd", "#ff5c8a", "#c77dff"];
      spawnParticles(
        f.x + f.w / 2,
        f.y + f.h / 2,
        1,
        starColors[Math.floor(Math.random() * starColors.length)]
      );
    }
  }
  if (f.orbitTimer > 0) {
    f.orbitTimer = Math.max(0, f.orbitTimer - dt);
    if (f.orbitHitCooldown > 0) f.orbitHitCooldown = Math.max(0, f.orbitHitCooldown - dt);
  }
  if (f.pulseTimer > 0) f.pulseTimer = Math.max(0, f.pulseTimer - dt);
  if (f.counterTimer > 0) f.counterTimer = Math.max(0, f.counterTimer - dt);
  if (f.counterFlashTimer > 0) f.counterFlashTimer = Math.max(0, f.counterFlashTimer - dt);
  if (f.swordAttackTimer > 0) {
    f.swordAttackTimer = Math.max(0, f.swordAttackTimer - dt);
    f.swordAttackAge = Math.min(0.24, f.swordAttackAge + dt);

  }
  if (f.rollAttackTimer > 0) {
    f.rollAttackTimer = Math.max(0, f.rollAttackTimer - dt);
    f.rollAngle += f.rollAttackDirection * 18 * dt;
  }
  if (f.pulseCooldown > 0) f.pulseCooldown = Math.max(0, f.pulseCooldown - dt);
  if (f.attackLockTimer > 0) f.attackLockTimer = Math.max(0, f.attackLockTimer - dt);
  if (f.teddyGuardTimer > 0) f.teddyGuardTimer = Math.max(0, f.teddyGuardTimer - dt);
  if (f.attackLockTimer > 0) f.attackLockTimer = Math.max(0, f.attackLockTimer - dt);
  if (f.teddyGuardTimer > 0) f.teddyGuardTimer = Math.max(0, f.teddyGuardTimer - dt);
  if (f.chillTimer > 0) {
    f.chillTimer = Math.max(0, f.chillTimer - dt);
    if (Math.random() < 0.25) {
      spawnParticles(f.x + f.w / 2, f.y + f.h / 2, 1, "#70e4ff");
    }
  }
  if (f.slowTimer > 0) {
    f.slowTimer = Math.max(0, f.slowTimer - dt);
  }
  if (f.mindControlTimer > 0) f.mindControlTimer = Math.max(0, f.mindControlTimer - dt);

  // 包帯交換中はその場から動けず、攻撃・ジャンプもできない
  if (f.bandageChangeTimer > 0) {
    f.bandageChangeTimer = Math.max(0, f.bandageChangeTimer - dt);
    f.vx = 0;
    f.vy = 0;
    f.onGround = true;
    input.jumpPressed = false;
    input.pulseHeld = false;
    input.pulseReleased = false;
    input.specialPressed = false;
    f.isChargingPulse = false;
    f.pulseChargeTime = 0;

    if (Math.random() < 0.45) {
      spawnParticles(f.x + f.w / 2, f.y + f.h / 2, 1, "#fff1d0");
    }
    if (f.bandageChangeTimer <= 0) {
      f.pendingSpecialCooldown = 0;
      f.specialCooldown = f.def.specialCooldown;
      if (f.hp < f.maxHp) {
        f.hp = Math.min(f.maxHp, f.hp + 1);
        spawnPopup(f.x + f.w / 2, f.y - 30, "🩹 HP +1！", "#72efdd");
        spawnParticles(f.x + f.w / 2, f.y + f.h / 2, 22, "#fff1d0");
        Sound.sfx("item");
      } else {
        spawnPopup(f.x + f.w / 2, f.y - 30, "🩹 交換完了！", "#ffd166");
      }
      f.squashX = 1.2;
      f.squashY = 0.82;
      updateHud();
    } else {
      updateHud();
    }
    return;
  }

  if (f.mindChargeTimer > 0) {
    f.mindChargeTimer = Math.max(0, f.mindChargeTimer - dt);
    if (Math.random() < 0.65) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 34;
      spawnParticles(
        f.x + f.w / 2 + Math.cos(ang) * dist,
        f.y + f.h / 2 + Math.sin(ang) * dist,
        1,
        Math.random() < 0.5 ? "#ff5c8a" : "#ffd166"
      );
    }
    if (f.mindChargeTimer === 0) {
      const ex = f.x + f.w / 2;
      const ey = f.y + f.h / 2;
      if (f.pendingSpecialCooldown > 0) {
        f.specialCooldown = f.pendingSpecialCooldown;
        f.pendingSpecialCooldown = 0;
      }
      f.squashX = 1.45;
      f.squashY = 0.65;
      triggerScreenShake(0.28, 9);
      spawnPopup(ex, ey - 32, "🤯 KABOOOM!!", "#ff5c8a");
      Sound.sfx("boom");
      shockwaves.push({
        ownerId: f.id,
        x: ex,
        y: ey,
        maxRadius: f.def.explosionRadius || 155,
        radius: 18,
        life: 0.30,
        maxLife: 0.30,
        color: "#ff5c8a",
        knockVx: 660,
        hitIds: new Set()
      });
      shockwaves.push({
        ownerId: f.id,
        x: ex,
        y: ey,
        maxRadius: (f.def.explosionRadius || 155) * 0.72,
        radius: 12,
        life: 0.24,
        maxLife: 0.24,
        color: "#ffd166",
        knockVx: 660,
        hitIds: new Set()
      });
      spawnParticles(ex, ey, 36, "#ff5c8a");
      spawnParticles(ex, ey, 28, "#ffd166");
      spawnParticles(ex, ey, 16, "#ffffff");
    }
  }

  if (f.meteorSlamActive) {
    f.meteorSlamTimer = Math.max(0, (f.meteorSlamTimer || 0) - dt);
    if (f.meteorSlamTimer <= 0) {
      // 急降下状態が何らかの衝突で解除されなくても、操作不能状態を残さない。
      f.meteorSlamActive = false;
      f.vy = Math.min(f.vy, 360);
      if (f.pendingSpecialCooldown > 0) {
        f.specialCooldown = f.pendingSpecialCooldown;
        f.pendingSpecialCooldown = 0;
      }
    }
  }

  if (f.barrierTimer > 0) {
    f.barrierTimer = Math.max(0, f.barrierTimer - dt);
    if (f.barrierTimer === 0 && f.pendingSpecialCooldown > 0) {
      f.specialCooldown = f.pendingSpecialCooldown;
      f.pendingSpecialCooldown = 0;
    }
  }

  if (f.stealthTimer > 0) {
    f.stealthTimer = Math.max(0, f.stealthTimer - dt);
    if (f.stealthTimer === 0 && f.pendingSpecialCooldown > 0) {
      f.specialCooldown = f.pendingSpecialCooldown;
      f.pendingSpecialCooldown = 0;
    }
  }

  if (f.moonGravityTimer > 0) {
    f.moonGravityTimer = Math.max(0, f.moonGravityTimer - dt);
    if (f.moonGravityTimer === 0 && f.pendingSpecialCooldown > 0) {
      f.specialCooldown = f.pendingSpecialCooldown;
      f.pendingSpecialCooldown = 0;
    }
  }

  if (f.candySpeedTimer > 0) f.candySpeedTimer = Math.max(0, f.candySpeedTimer - dt);
  if (!isSpecialActive(f) && !f.warpBeacon && !f.atlasPin && !f.webAnchor &&
      (!f.starCannon || f.starCannon.cooldownStarted) && f.specialCooldown > 0) {
    f.specialCooldown = Math.max(0, f.specialCooldown - dt * (f.gear.specialCooldownRate || 1));
  }

  if (f.attackLockTimer > 0) { input.left = false; input.right = false; input.jumpPressed = false; f.vx *= 0.78; }
  // 攻撃チャージ＆オートチャージ連射＆フルオート攻撃アシスト
  // 涙フィールド内では通常攻撃を禁止し、溜め中の攻撃も解除する。
  if (silencedByCryField) {
    input.pulseReleased = false;
    f.isChargingPulse = false;
    f.pulseChargeTime = 0;
  }
  const effectivePulseHeld = !silencedByCryField && (input.pulseHeld || assist.fullAuto);
  if (f.def.noPulseCharge) {
    if (effectivePulseHeld && f.pulseCooldown <= 0 && f.mindChargeTimer <= 0) triggerPulse(f, 0);
    input.pulseReleased = false;
    f.isChargingPulse = false;
    f.pulseChargeTime = 0;
  }

  if (!f.def.noPulseCharge && effectivePulseHeld && f.pulseCooldown <= 0 && f.mindChargeTimer <= 0) {
    f.isChargingPulse = true;
    f.pulseChargeTime = Math.min(MAX_CHARGE_TIME, f.pulseChargeTime + dt / (f.gear.chargeMultiplier || 1));

    // オートチャージ連射 または フルオート攻撃時は最大チャージで自動発射
    if ((assist.autoFire || assist.fullAuto) && f.pulseChargeTime >= MAX_CHARGE_TIME) {
      triggerPulse(f, 1.0);
      f.isChargingPulse = false;
      f.pulseChargeTime = 0;
    }
  }

  if (input.pulseReleased) {
    input.pulseReleased = false;
    if (!f.def.noPulseCharge && f.isChargingPulse && f.pulseCooldown <= 0 && f.mindChargeTimer <= 0) {
      const chargeRatio = f.pulseChargeTime / MAX_CHARGE_TIME;
      triggerPulse(f, chargeRatio);
    }
    f.isChargingPulse = false;
    f.pulseChargeTime = 0;
  }

  if (!effectivePulseHeld && f.isChargingPulse) {
    f.isChargingPulse = false;
    f.pulseChargeTime = 0;
  }

  // 特殊技の発動。涙フィールド内では自己強化・回復系だけ許可する。
  const specialAllowed = !silencedByCryField || canUseSpecialInsideEnemyCryField(f);
  const requestedSpecial = input.specialPressed;
  input.specialPressed = false;
  const autoSpecialAllowed = specialAllowed && assist.fullAuto && f.def.specialType !== "bandage_change";
  if ((requestedSpecial && specialAllowed) ||
      (autoSpecialAllowed && f.specialCooldown <= 0 && !isSpecialActive(f))) {
    triggerSpecialAction(f);
  }

  // 発動したフレームも移動・ジャンプ・通常攻撃を通さない
  if (f.bandageChangeTimer > 0) {
    f.vx = 0;
    f.vy = 0;
    f.onGround = true;
    input.jumpPressed = false;
    input.pulseHeld = false;
    input.pulseReleased = false;
    input.specialPressed = false;
    f.isChargingPulse = false;
    f.pulseChargeTime = 0;
    updateHud();
    return;
  }

  const chillSpeedFactor = f.chillTimer > 0 ? 0.48 : 1.0;
  const slimeSpeedFactor = f.slowTimer > 0 ? 0.66 : 1.0;

  if (f.webSwingTimer > 0) {
    f.webSwingTimer = Math.max(0, f.webSwingTimer - dt);
    const target = f.webSwingTarget;
    if (target) {
      const dx = target.x - (f.x + f.w / 2);
      const dy = target.y - (f.y + f.h / 2);
      const distance = Math.hypot(dx, dy);
      if (distance <= 30 || f.webSwingTimer <= 0) {
        f.webSwingTimer = 0;
        f.webSwingTarget = null;
        f.vx *= 0.45;
        f.vy *= 0.45;
      } else {
        f.vx = dx / distance * 900;
        f.vy = dy / distance * 900;
      }
    } else {
      f.webSwingTimer = 0;
    }
    input.left = false;
    input.right = false;
    input.jumpPressed = false;
  } else if (f.dashStrikeTimer > 0) {
    f.dashStrikeTimer = Math.max(0, f.dashStrikeTimer - dt);
    f.vx = f.facing * f.def.dashSpeed * chillSpeedFactor * slimeSpeedFactor;
    if (Math.random() < 0.7) {
      spawnParticles(f.x + f.w / 2, f.y + f.h / 2, 1, "#ffd166");
    }
    if (f.dashStrikeTimer === 0 && f.pendingSpecialCooldown > 0) {
      f.specialCooldown = f.pendingSpecialCooldown;
      f.pendingSpecialCooldown = 0;
    }
  } else {
    const rawMoveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const moveDir = rawMoveDir * (f.mindControlTimer > 0 ? -1 : 1);
    const chargeSlow = f.mindChargeTimer > 0 ? 0.35 : 1.0;
    const starBonus = f.starTimer > 0 ? 1.24 : 1.0;
    const moonAffected = hazardZones.some((zone) => zone.type === "moon_gravity" && zone.ownerId !== f.id && zone.life > 0);
    const candySpeedBonus = f.candySpeedTimer > 0 ? 1.35 : 1.0;
    const speedBonus = (f.stealthTimer > 0 ? 1.25 : 1.0) * chillSpeedFactor * slimeSpeedFactor * chargeSlow * starBonus * candySpeedBonus * (f.counterTimer > 0 ? (f.def.counterMoveFactor || 1.0) : 1.0) * (moonAffected ? 0.32 : 1.0);
    if (moonAffected) input.jumpPressed = false;
    if (moveDir !== 0) {
      f.facing = moveDir;
      const accel = f.onGround ? 2400 : 1500;
      const desiredVx = moveDir * f.def.moveSpeed * (f.gear.moveSpeedMultiplier || 1) * speedBonus;
      if (f.vx < desiredVx) {
        f.vx = Math.min(desiredVx, f.vx + accel * dt);
      } else if (f.vx > desiredVx) {
        f.vx = Math.max(desiredVx, f.vx - accel * dt);
      }
    } else {
      const friction = f.onGround ? 2200 : 800;
      if (Math.abs(f.vx) <= friction * dt) {
        f.vx = 0;
      } else {
        f.vx -= Math.sign(f.vx) * friction * dt;
      }
    }

    // オート振り向きアシスト（フルオート攻撃時も自動追尾）
    if ((assist.autoAim || assist.fullAuto) && opponent && f.hp > 0) {
      const myCenter = f.x + f.w / 2;
      const opCenter = opponent.x + opponent.w / 2;
      if (Math.abs(opCenter - myCenter) > 4) {
        f.facing = opCenter >= myCenter ? 1 : -1;
      }
    }
  }

  if (input.jumpPressed) {
    input.jumpPressed = false;
    const chillJumpFactor = (f.chillTimer > 0 ? 0.84 : 1.0) * (f.slowTimer > 0 ? 0.9 : 1.0);
    if (f.onGround) {
      f.vy = f.def.jumpVel * chillJumpFactor;
      f.onGround = false;
      if (f.meteorSlamActive) {
        f.meteorSlamActive = false;
        f.meteorSlamTimer = 0;
        if (f.pendingSpecialCooldown > 0) {
          f.specialCooldown = f.pendingSpecialCooldown;
          f.pendingSpecialCooldown = 0;
        }
      }
      f.jumpsLeft = getJumpCapacity(f.def, f.gear) - 1;
      f.squashX = 0.78;
      f.squashY = 1.25;
      spawnParticles(f.x + f.w / 2, f.y + f.h, 6, f.accentColor);
      Sound.sfx("jump");
    } else if (f.jumpsLeft > 0) {
      f.vy = f.def.doubleJumpVel * chillJumpFactor;
      f.jumpsLeft -= 1;
      if (f.meteorSlamActive) {
        f.meteorSlamActive = false;
        f.meteorSlamTimer = 0;
        if (f.pendingSpecialCooldown > 0) {
          f.specialCooldown = f.pendingSpecialCooldown;
          f.pendingSpecialCooldown = 0;
        }
      }
      f.squashX = 0.75;
      f.squashY = 1.28;
      spawnParticles(f.x + f.w / 2, f.y + f.h, 9, "#ffd166");
      Sound.sfx("djump");
    }
  }

  if (f.hoverTimer > 0) {
    f.hoverTimer = Math.max(0, f.hoverTimer - dt);
    f.vy = 0;
  } else {
    const moonAffected = hazardZones.some((zone) => zone.type === "moon_gravity" && zone.ownerId !== f.id && zone.life > 0);
    const gravScale = f.mindChargeTimer > 0 ? 0.45 : (f.def.gravityScale || 1.0);
    if (moonAffected) {
      f.vy = Math.max(-185, Math.min(75, f.vy - 220 * dt));
    } else {
      f.vy += (f.meteorSlamActive ? GRAVITY * 1.6 : GRAVITY * gravScale) * dt;
    }
  }

  if (f.rollAttackTimer > 0) f.vx = f.rollAttackDirection * f.rollAttackSpeed;

  f.x += f.vx * dt;
  if (f.x < 16) {
    f.x = 16;
    f.vx = 0;
  }
  if (f.x + f.w > VIEW_WIDTH - 16) {
    f.x = VIEW_WIDTH - 16 - f.w;
    f.vx = 0;
  }

  for (const p of platforms) {
    if (p.type !== "wall") continue;
    const overlapY = f.y + f.h - 4 > p.y && f.y + 4 < p.y + p.h;
    if (overlapY && f.x + f.w > p.x && f.x < p.x + p.w) {
      const fCenter = f.x + f.w / 2;
      const pCenter = p.x + p.w / 2;
      if (fCenter < pCenter) {
        f.x = p.x - f.w;
      } else {
        f.x = p.x + p.w;
      }
      f.vx = 0;
    }
  }

  if (f.swordAttackTimer > 0 && opponent && !f.swordAttackHitIds.has(opponent.id)) {
    const age = f.swordAttackAge;
    const previousAge = Math.max(0, age - dt);
    const previousProgress = Math.max(0, Math.min(1, (previousAge - 0.015) / 0.155));
    const progress = Math.max(0, Math.min(1, (age - 0.015) / 0.155));
    if (progress > 0.03 && age <= 0.18) {
      const from = getSwordSlashPoint(previousProgress);
      const to = getSwordSlashPoint(progress);
      const attackerCenterX = f.x + f.w / 2;
      const attackerCenterY = f.y + f.h / 2;
      const attackFacing = f.swordAttackFacing || f.facing;
      const startX = attackerCenterX + attackFacing * from.x;
      const startY = attackerCenterY + from.y;
      const endX = attackerCenterX + attackFacing * to.x;
      const endY = attackerCenterY + to.y;
      const targetX = opponent.x + opponent.w / 2;
      const targetY = opponent.y + opponent.h / 2;
      const dx = endX - startX;
      const dy = endY - startY;
      const lengthSq = dx * dx + dy * dy;
      const projection = lengthSq > 0
        ? Math.max(0, Math.min(1, ((targetX - startX) * dx + (targetY - startY) * dy) / lengthSq))
        : 1;
      const closestX = startX + dx * projection;
      const closestY = startY + dy * projection;
      const distance = Math.hypot(targetX - closestX, targetY - closestY);
      // 攻撃判定は斬撃の先端がこのフレームに通った線分のみ。表示された軌跡の位置と一致させる。
      if (distance <= 14.5) {
        f.swordAttackHitIds.add(opponent.id);
        hitFighter(opponent, endX, 340, 0, 1);
        if (screenMode !== "battle") return;
        spawnPopup(endX, endY - 22, "SLASH!", "#ffffff");
      }
    }
  }

  const prevBottom = f.y + f.h;
  const prevTop = f.y;
  f.y += f.vy * dt;
  const nextBottom = f.y + f.h;
  const nextTop = f.y;
  const wasOnGround = f.onGround;
  f.onGround = false;

  if (f.vy >= 0) {
    for (const p of platforms) {
      const withinX = f.x + f.w - 6 > p.x && f.x + 6 < p.x + p.w;
      if (withinX && prevBottom <= p.y + 8 && nextBottom >= p.y) {
        f.y = p.y - f.h;
        if (!wasOnGround && f.vy > 180) {
          f.squashX = 1.22;
          f.squashY = 0.8;
        }
        if (f.meteorSlamActive) {
          f.meteorSlamActive = false;
          f.meteorSlamTimer = 0;
          if (f.pendingSpecialCooldown > 0) {
            f.specialCooldown = f.pendingSpecialCooldown;
            f.pendingSpecialCooldown = 0;
          }
          const slamCx = f.x + f.w / 2;
          const slamCy = f.y + f.h - 4;
          shockwaves.push({
            ownerId: f.id,
            x: slamCx,
            y: slamCy,
            maxRadius: f.def.slamShockwaveRadius,
            radius: 14,
            life: 0.24,
            maxLife: 0.24,
            color: "#f0cf9d",
            style: "dust_slam",
            knockVx: 450,
            hitIds: new Set()
          });
          // 砂埃の衝撃、短く強い画面揺れ。攻撃判定・威力は従来のまま。
          triggerScreenShake(0.32, 9);
          spawnImpactFlash(slamCx, slamCy, "#f0cf9d", 105, 0.34);
          spawnParticles(slamCx, slamCy, 28, "#c7b08e");
          spawnParticles(slamCx, slamCy, 20, "#8b765f");
          spawnParticles(slamCx, slamCy, 12, "#f0cf9d");
        }
        f.vy = 0;
        f.onGround = true;
        f.jumpsLeft = getJumpCapacity(f.def, f.gear);
        break;
      }
    }
  } else {
    for (const p of platforms) {
      if (p.type !== "wall") continue;
      const withinX = f.x + f.w - 6 > p.x && f.x + 6 < p.x + p.w;
      if (withinX && prevTop >= p.y + p.h - 8 && nextTop <= p.y + p.h) {
        f.y = p.y + p.h;
        f.vy = 0;
        break;
      }
    }
  }

  f.animTime += dt * (Math.abs(f.vx) > 10 ? 12 : 3);
  f.squashX += (1 - f.squashX) * Math.min(1, dt * 16);
  f.squashY += (1 - f.squashY) * Math.min(1, dt * 16);
}

function updateStarCannon(fighter, dt) {
  const cannon = fighter.starCannon;
  if (!cannon) return;

  cannon.elapsed += dt;
  cannon.visualTimer = Math.max(0, cannon.visualTimer - dt);
  const shotTimes = [0, 0.25, 1.0];

  while (cannon.shotsFired < shotTimes.length && cannon.elapsed >= shotTimes[cannon.shotsFired]) {
    const target = fighters.find((other) => other.id !== fighter.id && other.hp > 0);
    if (!target) {
      fighter.starCannon = null;
      return;
    }
    const startX = fighter.x + fighter.w / 2;
    const startY = fighter.y - 24;
    const targetX = target.x + target.w / 2;
    const targetY = target.y + target.h / 2;
    const angle = Math.atan2(targetY - startY, targetX - startX);
    const isFinalShot = cannon.shotsFired === 2;
    const speed = isFinalShot ? 500 : 430;
    const radius = isFinalShot ? 16 : 13;
    const color = isFinalShot ? "#7dffb2" : "#ffd166";
    pulses.push({
      ownerId: fighter.id,
      playerColor: fighter.accentColor,
      style: "star_shuriken",
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      dir: Math.cos(angle) >= 0 ? 1 : -1,
      radius,
      damage: 1,
      knockVx: 330,
      homingStrength: isFinalShot ? 0.12 : 0.65,
      life: 1.2,
      maxLife: 1.2,
      age: 0,
      color,
      fillColor: color
    });
    cannon.shotsFired += 1;
    spawnParticles(startX, startY, isFinalShot ? 8 : 5, color);

    if (cannon.shotsFired === 3) {
      cannon.cooldownStarted = true;
      fighter.specialCooldown = fighter.def.specialCooldown;
    }
  }

  if (cannon.shotsFired >= 3 && cannon.visualTimer <= 0) {
    fighter.starCannon = null;
  }
}


const CPU_LEVELS = {
  1: { think: 0.62, distance: 150, charge: 0.18, attackGap: 1.0, jumpChance: 0.02, dodge: 0.0, special: 0.0 },
  2: { think: 0.44, distance: 175, charge: 0.30, attackGap: 0.72, jumpChance: 0.12, dodge: 0.22, special: 0.28 },
  3: { think: 0.30, distance: 205, charge: 0.40, attackGap: 0.48, jumpChance: 0.26, dodge: 0.48, special: 0.52 },
  4: { think: 0.19, distance: 230, charge: 0.52, attackGap: 0.28, jumpChance: 0.42, dodge: 0.72, special: 0.76 },
  5: { think: 0.11, distance: 250, charge: 0.62, attackGap: 0.12, jumpChance: 0.58, dodge: 0.94, special: 0.96 }
};

// キャラクターの通常攻撃の実効射程から、CPUが維持すべき間合いを決める。
// 近接・短射程キャラを一律の中距離で動かさないことが重要。
function getCpuCombatProfile(fighter) {
  const def = fighter.def || {};
  const style = def.projectileStyle || "";
  let attackRange = (def.pulseSpeed || 0) * (def.maxPulseRangeLife || 0);
  if (def.noPulseCharge) attackRange = (def.pulseSpeed || 0) * (def.maxPulseRangeLife || 0);
  if (style === "sword_melee") attackRange = def.counterRange || 65;
  if (style === "eight_ball") attackRange = 95;
  if (style === "teddy_roll") attackRange = 125;
  if (style === "laser_bolt" || style === "bullet" || style === "pixel_laser" || style === "alien_laser") {
    attackRange = Math.min(460, attackRange);
  }
  if (style === "mystic_eye") attackRange = Math.min(240, attackRange);
  if (style === "mega_wave" && def.hugRange) attackRange = 48;

  const targetDistance = style === "sword_melee" ? 46
    : def.specialType === "hug_grab" ? 30
    : style === "eight_ball" ? 80
    : style === "teddy_roll" ? 105
    : Math.max(85, Math.min(275, attackRange * 0.58 || 155));

  return { attackRange: Math.max(35, attackRange), targetDistance, style };
}

function cpuCanUseSpecial(cpu, player, distance, verticalDistance, direction) {
  const def = cpu.def || {};
  const type = def.specialType;
  const cx = cpu.x + cpu.w / 2;
  const px = player.x + player.w / 2;
  const facingTarget = Math.sign(px - cx || cpu.facing) === cpu.facing;

  // 射程・方向・発動条件が明確な技は、条件を満たす時だけ使う。
  if (type === "hug_grab") {
    return facingTarget && distance <= (def.hugRange || 108) && verticalDistance <= 82;
  }
  if (type === "cry_field") {
    return facingTarget && distance <= (def.cryFieldWidth || 250) * 0.72 && verticalDistance <= 125;
  }
  if (type === "warp_beacon") {
    if (!cpu.warpBeacon) return distance >= 150 && distance <= 390;
    const beaconDistance = Math.hypot(px - cpu.warpBeacon.x, player.y + player.h / 2 - cpu.warpBeacon.y);
    return distance > 250 || (cpu.hp <= Math.max(2, cpu.maxHp * 0.45) && beaconDistance > 125);
  }
  if (type === "bandage_change") {
    return cpu.hp < cpu.maxHp && cpu.hp <= 3 && distance > 260 && cpu.onGround &&
      Math.abs(cpu.vx) < 90 && !cpu.bandageChangeTimer;
  }
  if (type === "web_swing") return !!cpu.webAnchor && verticalDistance > 55;
  if (type === "atlas_waypoint") return distance <= 330 && facingTarget;
  if (type === "sword_counter") return distance <= (def.counterRange || 115) && facingTarget;
  if (type === "passive" || !type) return false;
  // 自己強化・設置・範囲技は、相手が十分近い時に使う。
  const closeRangeTypes = ["mega_quake", "mind_explosion", "blizzard_nova", "poop_flush", "party_carnival"];
  if (closeRangeTypes.includes(type)) return distance <= 175;
  return distance <= 360;
}

function createCpuBrain(level) {
  return {
    level,
    config: CPU_LEVELS[level] || CPU_LEVELS[3],
    thinkTimer: 0,
    moveDir: 0,
    jumpTimer: 0.7,
    attackTimer: 0,
    attackCooldown: 0.35,
    specialTimer: 0.8,
    strafeTimer: 0
  };
}

function updateCpuInput(dt, cpuIndex) {
  if (fighters.length !== 2) return;
  const cpu = fighters[cpuIndex];
  const player = fighters[1 - cpuIndex];
  const input = cpuIndex === 0 ? p1Input : p2Input;
  const brain = cpuBrain[cpu.id];
  if (!brain) return;
  const cfg = brain.config;
  const cx = cpu.x + cpu.w / 2;
  const px = player.x + player.w / 2;
  const dx = px - cx;
  const distance = Math.abs(dx);
  const verticalDistance = Math.abs((player.y + player.h / 2) - (cpu.y + cpu.h / 2));
  const direction = Math.sign(dx) || cpu.facing || -1;
  cpu.facing = direction;
  const profile = getCpuCombatProfile(cpu);
  const targetDistance = Math.max(28, Math.min(profile.targetDistance, profile.attackRange * 0.82));

  brain.thinkTimer -= dt;
  brain.jumpTimer -= dt;
  brain.attackCooldown -= dt;
  brain.specialTimer -= dt;
  brain.strafeTimer -= dt;

  if (brain.thinkTimer <= 0) {
    brain.thinkTimer = cfg.think * (0.82 + Math.random() * 0.36);

    // 射程に合わせて接近・後退。近接キャラは踏み込むまで攻撃を温存する。
    if (distance > targetDistance + 24) brain.moveDir = direction;
    else if (distance < targetDistance - 30 && brain.level >= 3 && profile.targetDistance > 75) brain.moveDir = -direction;
    else brain.moveDir = 0;

    // 高低差がある相手にはジャンプで射線・接近ルートを作る。
    if (verticalDistance > 58 && brain.jumpTimer <= 0 && cpu.onGround && brain.level >= 2) {
      input.jumpPressed = true;
      brain.jumpTimer = 0.95 + Math.random() * 0.45;
    } else if (brain.level >= 3 && brain.jumpTimer <= 0 && cpu.onGround && Math.random() < cfg.jumpChance * 0.45) {
      input.jumpPressed = true;
      brain.jumpTimer = 1.1 + Math.random() * 0.65;
    }

    // 接近中の攻撃弾だけを回避。不要なジャンプ連打は避ける。
    if (brain.level >= 3 && Math.random() < cfg.dodge) {
      const threat = pulses.some((shot) => {
        if (shot.ownerId === cpu.id) return false;
        const rx = cx - shot.x;
        const ry = (cpu.y + cpu.h / 2) - shot.y;
        const vx = shot.vx || 0;
        const vy = shot.vy || 0;
        const speedSq = vx * vx + vy * vy;
        if (speedSq < 1) return false;
        const t = Math.max(0, Math.min(0.42, -(rx * vx + ry * vy) / speedSq));
        return Math.hypot(rx + vx * t, ry + vy * t) < cpu.w + (shot.radius || 10) + 15 && t < 0.42;
      });
      if (threat && cpu.onGround && brain.jumpTimer <= 0.12) {
        input.jumpPressed = true;
        brain.jumpTimer = 0.9;
      }
    }

    // 回復アイテムは戦闘間合いより優先する。
    if (brain.level >= 4 && fieldItems.length) {
      const usefulItem = fieldItems
        .filter((item) => (item.type === "heart" || item.type === "heal") && cpu.hp < cpu.maxHp)
        .sort((a, b) => Math.abs(a.x - cx) - Math.abs(b.x - cx))[0];
      if (usefulItem && Math.abs(usefulItem.x - cx) < 260) brain.moveDir = Math.sign(usefulItem.x - cx);
    }

    if (brain.specialTimer <= 0 && cpu.specialCooldown <= 0 &&
        cpuCanUseSpecial(cpu, player, distance, verticalDistance, direction) &&
        Math.random() < cfg.special) {
      input.specialPressed = true;
      brain.specialTimer = 0.8 + Math.random() * 0.7;
    }
  }

  input.left = brain.moveDir < 0;
  input.right = brain.moveDir > 0;
  cpu.facing = direction;

  // 通常攻撃の射程外では撃たない。短射程キャラは相手に届く距離まで詰める。
  const canAttack = distance <= profile.attackRange + 24 &&
    (profile.style !== "sword_melee" || distance <= 75) &&
    (profile.style !== "mega_wave" || !cpu.def.hugRange || distance <= 58);
  if (brain.attackTimer > 0) {
    brain.attackTimer -= dt;
    input.pulseHeld = true;
    if (brain.attackTimer <= 0) {
      input.pulseHeld = false;
      input.pulseReleased = true;
      brain.attackCooldown = cfg.attackGap;
    }
  } else {
    input.pulseHeld = false;
    if (canAttack && brain.attackCooldown <= 0 && cpu.pulseCooldown <= 0) {
      brain.attackTimer = cpu.def.noPulseCharge ? 0.06 : cfg.charge;
      input.pulseHeld = true;
    }
  }
}

function update(dt) {
  if (paused) return;
  timeElapsed += dt;
  if (fightBannerTimer > 0) fightBannerTimer = Math.max(0, fightBannerTimer - dt);
  if (screenShakeTimer > 0) {
    screenShakeTimer = Math.max(0, screenShakeTimer - dt);
    if (screenShakeTimer === 0) screenShakeMagnitude = 0;
  }

  if (screenMode === "battle" && fighters.length === 2) {
    if (countdownTimer > 0) {
      const prev = Math.ceil(countdownTimer);
      countdownTimer -= dt;
      const now = Math.ceil(Math.max(0, countdownTimer));
      if (now !== prev) {
        if (countdownTimer > 0) {
          Sound.sfx("count");
        } else {
          Sound.sfx("go");
          fightBannerTimer = 0.9;
          clearInputs();
        }
      }
    } else if (hitStopTimer > 0) {
      hitStopTimer = Math.max(0, hitStopTimer - dt);
    }
  }

  for (let i = hugTugEffects.length - 1; i >= 0; i--) { hugTugEffects[i].life -= dt; if (hugTugEffects[i].life <= 0) hugTugEffects.splice(i, 1); }
  for (let i=hugTugEffects.length-1;i>=0;i--) { hugTugEffects[i].life-=dt; if(hugTugEffects[i].life<=0)hugTugEffects.splice(i,1); }
  if (screenMode === "battle" && fighters.length === 2 && countdownTimer <= 0 && hitStopTimer <= 0) {
    const stage = getCurrentStage();
    if (cpuP1Mode) updateCpuInput(dt, 0);
    if (cpuMode) updateCpuInput(dt, 1);
    stepFighter(fighters[0], p1Input, dt, stage.platforms);
    stepFighter(fighters[1], p2Input, dt, stage.platforms);
    for (const fighter of fighters) updateStarCannon(fighter, dt);

    itemSpawnTimer -= dt;
    if (itemSpawnTimer <= 0) {
      spawnFieldItem();
      itemSpawnTimer = 7.5 + Math.random() * 2.5;
    }

    for (let i = fieldItems.length - 1; i >= 0; i--) {
      const it = fieldItems[i];
      it.age += dt;
      it.life -= dt;
      it.y = it.baseY + Math.sin(it.age * 4.5) * 5;
      if (it.life <= 0) {
        fieldItems.splice(i, 1);
        continue;
      }
      for (const f of fighters) {
        const fcx = f.x + f.w / 2;
        const fcy = f.y + f.h / 2;
        if (Math.hypot(fcx - it.x, fcy - it.y) <= it.radius + f.w * 0.55) {
          applyItemEffect(f, it);
          fieldItems.splice(i, 1);
          break;
        }
      }
    }

    for (const f of fighters) {
      if (f.orbitTimer <= 0 || f.orbitHitCooldown > 0) continue;
      const opponent = fighters.find((other) => other.id !== f.id);
      if (!opponent) continue;
      const fcx = f.x + f.w / 2;
      const fcy = f.y + f.h / 2;
      const ocx = opponent.x + opponent.w / 2;
      const ocy = opponent.y + opponent.h / 2;
      if (Math.hypot(fcx - ocx, fcy - ocy) <= 68) {
        hitFighter(opponent, fcx, 440);
        if (screenMode !== "battle") return;
        f.orbitHitCooldown = 0.65;
        spawnParticles(ocx, ocy, 14, "#ff9f1c");
      }
    }

    for (let i = slotMachines.length - 1; i >= 0; i--) {
      const sm = slotMachines[i];
      const owner = fighters.find((f) => f.id === sm.ownerId);
      if (owner) {
        sm.x = owner.x + owner.w / 2;
        sm.y = owner.y - 34;
        sm.facing = owner.facing;
      }
      sm.spinTimer -= dt;
      if (sm.spinTimer <= 0) {
        const ox = owner ? owner.x + owner.w / 2 : sm.x;
        const oy = owner ? owner.y + owner.h / 2 : sm.y + 34;
        const dir = owner ? owner.facing : sm.facing;

        if (sm.outcome === "jackpot") {
          spawnPopup(sm.x, sm.y - 12, "🎰 777 JACKPOT!!", "#ffd166");
          shockwaves.push({
            ownerId: sm.ownerId,
            x: ox,
            y: oy,
            maxRadius: 94,
            radius: 16,
            life: 0.26,
            maxLife: 0.26,
            color: "#ffd166",
            knockVx: 490,
            hitIds: new Set()
          });
          const angles = [-0.35, 0, 0.35];
          for (const ang of angles) {
            pulses.push({
              ownerId: sm.ownerId,
              playerColor: sm.playerColor,
              style: "gold_coin",
              x: ox + dir * 24,
              y: oy,
              vx: Math.cos(ang) * 720 * dir,
              vy: Math.sin(ang) * 720,
              dir,
              radius: 26,
              knockVx: 480,
              life: 0.52,
              maxLife: 0.52,
              age: 0,
              color: "#ffd166"
            });
          }
          spawnParticles(ox, oy, 28, "#ffd166");
        } else if (sm.outcome === "coin_shower") {
          spawnPopup(sm.x, sm.y - 12, "🎰 💰COIN FEVER!", "#72efdd");
          const showerAngles = [-2.4, -1.9, -1.57, -1.24, -0.74];
          for (const ang of showerAngles) {
            pulses.push({
              ownerId: sm.ownerId,
              playerColor: sm.playerColor,
              style: "bounce_ball",
              x: ox,
              y: oy - 10,
              vx: Math.cos(ang) * 410,
              vy: Math.sin(ang) * 410 - 90,
              gravity: 1180,
              dir: Math.cos(ang) >= 0 ? 1 : -1,
              radius: 16,
              knockVx: 390,
              life: 0.65,
              maxLife: 0.65,
              age: 0,
              color: "#ffd166"
            });
          }
          spawnParticles(ox, oy, 20, "#ffd166");
        } else {
          spawnPopup(sm.x, sm.y - 12, "🎰 💣MISS...", "#a9b2d4");
          shockwaves.push({
            ownerId: sm.ownerId,
            x: ox,
            y: oy,
            maxRadius: 56,
            radius: 12,
            life: 0.2,
            maxLife: 0.2,
            color: "#a9b2d4",
            knockVx: 320,
            hitIds: new Set()
          });
          spawnParticles(ox, oy, 14, "#a9b2d4");
        }
        slotMachines.splice(i, 1);
      }
    }

    for (let i = ufoDrones.length - 1; i >= 0; i--) {
      const ufo = ufoDrones[i];
      ufo.life -= dt;
      ufo.x += ufo.vx * dt;
      if (ufo.x < 40 || ufo.x > VIEW_WIDTH - 40) {
        ufo.vx = -ufo.vx;
      }
      ufo.dropTimer -= dt;
      if (ufo.dropsLeft > 0 && ufo.dropTimer <= 0) {
        ufo.dropsLeft -= 1;
        ufo.dropTimer = 0.26;
        pulses.push({
          ownerId: ufo.ownerId,
          playerColor: ufo.playerColor,
          style: "pixel_laser",
          x: ufo.x,
          y: ufo.y + 18,
          vx: 0,
          vy: 640,
          dir: 1,
          radius: 16,
          knockVx: 400,
          life: 0.72,
          maxLife: 0.72,
          age: 0,
          color: "#ff5c8a"
        });
        spawnParticles(ufo.x, ufo.y + 16, 8, "#b5179e");
      }
      if (ufo.life <= 0) {
        ufoDrones.splice(i, 1);
      }
    }

    for (let i = pulses.length - 1; i >= 0; i--) {
      const pl = pulses[i];
      pl.age = (pl.age || 0) + dt;
      if (pl.style === "glitch_burst" && !pl.hasSplit && pl.age >= pl.splitDelay) {
        const baseAngle = Math.atan2(pl.vy || 0, pl.vx || pl.dir);
        const spread = pl.splitSpread || 0.24;
        const speed = pl.splitSpeed || 600;
        const fragmentAngles = [-spread, 0, spread];
        for (let n = 0; n < fragmentAngles.length; n++) {
          const angle = baseAngle + fragmentAngles[n];
          const fragment = {
            ...pl,
            style: "glitch_fragment",
            x: pl.x,
            y: pl.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            dir: Math.cos(angle) >= 0 ? 1 : -1,
            radius: pl.radius * (1.0 + (n === 1 ? 0.12 : 0)),
            homingStrength: pl.glitchHomingStrength || 1.35,
            hasSplit: true,
            trail: []
          };
          if (n === 0) {
            Object.assign(pl, fragment);
          } else {
            pulses.push(fragment);
          }
        }
        spawnImpactFlash(pl.x, pl.y, "#c8b6ff", 34, 0.12);
        spawnParticles(pl.x, pl.y, 8, "#c8b6ff");
      }
      if (pl.style === "rock_baby") {
        const owner = fighters.find((fighter) => fighter.id === pl.ownerId);
        if (owner) {
          const ox = owner.x + owner.w / 2;
          const oy = owner.y + owner.h / 2;
          const swing = pl.age * 15;
          pl.x = ox + owner.facing * (48 + Math.sin(swing) * 20);
          pl.y = oy + 15 + Math.cos(swing) * 18;
          pl.dir = owner.facing;
        }
      }
      if (pl.anchored) {
        pl.life -= dt;
        const owner = fighters.find((f) => f.id === pl.ownerId);
        if (owner?.webAnchor) owner.webAnchor.life = pl.life;
        if (pl.life <= 0) {
          if (owner?.webAnchor) owner.webAnchor = null;
          pulses.splice(i, 1);
          updateHud();
        }
        continue;
      }
      if (pl.style === "snowball" && Math.random() < 0.24) {
        spawnParticles(pl.x - pl.vx * 0.018, pl.y - pl.vy * 0.018, 1, Math.random() < 0.5 ? "#f7fdff" : "#a8e5ff");
      }
      if (pl.style === "jack_box" && pl.landed) {
        pl.openTimer -= dt;
        if (Math.random() < 0.5) spawnParticles(pl.x + (Math.random() - 0.5) * 14, GROUND_Y - 18, 1, "#ffd166");
        if (pl.openTimer <= 0) { triggerJackInBox(pl); pulses.splice(i, 1); continue; }
        continue;
      }
      if (pl.returningProjectile && pl.age >= pl.returnAt) {
        const owner = fighters.find((f) => f.id === pl.ownerId);
        if (owner) {
          const ox = owner.x + owner.w / 2;
          const oy = owner.y + owner.h / 2;
          const dx = ox - pl.x;
          const dy = oy - pl.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 30) {
            pulses.splice(i, 1);
            continue;
          }
          const speed = Math.max(420, Math.hypot(pl.vx, pl.vy || 0));
          const angle = Math.atan2(dy, dx);
          pl.vx = Math.cos(angle) * speed;
          pl.vy = Math.sin(angle) * speed;
          pl.dir = pl.vx >= 0 ? 1 : -1;
          pl.phaseWalls = true;
          pl.returning = true;
        }
      }
      if (pl.homingStrength > 0) {
        const target = fighters.find((f) => f.id !== pl.ownerId);
        if (target && target.stealthTimer <= 0 && target.hp > 0) {
          const tx = target.x + target.w / 2;
          const ty = target.y + target.h / 2;
          const desiredAngle = Math.atan2(ty - pl.y, tx - pl.x);
          const currentAngle = Math.atan2(pl.vy || 0, pl.vx);
          let diff = desiredAngle - currentAngle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const speed = Math.hypot(pl.vx, pl.vy || 0);
          const maxTurn = pl.homingStrength * dt;
          const newAngle = currentAngle + Math.max(-maxTurn, Math.min(maxTurn, diff));
          pl.vx = Math.cos(newAngle) * speed;
          pl.vy = Math.sin(newAngle) * speed;
          pl.dir = pl.vx >= 0 ? 1 : -1;
        }
      }
      if (pl.accelX) {
        const previousVx = pl.vx;
        pl.vx += pl.accelX * dt;
        if (pl.style === "boomerang" && Math.sign(previousVx) !== Math.sign(pl.vx)) pl.hasTurned = true;
        pl.dir = Math.sign(pl.vx) || pl.dir;
      }
      if (pl.style === "boomerang" && pl.hasTurned) {
        const owner = fighters.find((fighter) => fighter.id === pl.ownerId);
        if (owner && Math.hypot(owner.x + owner.w / 2 - pl.x, owner.y + owner.h / 2 - pl.y) < 34) {
          owner.specialCooldown = 0;
          owner.pendingSpecialCooldown = 0;
          spawnPopup(owner.x + owner.w / 2, owner.y - 28, "☠️ 鎌を回収！ CT回復", "#c4b5fd");
          spawnParticles(pl.x, pl.y, 16, "#c4b5fd");
          pulses.splice(i, 1);
          continue;
        }
      }
      if (pl.teddyRoll) {
        if (pl.rollPhase === "drop") {
          pl.vx = pl.dir * 150;
          pl.vy = (pl.vy || 0) + pl.gravity * dt;
        } else if (pl.rollPhase === "roll") {
          pl.vx = pl.rollDir * pl.rollSpeed;
          pl.rollDistance += Math.abs(pl.vx * dt);
          if (pl.rollDistance >= 210) {
            pl.rollPhase = "walk";
            pl.rollDir = Math.random() < 0.5 ? -1 : 1;
            pl.rollSpeed = 145;
          }
          pl.vy = 0;
          pl.y = GROUND_Y - pl.radius * 0.82;
        } else {
          pl.vx = pl.rollDir * pl.rollSpeed;
          pl.rollSpeed = Math.min(175, pl.rollSpeed + 24 * dt);
          pl.vy = 0;
          pl.y = GROUND_Y - pl.radius * 0.82;
        }
      } else if (pl.gravity) {
        pl.vy = (pl.vy || 0) + pl.gravity * dt;
      }
      pl.x += pl.vx * dt;
      if (pl.style === "bank_shot_ball" && pl.ricochets > 0 && (pl.x <= pl.radius || pl.x >= VIEW_WIDTH - pl.radius)) {
        pl.vx = -pl.vx; pl.dir = -pl.dir; pl.ricochets -= 1;
        pl.x = Math.max(pl.radius + 1, Math.min(VIEW_WIDTH - pl.radius - 1, pl.x));
        spawnParticles(pl.x, pl.y, 8, "#d9d9d9");
        spawnImpactFlash(pl.x, pl.y, "#ffffff", 42, 0.16);
      }

      if (pl.style === "zigzag_spring") {
        pl.y = pl.baseY + Math.sin(pl.age * 28) * 18;
      } else if (pl.waveAmplitude > 0) {
        pl.y = pl.baseY + Math.sin(pl.age * (pl.waveFrequency || 7)) * pl.waveAmplitude;
      } else if (pl.groundWave) {
        pl.y = GROUND_Y - 10;
      } else {
        pl.y += (pl.vy || 0) * dt;
      }

      if (pl.ownerId) {
        for (let z = hazardZones.length - 1; z >= 0; z--) {
          const minion = hazardZones[z];
          if (minion.type === "snowman_minion" && minion.ownerId !== pl.ownerId && Math.hypot(pl.x - minion.x, pl.y - minion.y) < pl.radius + minion.radius) {
            spawnParticles(minion.x, minion.y, 10, "#d9f5ff");
            hazardZones.splice(z, 1);
          }
        }
      }
      if (!prefersReducedMotion) {
        pl.trail = pl.trail || [];
        pl.trailClock = (pl.trailClock || 0) + dt;
        if (pl.trailClock >= 0.065) {
          pl.trailClock %= 0.065;
          pl.trail.push({ x: pl.x, y: pl.y });
          if (pl.trail.length > 5) pl.trail.shift();
        }
      }

      if (pl.style === "cool_triple_wave" && Math.random() < 0.75) {
        spawnParticles(pl.x, pl.y, 1, pl.playerColor || pl.color);
      }
      if (pl.style === "ice_crystal" && Math.random() < 0.45) {
        spawnParticles(pl.x, pl.y, 1, "#70e4ff");
      }
      if (pl.style === "joker_card" && Math.random() < 0.55) {
        spawnParticles(pl.x, pl.y, 1, "#ffd166");
      }
      if (pl.style === "poop_bomb" && Math.random() < 0.45) {
        spawnParticles(pl.x, pl.y, 1, "#b08968");
      }
      if (pl.style === "brain_spark" && Math.random() < 0.55) {
        spawnParticles(pl.x, pl.y, 1, "#ff9f1c");
      }
      if (pl.style === "bandage_fist" && Math.random() < 0.65) {
        spawnParticles(pl.x, pl.y, 1, "#fff1d0");
      }
      if (pl.style === "mystic_eye" && Math.random() < 0.45) {
        spawnParticles(pl.x, pl.y, 1, "#4cc9f0");
      }
      if (pl.style === "plasma_bolt" && Math.random() < 0.7) {
        spawnParticles(pl.x, pl.y, 1, "#72efdd");
      }
      if (pl.style === "mecha_missile" && Math.random() < 0.85) {
        spawnParticles(pl.x - pl.dir * pl.radius, pl.y, 2, "#ffd166");
      }
      if (pl.style === "party_popper" && Math.random() < 0.65) {
        const colors = ["#ff5c8a", "#ffd166", "#72efdd", "#c77dff"];
        spawnParticles(pl.x, pl.y, 1, colors[Math.floor(Math.random() * colors.length)]);
      }
      if (pl.style === "bounce_ball" && Math.random() < 0.55) {
        spawnParticles(pl.x, pl.y + pl.radius, 1, pl.color);
      }
      if (pl.style === "mystic_reflect" && Math.random() < 0.8) {
        spawnParticles(pl.x, pl.y, 1, "#4cc9f0");
      }

      let hitWall = false;
      for (const p of stage.platforms) {
        if (p.type !== "wall" || pl.phaseWalls || pl.teddyRoll) continue;
        const hitR = Math.min(10, pl.radius * 0.55);
        if (
          pl.x + hitR >= p.x &&
          pl.x - hitR <= p.x + p.w &&
          pl.y + hitR >= p.y &&
          pl.y - hitR <= p.y + p.h
        ) {
          if (pl.style === "bounce_ball" || pl.style === "playing_card" || pl.ricochets > 0) {
            if (pl.style !== "bounce_ball") pl.ricochets -= 1;
            pl.vx = -pl.vx;
            pl.dir = -pl.dir;
            pl.x += Math.sign(pl.vx) * (hitR + 5);
            spawnParticles(pl.x, pl.y, 5, pl.color);
          } else {
            if (pl.style === "web_needle") {
          const owner = fighters.find((f) => f.id === pl.ownerId);
          pl.anchored = true;
          pl.vx = 0;
          pl.vy = 0;
          pl.gravity = 0;
          pl.life = 2.8;
          pl.maxLife = 2.8;
          if (owner) owner.webAnchor = { x: pl.x, y: pl.y, life: pl.life };
          spawnParticles(pl.x, pl.y, 8, "#d9e2ec");
          spawnPopup(pl.x, pl.y - 20, "🧵 ANCHOR", "#d9e2ec");
          updateHud();
        }
            else if (pl.style === "joker_card" && !pl.isSubCard) {
              triggerJokerBurst(pl.ownerId, pl.playerColor, pl.x, pl.y, pl.dir);
            } else if (pl.style === "poop_bomb") {
              shockwaves.push({
                ownerId: pl.ownerId,
                x: pl.x,
                y: pl.y,
                maxRadius: 42,
                radius: 10,
                life: 0.18,
                maxLife: 0.18,
                color: "#b08968",
                knockVx: 360,
                hitIds: new Set()
              });
              spawnParticles(pl.x, pl.y, 10, "#b08968");
            } else {
              spawnParticles(pl.x, pl.y, 6, pl.color);
            }
            if (pl.impactBurstRadius > 0 || pl.slimePoolDuration > 0) {
              spawnProjectileImpact(pl, pl.x, pl.y);
            }
            hitWall = true;
          }
          break;
        }
      }
      if (hitWall) {
        if (pl.anchored) continue;
        pulses.splice(i, 1);
        continue;
      }

      if (pl.style === "web_needle" && !pl.anchored && pl.vy >= 0) {
        for (const platform of stage.platforms) {
          if (platform.type === "wall") continue;
          if (pl.x >= platform.x && pl.x <= platform.x + platform.w &&
              pl.y + pl.radius >= platform.y && pl.y - pl.radius <= platform.y + 12) {
            pl.y = platform.y - pl.radius;
            if (pl.style === "web_needle") {
          const owner = fighters.find((f) => f.id === pl.ownerId);
          pl.anchored = true;
          pl.vx = 0;
          pl.vy = 0;
          pl.gravity = 0;
          pl.life = 2.8;
          pl.maxLife = 2.8;
          if (owner) owner.webAnchor = { x: pl.x, y: pl.y, life: pl.life };
          spawnParticles(pl.x, pl.y, 8, "#d9e2ec");
          spawnPopup(pl.x, pl.y - 20, "🧵 ANCHOR", "#d9e2ec");
          updateHud();
        }
            break;
          }
        }
        if (pl.anchored) continue;
      }

      if ((pl.style === "bounce_ball" || pl.style === "playing_card") && pl.vy > 0) {
        for (const p of stage.platforms) {
          if (p.type === "wall") continue;
          if (pl.x >= p.x && pl.x <= p.x + p.w && pl.y + pl.radius >= p.y && pl.y - pl.radius <= p.y + 14) {
            pl.y = p.y - pl.radius;
            pl.vy = -Math.max(340, Math.abs(pl.vy) * 0.85);
            spawnParticles(pl.x, p.y, 4, pl.color);
            break;
          }
        }
      }

      if (pl.vy > 0 && pl.y >= GROUND_Y) {
        if (pl.style === "web_needle") {
          pl.y = GROUND_Y - pl.radius;
          if (pl.style === "web_needle") {
          const owner = fighters.find((f) => f.id === pl.ownerId);
          pl.anchored = true;
          pl.vx = 0;
          pl.vy = 0;
          pl.gravity = 0;
          pl.life = 2.8;
          pl.maxLife = 2.8;
          if (owner) owner.webAnchor = { x: pl.x, y: pl.y, life: pl.life };
          spawnParticles(pl.x, pl.y, 8, "#d9e2ec");
          spawnPopup(pl.x, pl.y - 20, "🧵 ANCHOR", "#d9e2ec");
          updateHud();
        }
          continue;
        }
        if (pl.style === "jack_box") {
          pl.landed = true; pl.vx = 0; pl.vy = 0; pl.openTimer = 0.48;
          spawnParticles(pl.x, GROUND_Y - 4, 8, "#c77dff");
          continue;
        }
        // 🧸通常攻撃: 着地を消滅扱いにせず、転がりフェーズへ切り替えて更新ループを続ける
        if (pl.teddyRoll && pl.rollPhase === "drop") {
          pl.y = GROUND_Y - pl.radius * 0.82;
          pl.rollPhase = "roll";
          pl.rollDir = pl.dir || (pl.vx >= 0 ? 1 : -1);
          pl.rollDistance = 0;
          pl.vy = 0;
          pl.vx = pl.rollDir * pl.rollSpeed;
          spawnParticles(pl.x, GROUND_Y, 5, "#c58a55");
          continue;
        }

        if (pl.style === "teddy_friend" && (pl.teddyLanded || 0) < (pl.teddyBounces || 0)) {
          pl.y = GROUND_Y - pl.radius;
          pl.teddyLanded = (pl.teddyLanded || 0) + 1;
          pl.vy = -390;
          pl.vx += pl.dir * 95;
          spawnParticles(pl.x, GROUND_Y, 7, "#c58a55");
          continue;
        }

        if ((pl.style === "bounce_ball" || pl.style === "playing_card") && (pl.groundBounces || 0) < 2) {
          pl.y = GROUND_Y - pl.radius;
          pl.vy = -Math.max(300, Math.abs(pl.vy) * 0.72);
          pl.groundBounces = (pl.groundBounces || 0) + 1;
          spawnParticles(pl.x, GROUND_Y, 9, pl.color);
          continue;
        }

        if (pl.style === "poop_bomb") {
          shockwaves.push({
            ownerId: pl.ownerId, x: pl.x, y: GROUND_Y - 4,
            maxRadius: 42, radius: 10, life: 0.18, maxLife: 0.18,
            color: "#b08968", knockVx: 360, hitIds: new Set()
          });
          spawnParticles(pl.x, GROUND_Y, 10, "#b08968");
        } else if (pl.style === "mecha_missile") {
          spawnParticles(pl.x, GROUND_Y, 12, "#ff9f1c");
          spawnParticles(pl.x, GROUND_Y, 6, "#ff5c8a");
        } else if (pl.style === "zigzag_spring") {
          spawnImpactFlash(pl.x, GROUND_Y - 4, "#d9a8ff", 42, 0.18);
          spawnParticles(pl.x, GROUND_Y - 4, 12, "#c77dff");
          spawnParticles(pl.x, GROUND_Y - 4, 6, "#ffd166");
        } else if (pl.style === "snowball") {
          spawnParticles(pl.x, GROUND_Y - 4, 14, "#f7fdff");
          spawnParticles(pl.x, GROUND_Y - 4, 8, "#a8e5ff");
          spawnImpactFlash(pl.x, GROUND_Y - 4, "#d9f5ff", 38, 0.16);
        } else {
          spawnParticles(pl.x, GROUND_Y, 6, pl.color);
        }

        if (pl.impactBurstRadius > 0 || pl.slimePoolDuration > 0) {
          spawnProjectileImpact(pl, pl.x, GROUND_Y - 4);
        }
        pulses.splice(i, 1);
        continue;
      }
      pl.life -= dt;
      if (pl.style === "web_needle" && !pl.anchored &&
          (pl.x < 0 || pl.x > VIEW_WIDTH || pl.y < 0 || pl.y > GROUND_Y)) {
        pl.x = Math.max(8, Math.min(VIEW_WIDTH - 8, pl.x));
        pl.y = Math.max(8, Math.min(GROUND_Y - pl.radius, pl.y));
        if (pl.style === "web_needle") {
          const owner = fighters.find((f) => f.id === pl.ownerId);
          pl.anchored = true;
          pl.vx = 0;
          pl.vy = 0;
          pl.gravity = 0;
          pl.life = 2.8;
          pl.maxLife = 2.8;
          if (owner) owner.webAnchor = { x: pl.x, y: pl.y, life: pl.life };
          spawnParticles(pl.x, pl.y, 8, "#d9e2ec");
          spawnPopup(pl.x, pl.y - 20, "🧵 ANCHOR", "#d9e2ec");
          updateHud();
        }
        continue;
      }
      if (pl.life <= 0 || pl.x < -60 || pl.x > VIEW_WIDTH + 60) {
        pulses.splice(i, 1);
        continue;
      }

      for (const target of fighters) {
        if (target.id === pl.ownerId) continue;
        const tcx = target.x + target.w / 2;
        const tcy = target.y + target.h / 2;

        // 🧸専用判定: 通常弾の「命中したら消える」処理から分離。
        // 地面を転がる間、横方向の接触 + 足元付近で判定し、命中後も本体は残る。
        if (pl.teddyRoll) {
          pl.teddyHitIds = pl.teddyHitIds || new Set();
          const teddyHit = Math.abs(pl.x - tcx) <= pl.radius + target.w * 0.38 &&
            target.y + target.h >= GROUND_Y - pl.radius * 1.15 &&
            target.y <= GROUND_Y + 2;
          if (!teddyHit || pl.teddyHitIds.has(target.id)) continue;
          pl.teddyHitIds.add(target.id);
          if (target.barrierTimer > 0 || target.teddyGuardTimer > 0) {
            spawnParticles(pl.x, GROUND_Y - 8, 8, "#c58a55");
            pl.rollPhase = "walk";
            pl.rollDir = -pl.rollDir;
            pl.rollSpeed = 145;
            continue;
          }
          hitFighter(target, pl.x, (pl.knockVx || 380) * 0.72, pl.chillDuration || 0);
          if (screenMode !== "battle") return;
          spawnParticles(pl.x, GROUND_Y - 8, 9, "#c58a55");
          spawnPopup(pl.x, GROUND_Y - 32, "🧸 HIT!", "#c58a55");
          // 敵本体に命中した場合だけ、🧸を消費する
          pulses.splice(i, 1);
          break;
        }

        const dist = Math.hypot(pl.x - tcx, pl.y - tcy);
        if (dist <= pl.radius + target.w * 0.5) {
          if (pl.style === "rock_baby") {
            pl.hitIds = pl.hitIds || new Set();
            if (pl.hitIds.has(target.id)) continue;
            pl.hitIds.add(target.id);
            if (target.barrierTimer > 0 || target.teddyGuardTimer > 0) {
              spawnParticles(pl.x, pl.y, 8, "#72efdd");
            } else {
              hitFighter(target, pl.x, pl.knockVx || 350, 0, pl.damage || 1);
              if (screenMode !== "battle") return;
              spawnPopup(tcx, target.y - 24, "🪀 HIT!", "#72efdd");
              spawnParticles(pl.x, pl.y, 12, "#72efdd");
            }
            continue;
          }
          if (pl.style === "trick_web") {
            target.slowTimer = Math.max(target.slowTimer || 0, 2.2);
            spawnPopup(tcx, target.y - 24, "🕸️ WEB!", "#c77dff");
            spawnParticles(pl.x, pl.y, 18, "#c77dff");
            pulses.splice(i, 1);
            continue;
          }
          if (pl.style === "trick_ghost") {
            hitFighter(target, pl.x, 560, 0, 0);
            spawnPopup(tcx, target.y - 24, "👻 BOO!", "#e8e6ff");
            spawnParticles(pl.x, pl.y, 20, "#e8e6ff");
            pulses.splice(i, 1);
            continue;
          }
          if (pl.style === "jack_box") {
            triggerJackInBox(pl);
            pulses.splice(i, 1);
            continue;
          }
          if (target.barrierTimer > 0) {
            pl.ownerId = target.id;
            pl.vx = -pl.vx * 1.15;
            if (pl.accelX) pl.accelX = -pl.accelX;
            pl.vy = -(pl.vy || 0);
            pl.dir = -pl.dir;
            pl.life = Math.max(pl.life, 0.26);
            pl.color = target.accentColor;
            pl.playerColor = target.accentColor;
            spawnParticles(pl.x, pl.y, 10, "#72efdd");
          } else {
            const tearShield = hazardZones.some((z) => z.type === "cry_field" && z.ownerId !== pl.ownerId && z.life > 0 && Math.abs(pl.x-z.x) <= z.width/2 && Math.abs(pl.y-z.y) <= z.height/2);
            if (tearShield) { spawnParticles(pl.x, pl.y, 5, "#79caff"); pl.life = 0; continue; }
            if (target.teddyGuardTimer > 0) { spawnParticles(pl.x, pl.y, 7, "#c58a55"); pl.life = 0; continue; }
            const impactKnockback = (pl.knockVx || 380) * (pl.impactBurstRadius > 0 ? 1.18 : 1);
            const alienEffectCanApply = pl.style === "alien_laser" && target.invincibleTimer <= 0 && target.starTimer <= 0 && target.teddyGuardTimer <= 0;
            const owner = fighters.find((f) => f.id === pl.ownerId);
            const pullTargetX = pl.pullOnHit && owner ? owner.x + owner.w / 2 : null;
            hitFighter(target, pullTargetX ?? pl.x, impactKnockback, pl.chillDuration || 0, pl.damage || 1, pl.pullOnHit ? (pl.pullSpeed || 420) : 0);
            // finishMatch() clears attack arrays; do not append follow-up effects
            // or continue iterating the old projectile list after a KO.
            if (screenMode !== "battle") return;
            if (alienEffectCanApply) {
              if (pl.alienEffectId === "slow") target.slowTimer = Math.max(target.slowTimer || 0, pl.alienSlowDuration || 1.15);
              if (pl.alienEffectId === "control") target.mindControlTimer = Math.max(target.mindControlTimer || 0, pl.alienMindControlDuration || 0.7);
              const effectLabel = pl.alienEffectId === "impact" ? "🔴 IMPACT!" : pl.alienEffectId === "chill" ? "🔵 CHILL!" : pl.alienEffectId === "slow" ? "🟢 SLOW!" : "🟣 CONTROL!";
              spawnPopup(target.x + target.w / 2, target.y - 26, effectLabel, pl.color);
              spawnParticles(pl.x, pl.y, 12, pl.color);
            }
            if (pl.style === "zigzag_spring") {
              // 命中位置に大きなリング・火花・短いHIT表示を出し、当たったことを明確化。
              spawnImpactFlash(tcx, tcy, "#d9a8ff", 58, 0.22);
              spawnParticles(pl.x, pl.y, 16, "#c77dff");
              spawnParticles(pl.x, pl.y, 8, "#ffffff");
              spawnPopup(tcx, target.y - 30, "HIT!", "#e9c9ff");
            }
            if (pl.impactBurstRadius > 0 || pl.slimePoolDuration > 0) {
              spawnProjectileImpact(pl, pl.x, pl.y, target.id);
            }
            if (pl.style === "joker_card" && !pl.isSubCard) {
              triggerJokerBurst(pl.ownerId, pl.playerColor, pl.x, pl.y, pl.dir);
            } else if (pl.style === "poop_bomb") {
              shockwaves.push({
                ownerId: pl.ownerId,
                x: pl.x,
                y: pl.y,
                maxRadius: 42,
                radius: 10,
                life: 0.18,
                maxLife: 0.18,
                color: "#b08968",
                knockVx: 360,
                hitIds: new Set([target.id])
              });
              spawnParticles(pl.x, pl.y, 12, "#b08968");
            } else if (pl.style === "mecha_missile") {
              shockwaves.push({
                ownerId: pl.ownerId, x: pl.x, y: pl.y,
                maxRadius: 38, radius: 8, life: 0.16, maxLife: 0.16,
                color: "#ff9f1c", knockVx: 300, hitIds: new Set([target.id])
              });
              spawnParticles(pl.x, pl.y, 14, "#ff9f1c");
              spawnParticles(pl.x, pl.y, 8, "#ff5c8a");
            } else if (pl.style === "snowball") {
              spawnParticles(pl.x, pl.y, 18, "#f7fdff");
              spawnParticles(pl.x, pl.y, 12, "#a8e5ff");
              spawnImpactFlash(pl.x, pl.y, "#d9f5ff", 46, 0.18);
            } else if (pl.style === "bounce_ball" || pl.style === "playing_card") {
              spawnParticles(pl.x, pl.y, 16, pl.color);
              spawnParticles(pl.x, pl.y, 8, "#ffd166");
            } else if (pl.style === "party_popper") {
              spawnParticles(pl.x, pl.y, 18, "#ff5c8a");
              spawnParticles(pl.x, pl.y, 10, "#ffd166");
            } else if (pl.style === "mystic_eye" || pl.style === "mystic_reflect") {
              spawnParticles(pl.x, pl.y, 14, "#4cc9f0");
            }
            pulses.splice(i, 1);
          }
          break;
        }
      }
    }

    for (let i = hazardZones.length - 1; i >= 0; i--) {
      const hz = hazardZones[i];
      if (hz.type === "snowman_minion") {
        const owner = fighters.find((fighter) => fighter.id === hz.ownerId);
        const target = fighters.find((fighter) => fighter.id !== hz.ownerId && fighter.hp > 0);
        if (!owner || !target) { hazardZones.splice(i, 1); continue; }
        const tx = target.x + target.w / 2;
        const dx = tx - hz.x;
        const distance = Math.abs(dx);
        const direction = Math.sign(dx) || 1;
        hz.x += (distance < 105 ? -direction : direction) * 82 * dt;
        hz.x = Math.max(24, Math.min(VIEW_WIDTH - 24, hz.x));
        hz.y = GROUND_Y - 18;
        hz.shotTimer -= dt;
        if (hz.shots < 3 && hz.shotTimer <= 0) {
          hz.shotTimer = hz.shots === 0 ? 3.0 : 3.0;
          hz.shots++;
          const angle = Math.atan2(target.y + target.h / 2 - hz.y, tx - hz.x);
          pulses.push({ ownerId: hz.ownerId, playerColor: owner.accentColor, style: "snowball", x: hz.x, y: hz.y - 6, vx: Math.cos(angle) * 420, vy: Math.sin(angle) * 420, dir: direction, radius: 10, knockVx: 280, life: 0.85, maxLife: 0.85, age: 0, color: "#d9f5ff" });
          spawnParticles(hz.x, hz.y, 5, "#d9f5ff");
        }
        if (hz.shots >= 3 && hz.shotTimer <= 0) { spawnParticles(hz.x, hz.y, 10, "#d9f5ff"); hazardZones.splice(i, 1); continue; }
      }
      hz.life -= dt;
      if (hz.type === "reality_collapse") {
        for (const target of fighters) {
          if (target.id === hz.ownerId || target.hp <= 0) continue;
          const tx = target.x + target.w / 2;
          const ty = target.y + target.h / 2;
          const dx = hz.x - tx;
          const dy = hz.y - ty;
          const distance = Math.hypot(dx, dy);
          if (distance <= hz.radius + Math.max(target.w, target.h) * 0.35) {
            const strength = Math.max(0.25, 1 - distance / (hz.radius + 1));
            const pull = 760 * strength * dt;
            target.vx += (dx / Math.max(1, distance)) * pull;
            target.vy += (dy / Math.max(1, distance)) * pull * 0.72;
            target.vx = Math.max(-520, Math.min(520, target.vx));
            target.vy = Math.max(-620, Math.min(620, target.vy));
            target.slowTimer = Math.max(target.slowTimer || 0, 0.2);
            if (Math.random() < 0.18) spawnParticles(tx, ty, 1, "#c8b6ff");
          }
        }
        if (hz.life <= 0) {
          for (const target of fighters) {
            if (target.id === hz.ownerId || target.hp <= 0) continue;
            const tx = target.x + target.w / 2;
            const ty = target.y + target.h / 2;
            if (Math.hypot(tx - hz.x, ty - hz.y) <= hz.radius + target.w * 0.5) {
              hitFighter(target, hz.x, 720, 0, 2);
              if (screenMode !== "battle") return;
            }
          }
          spawnImpactFlash(hz.x, hz.y, "#e1d7ff", 150, 0.34);
          spawnParticles(hz.x, hz.y, 34, "#c8b6ff");
          spawnParticles(hz.x, hz.y, 18, "#ffffff");
          hazardZones.splice(i, 1);
          continue;
        }
      }
      if (Math.random() < 0.25) {
        spawnParticles(hz.x + (Math.random() - 0.5) * hz.radius * 1.6, hz.y - 4, 1, hz.color);
      }
      if (hz.type === "cry_field") {
      ctx.fillStyle = "rgba(121,202,255,0.20)"; ctx.strokeStyle = "#79caff"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(hz.x, hz.y, hz.width/2, hz.height/2, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.font = '30px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("😭", hz.x, hz.y);
      for (let n=0;n<5;n++) ctx.fillText("💧", hz.x-hz.width/2+((timeElapsed*48+n*55)%hz.width), hz.y+Math.sin(timeElapsed*4+n)*20);
    } else if (hz.type === "mystic_orb") {
        for (let j = pulses.length - 1; j >= 0; j--) {
          const pl = pulses[j];
          if (pl.ownerId !== hz.ownerId && Math.hypot(pl.x - hz.x, pl.y - hz.y) <= hz.radius + pl.radius) {
            // 吸収した弾をオーブの所有者へ向けて返す（最大3発）
            spawnParticles(pl.x, pl.y, 10, "#4cc9f0");
            if ((hz.reflectedCount || 0) < 3) {
              hz.reflectedCount = (hz.reflectedCount || 0) + 1;
              const source = fighters.find((f) => f.id === pl.ownerId);
              const targetX = source ? source.x + source.w / 2 : pl.x - pl.vx;
              const targetY = source ? source.y + source.h / 2 : pl.y;
              const angle = Math.atan2(targetY - hz.y, targetX - hz.x);
              pulses.push({
                ownerId: hz.ownerId, playerColor: "#4cc9f0",
                style: "mystic_reflect", x: hz.x, y: hz.y,
                vx: Math.cos(angle) * 560, vy: Math.sin(angle) * 560,
                dir: Math.cos(angle) >= 0 ? 1 : -1,
                radius: 13, knockVx: 460, life: 0.72, maxLife: 0.72,
                age: 0, color: "#4cc9f0"
              });
              spawnPopup(hz.x, hz.y - 20, "REFLECT!", "#4cc9f0");
            }
            pulses.splice(j, 1);
          }
        }
        for (const target of fighters) {
          if (target.id === hz.ownerId || hz.hitIds.has(target.id)) continue;
          const tcx = target.x + target.w / 2, tcy = target.y + target.h / 2;
          if (Math.hypot(tcx - hz.x, tcy - hz.y) <= hz.radius + target.w * 0.45) {
            hz.hitIds.add(target.id);
            hitFighter(target, hz.x, 450);
            if (screenMode !== "battle") return;
            spawnParticles(hz.x, hz.y, 14, "#4cc9f0");
          }
        }
      } else if (hz.type === "moon_gravity") {
        // 月は重力・移動制限の視覚効果のみ。接触ダメージ判定は行わない。
      } else if (hz.type === "slime_pool") {
        for (const target of fighters) {
          if (target.id === hz.ownerId || target.hp <= 0) continue;
          const tcx = target.x + target.w / 2;
          const tbottom = target.y + target.h;
          if (Math.abs(tcx - hz.x) <= hz.radius && tbottom >= hz.y - 16 && tbottom <= hz.y + 34) {
            target.slowTimer = Math.max(target.slowTimer || 0, 0.2);
            if (Math.random() < 0.16) {
              spawnParticles(tcx, hz.y - 5, 1, hz.color);
            }
          }
        }
      } else if (hz.type === "reality_collapse") {
        // The gravity-well pull and detonation are handled above.
      } else {
        for (const target of fighters) {
          if (target.id === hz.ownerId) continue;
          const tcx = target.x + target.w / 2;
          const tbottom = target.y + target.h;
          if (Math.abs(tcx - hz.x) <= hz.radius && Math.abs(tbottom - hz.y) <= 26) {
            hitFighter(target, hz.x, 380);
            if (screenMode !== "battle") return;
          }
        }
      }
      if (hz.life <= 0) {
        hazardZones.splice(i, 1);
      }
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life -= dt;
      const progress = 1 - Math.max(0, sw.life / sw.maxLife);
      sw.radius = 12 + (sw.maxRadius - 12) * progress;

      for (const target of fighters) {
        if (target.id === sw.ownerId || sw.hitIds.has(target.id)) continue;
        if (target.teddyGuardTimer > 0) { spawnParticles(target.x + target.w/2, target.y+target.h/2, 5, "#c58a55"); sw.hitIds.add(target.id); continue; }
        const tcx = target.x + target.w / 2;
        const tcy = target.y + target.h / 2;
        const dist = Math.hypot(sw.x - tcx, sw.y - tcy);
        if (dist <= sw.radius + target.w * 0.55) {
          hitFighter(target, sw.x, sw.knockVx || 420, sw.chillDuration || 0);
          if (screenMode !== "battle") return;
          sw.hitIds.add(target.id);
        }
      }

      if (sw.life <= 0) {
        shockwaves.splice(i, 1);
      }
    }

    const f1 = fighters[0];
    const f2 = fighters[1];
    const overlapX = f1.x + f1.w > f2.x && f1.x < f2.x + f2.w;
    const overlapY = f1.y + f1.h > f2.y && f1.y < f2.y + f2.h;
    if (overlapX && overlapY) {
      if (f1.rollAttackTimer > 0 && !f1.rollAttackHitIds.has(f2.id)) {
        f1.rollAttackHitIds.add(f2.id);
        hitFighter(f2, f1.x + f1.w / 2, 560);
        if (f1.def.projectileStyle === "eight_ball" && !f1.rollAttackPassiveUsed) {
          f1.rollAttackTimer += f1.def.rollHitExtension || 0.12;
          f1.rollAttackPassiveUsed = true;
        }
        if (screenMode !== "battle") return;
      } else if (f2.rollAttackTimer > 0 && !f2.rollAttackHitIds.has(f1.id)) {
        f2.rollAttackHitIds.add(f1.id);
        hitFighter(f1, f2.x + f2.w / 2, 560);
        if (f2.def.projectileStyle === "eight_ball" && !f2.rollAttackPassiveUsed) {
          f2.rollAttackTimer += f2.def.rollHitExtension || 0.12;
          f2.rollAttackPassiveUsed = true;
        }
        if (screenMode !== "battle") return;
      } else if (f1.dashStrikeTimer > 0 && !f1.dashStrikeHitIds.has(f2.id)) {
        f1.dashStrikeHitIds.add(f2.id);
        hitFighter(f2, f1.x + f1.w / 2, 500);
        if (screenMode !== "battle") return;
      } else if (f2.dashStrikeTimer > 0 && !f2.dashStrikeHitIds.has(f1.id)) {
        f2.dashStrikeHitIds.add(f1.id);
        hitFighter(f1, f2.x + f2.w / 2, 500);
        if (screenMode !== "battle") return;
      } else {
        const f1Center = f1.x + f1.w / 2;
        const f2Center = f2.x + f2.w / 2;
        const pushDir = f1Center <= f2Center ? -1 : 1;
        const overlapDepth = Math.min(f1.x + f1.w, f2.x + f2.w) - Math.max(f1.x, f2.x);
        const sep = Math.max(1, overlapDepth * 0.5);
        f1.x += pushDir * sep;
        f2.x -= pushDir * sep;
      }
    }

    if (screenMode === "battle" && !suddenDeath) {
      matchTimer -= dt;
      if (matchTimer <= 0) {
        matchTimer = 0;
        handleTimeUp();
      }
    }
  }

  if (screenMode === "result" && koTimer > 0) {
    koTimer -= dt;
    const sdt = dt * 0.3;
    const platforms = getCurrentStage().platforms;
    for (const f of fighters) {
      stepFighter(
        f,
        { left: false, right: false, jumpPressed: false, pulseHeld: false, pulseReleased: false, specialPressed: false },
        sdt,
        platforms
      );
      if (!prefersReducedMotion && f.hp <= 0) f.koAngle += dt * 9;
    }
    if (koTimer <= 0) showResultOverlay();
  }

  for (let i = floatingPopups.length - 1; i >= 0; i--) {
    const fp = floatingPopups[i];
    fp.age = (fp.age || 0) + dt;
    if (!prefersReducedMotion) fp.y -= 38 * dt;
    fp.life -= dt;
    if (fp.life <= 0) floatingPopups.splice(i, 1);
  }

  for (let i = impactFlashes.length - 1; i >= 0; i--) {
    impactFlashes[i].life -= dt;
    if (impactFlashes[i].life <= 0) impactFlashes.splice(i, 1);
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= Math.max(0, 1 - dt * 1.1);
    pt.vy += (pt.gravity ?? 320) * dt;
    pt.rotation = (pt.rotation || 0) + (pt.spin || 0) * dt;
    pt.life -= dt;
    if (pt.life <= 0) particles.splice(i, 1);
  }

  if (screenMode === "battle" || (screenMode === "result" && koTimer > 0)) {
    updateHud();
  }
}

const stageDecor = {};
function seededRandom(seed) {
  let st = seed;
  return () => {
    st = (st * 16807) % 2147483647;
    return (st - 1) / 2147483646;
  };
}

function getDecor(idx) {
  if (stageDecor[idx]) return stageDecor[idx];
  const rnd = seededRandom(1234 + idx * 977);
  const buildings = [];
  let x = -10;
  while (x < VIEW_WIDTH) {
    const w = 40 + rnd() * 70;
    const h = 70 + rnd() * (idx === 1 ? 270 : idx === 2 ? 90 : 150);
    const wins = [];
    for (let wy = GROUND_Y - h + 10; wy < GROUND_Y - 10; wy += 16) {
      for (let wx = x + 6; wx < x + w - 10; wx += 14) {
        if (rnd() < 0.22) wins.push([wx, wy, rnd() * 6.28]);
      }
    }
    buildings.push({ x, w, h, wins });
    x += w + rnd() * 10;
  }
  const orbs = [];
  for (let i = 0; i < 34; i++) {
    orbs.push({ x: rnd() * VIEW_WIDTH, y: rnd() * GROUND_Y, r: 1 + rnd() * 2.6, sp: 6 + rnd() * 18, ph: rnd() * 6.28, amp: 6 + rnd() * 14 });
  }
  const moons = [{ x: 770, y: 96 }, { x: 190, y: 86 }, { x: 480, y: 120 }, { x: 800, y: 110 }];
  stageDecor[idx] = { buildings, orbs, moon: moons[idx % moons.length] };
  return stageDecor[idx];
}

function drawArena() {
  const stage = getCurrentStage();
  drawThemedBackdrop(ctx, stage, timeElapsed);
  drawParallaxDepth(ctx, stage, timeElapsed);

  for (const p of stage.platforms) {
    if (p.type === "floor") {
      const floorGrad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
      floorGrad.addColorStop(0, stage.floorTop || "#394454");
      floorGrad.addColorStop(1, stage.floorBottom || stage.floorFill || "#17202c");
      ctx.fillStyle = floorGrad;
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = stage.floorAccent;
      ctx.fillRect(p.x, p.y, p.w, 5);
      ctx.globalAlpha = 0.26;
      ctx.fillRect(p.x, p.y + 5, p.w, 2);
      ctx.globalAlpha = 1;

      if (stage.theme === "factory" || stage.theme === "construction") {
        ctx.save();
        ctx.beginPath();
        ctx.rect(p.x, p.y + 8, p.w, Math.max(0, p.h - 8));
        ctx.clip();
        ctx.strokeStyle = "rgba(255,196,82,0.22)";
        ctx.lineWidth = 8;
        for (let x = p.x - 30; x < p.x + p.w + 40; x += 54) {
          ctx.beginPath();
          ctx.moveTo(x, p.y + 12);
          ctx.lineTo(x + 30, p.y + 42);
          ctx.stroke();
        }
        ctx.restore();
      } else if (stage.theme === "castle") {
        ctx.strokeStyle = "rgba(222,216,202,0.12)";
        ctx.lineWidth = 1;
        for (let x = 0; x < p.w; x += 78) {
          ctx.beginPath(); ctx.moveTo(x, p.y + 9); ctx.lineTo(x + 24, p.y + p.h); ctx.stroke();
        }
      } else if (stage.theme === "campsite") {
        ctx.strokeStyle = "rgba(181,214,149,0.16)";
        ctx.lineWidth = 2;
        for (let x = p.x + 18; x < p.x + p.w; x += 72) {
          ctx.beginPath(); ctx.moveTo(x, p.y + 13); ctx.lineTo(x + 18, p.y + 22); ctx.stroke();
        }
      }
    } else if (p.type === "wall") {
      ctx.fillStyle = stage.wallFill || "#1f1447";
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.w, p.h, 5);
      ctx.fill();
      ctx.strokeStyle = stage.wallAccent || stage.floorAccent;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = stage.wallAccent || stage.floorAccent;
      ctx.globalAlpha = 0.62;
      if (stage.theme === "construction" || stage.theme === "factory") {
        for (let y = p.y + 8; y < p.y + p.h - 4; y += 18) {
          ctx.fillRect(p.x + 3, y, Math.max(2,p.w - 6), 3);
        }
      } else {
        ctx.fillRect(p.x + p.w / 2 - 2, p.y + 8, 4, Math.max(8, p.h - 16));
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = stage.shelfFill;
      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.w, p.h, stage.theme === "campsite" ? 8 : 5);
      ctx.fill();
      ctx.strokeStyle = stage.shelfAccent;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = stage.shelfAccent;
      ctx.fillRect(p.x + 4, p.y + 2, Math.max(0,p.w - 8), 4);

      if (stage.theme === "factory" || stage.theme === "construction") {
        ctx.fillStyle = "rgba(255,205,91,0.72)";
        for (let x = p.x + 10; x < p.x + p.w - 12; x += 32) {
          ctx.fillRect(x, p.y + p.h - 4, 14, 2);
        }
      } else if (stage.theme === "castle") {
        ctx.fillStyle = "rgba(238,224,199,0.23)";
        for (let x = p.x + 34; x < p.x + p.w - 10; x += 54) {
          ctx.fillRect(x, p.y + 8, 1, Math.max(2,p.h - 9));
        }
      } else if (stage.theme === "campsite") {
        ctx.fillStyle = "rgba(204,228,164,0.38)";
        ctx.fillRect(p.x + 12, p.y + 7, Math.max(0,p.w - 24), 2);
      }
    }
  }

  drawArenaForeground(ctx, stage, timeElapsed);

  const vignette = ctx.createRadialGradient(
    VIEW_WIDTH / 2, VIEW_HEIGHT / 2, VIEW_HEIGHT * 0.45,
    VIEW_WIDTH / 2, VIEW_HEIGHT / 2, VIEW_WIDTH * 0.62
  );
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.26)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
}

function drawFieldItems() {
  for (const it of fieldItems) {
    const blink = it.life < 2.5 && Math.floor(it.life * 10) % 2 === 0;
    if (blink) continue;
    const pulse = 1 + Math.sin(it.age * 7) * 0.1;
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.scale(pulse, pulse);

    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 26);
    glow.addColorStop(0, it.color);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.strokeStyle = it.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = '24px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(it.emoji, 0, 1);
    ctx.restore();
  }
}

function groundYBelow(f) {
  const stage = getCurrentStage();
  const fx = f.x + f.w / 2;
  let best = GROUND_Y;
  for (const p of stage.platforms) {
    if (p.type === "wall") continue;
    if (fx >= p.x && fx <= p.x + p.w && p.y >= f.y + f.h - 6 && p.y < best) best = p.y;
  }
  return best;
}

function drawOverlayBanners() {
  const bannerText = (txt, scale, alpha, color) => {
    ctx.save();
    ctx.translate(VIEW_WIDTH / 2, VIEW_HEIGHT / 2 - 30);
    if (!prefersReducedMotion) ctx.scale(scale, scale);
    ctx.globalAlpha = prefersReducedMotion ? 1 : Math.max(0, Math.min(1, alpha));
    ctx.font = '900 96px "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 12;
    ctx.strokeStyle = "#0b0918";
    ctx.strokeText(txt, 0, 0);
    ctx.fillStyle = color;
    ctx.fillText(txt, 0, 0);
    ctx.restore();
  };
  if (screenMode === "battle" && countdownTimer > 0) {
    const n = Math.ceil(countdownTimer);
    const t = 1 - (countdownTimer - (n - 1));
    bannerText(String(n), 1.7 - 0.7 * Math.min(1, t * 4), 1 - Math.max(0, (t - 0.75) / 0.25), "#ffd166");
  } else if (screenMode === "battle" && fightBannerTimer > 0) {
    const t = 1 - fightBannerTimer / 0.9;
    bannerText("FIGHT!", 1.5 - 0.5 * Math.min(1, t * 5), fightBannerTimer < 0.25 ? fightBannerTimer / 0.25 : 1, "#72efdd");
  } else if (screenMode === "result" && koTimer > 0) {
    const timeout = resultInfo?.reason === "time";
    const duration = timeout ? 0.7 : 1.15;
    bannerText(resultBannerText, 1.22 - 0.22 * Math.min(1, (duration - koTimer) * 5), 1, timeout ? "#ffd166" : "#ff96ac");
  }
}

const CHARACTER_AURA_COLORS = {
  "🤩": "#ffd166", "🤪": "#c77dff", "🥴": "#4cc9f0", "😎": "#72efdd",
  "🫨": "#ff70a6", "🫪": "#b7a0ff", "🤯": "#ff9f1c", "🤠": "#ffd166", "🤡": "#ff5c8a",
  "🤑": "#ffd166", "🗺️": "#f4c95d", "💩": "#b08968", "💀": "#c4b5fd",
  "🫠": "#8dff7a", "🫥": "#9bf6ff", "🥶": "#70e4ff", "🈁": "#4cc9f0",
  "🪬": "#4cc9f0", "🤖": "#a7b6ff", "🥳": "#ffd166", "👾": "#c77dff",
  "😇": "#fff1a8", "😈": "#ff5c8a", "🤕": "#fff1d0", "👽": "#7dff5a"
};

function getCharacterAuraColor(fighter) {
  return CHARACTER_AURA_COLORS[fighter.emoji] || fighter.def.projectileColorOverride || fighter.accentColor;
}

// 🤺の斬撃軌跡。描画と攻撃判定が同じ二次ベジェ曲線を参照する。
function getSwordSlashPoint(progress) {
  // 剣の円弧を滑らかに加速・減速させる。
  const raw = Math.max(0, Math.min(1, progress));
  const t = raw * raw * (3 - 2 * raw);
  const angle = (-140 + 180 * t) * Math.PI / 180;
  const radius = 56;
  const x = 54 + Math.cos(angle) * radius;
  const y = Math.sin(angle) * radius;
  return { x: x * 0.875, y: y * 0.875 };
}


// Prism-guard visual shared by defensive abilities. Canvas-only and intentionally lightweight.
function drawPrismaticGuard(targetCtx, x, y, radius, elapsed, alpha = 1, mode = "full", facing = 1, pieces = 7) {
  targetCtx.save();
  targetCtx.translate(x, y);
  targetCtx.globalAlpha *= alpha;
  const pulse = 0.5 + 0.5 * Math.sin(elapsed * 7.5);
  const color = "#73e3ff";
  const white = "#e9fbff";
  targetCtx.lineCap = "round";
  targetCtx.lineJoin = "round";

  // Soft luminous boundary and a thin inner refraction ring.
  targetCtx.shadowColor = color;
  targetCtx.shadowBlur = 10 + pulse * 5;
  targetCtx.strokeStyle = "rgba(115,227,255,0.72)";
  targetCtx.lineWidth = 1.8;
  targetCtx.beginPath();
  if (mode === "front") {
    const start = facing > 0 ? -Math.PI * 0.38 : Math.PI * 0.62;
    const end = facing > 0 ? Math.PI * 0.38 : Math.PI * 1.38;
    targetCtx.arc(0, 0, radius, start, end);
  } else {
    targetCtx.arc(0, 0, radius, 0, Math.PI * 2);
  }
  targetCtx.stroke();
  targetCtx.shadowBlur = 0;
  targetCtx.strokeStyle = "rgba(233,251,255,0.32)";
  targetCtx.lineWidth = 1;
  targetCtx.beginPath();
  targetCtx.arc(0, 0, radius - 5, 0, Math.PI * 2);
  targetCtx.stroke();

  const count = mode === "front" ? 5 : pieces;
  const startAngle = mode === "front"
    ? (facing > 0 ? -Math.PI * 0.38 : Math.PI * 0.62)
    : -Math.PI / 2;
  const span = mode === "front" ? Math.PI * 1.36 : Math.PI * 2;
  for (let i = 0; i < count; i++) {
    const angle = startAngle + span * (i + 0.5) / count;
    const wobble = Math.sin(elapsed * 5 + i * 1.7) * 1.6;
    const r = radius + wobble;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    const tangentX = -Math.sin(angle);
    const tangentY = Math.cos(angle);
    const halfW = mode === "front" ? 8.5 : 8;
    const halfH = mode === "front" ? 13 : 12;
    const tipX = px + Math.cos(angle) * halfH;
    const tipY = py + Math.sin(angle) * halfH;
    const backX = px - Math.cos(angle) * halfH;
    const backY = py - Math.sin(angle) * halfH;
    targetCtx.beginPath();
    targetCtx.moveTo(tipX, tipY);
    targetCtx.lineTo(px + tangentX * halfW, py + tangentY * halfW);
    targetCtx.lineTo(backX, backY);
    targetCtx.lineTo(px - tangentX * halfW, py - tangentY * halfW);
    targetCtx.closePath();
    targetCtx.fillStyle = i % 2
      ? "rgba(115,227,255,0.25)"
      : "rgba(220,249,255,0.36)";
    targetCtx.strokeStyle = i % 2 ? color : white;
    targetCtx.lineWidth = 1.35;
    targetCtx.shadowColor = color;
    targetCtx.shadowBlur = 5 + pulse * 4;
    targetCtx.fill();
    targetCtx.stroke();
    targetCtx.shadowBlur = 0;

    // Faceted crystal spine.
    targetCtx.beginPath();
    targetCtx.moveTo(px, py);
    targetCtx.lineTo(tipX, tipY);
    targetCtx.lineTo(px + tangentX * halfW, py + tangentY * halfW);
    targetCtx.strokeStyle = "rgba(255,255,255,0.72)";
    targetCtx.lineWidth = 0.9;
    targetCtx.stroke();
  }
  targetCtx.restore();
}

function drawCombatCues() {
  for (const f of fighters) {
    const x = f.x + f.w / 2;
    const y = f.y + f.h / 2;
    const hit = (f.hitCueUntil || 0) - timeElapsed;
    const attack = f.attackCue;
    const showHit = hit > 0 || (f.hp <= 0 && koTimer > 0);
    const showAttack = attack && attack.until > timeElapsed && f.hp > 0 && f.stealthTimer <= 0;
    if (!showHit && !showAttack) continue;
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    if (showHit) {
      const ko = f.hp <= 0;
      // Static bracket silhouette remains readable with motion disabled.
      const r = ko ? 30 : 24;
      ctx.globalAlpha = prefersReducedMotion || ko ? 0.95 : Math.min(1, hit / 0.1);
      ctx.beginPath();
      for (const side of [-1, 1]) {
        ctx.moveTo(x + side * (r - 9), y - r);
        ctx.lineTo(x + side * r, y - r);
        ctx.lineTo(x + side * r, y - r + 10);
        ctx.moveTo(x + side * r, y + r - 10);
        ctx.lineTo(x + side * r, y + r);
        ctx.lineTo(x + side * (r - 9), y + r);
      }
      ctx.strokeStyle = "#17111d";
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.strokeStyle = ko ? "#ffd8e1" : "#ff96ac";
      ctx.lineWidth = 3;
      ctx.stroke();
    } else {
      const remaining = (attack.until - timeElapsed) / 0.18;
      const spacing = prefersReducedMotion ? 0 : (1 - remaining) * 14;
      const tip = x + attack.facing * (52 + spacing);
      const back = tip - attack.facing * 13;
      ctx.globalAlpha = prefersReducedMotion ? 0.95 : Math.min(1, remaining * 2.5);
      ctx.beginPath();
      ctx.moveTo(back, y - 13);
      ctx.lineTo(tip, y);
      ctx.lineTo(back, y + 13);
      ctx.strokeStyle = "#17111d";
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.strokeStyle = attack.charged ? "#ffe09a" : f.accentColor;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawFighters() {
  // 急降下の着地点表示に使う現在ステージの足場一覧。
  const platforms = getCurrentStage().platforms;
  for (const f of fighters) {
    if (f.meteorSlamActive) {
      const markerX = f.x + f.w / 2;
      const landingPlatform = platforms
        .filter((p) => f.x + f.w - 6 > p.x && f.x + 6 < p.x + p.w && p.y >= f.y + f.h - 2)
        .sort((a, b) => a.y - b.y)[0];
      const markerY = (landingPlatform ? landingPlatform.y : GROUND_Y) - 2;
      const pulse = 1 + Math.sin(timeElapsed * 18) * 0.08;
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = "#c77dff";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(markerX, f.y + f.h);
      ctx.lineTo(markerX, markerY - 9);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.translate(markerX, markerY);
      ctx.scale(pulse, 0.62);
      ctx.beginPath();
      ctx.ellipse(0, 0, 30, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-10, -2);
      ctx.lineTo(0, -8);
      ctx.lineTo(10, -2);
      ctx.stroke();
      ctx.restore();
    }

    if (f.mindControlTimer > 0) {
      const cx = f.x + f.w / 2;
      const topY = f.y - 48;
      ctx.save();
      ctx.globalAlpha = Math.min(0.9, f.mindControlTimer / 0.35);
      ctx.fillStyle = "rgba(125,255,90,0.14)";
      ctx.strokeStyle = "rgba(125,255,90,0.72)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 36, topY - 8);
      ctx.lineTo(cx + 36, topY - 8);
      ctx.lineTo(cx + 20, f.y + 8);
      ctx.lineTo(cx - 20, f.y + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.font = '28px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🛸", cx, topY - 12);
      ctx.restore();
    }
    if (f.warpBeacon) {
      const pulse = 1 + Math.sin(timeElapsed * 10) * 0.12;
      ctx.save();
      ctx.translate(f.warpBeacon.x, f.warpBeacon.y);
      ctx.scale(pulse, pulse);
      ctx.strokeStyle = "#4cc9f0";
      ctx.fillStyle = "rgba(76, 201, 240, 0.2)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = '20px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🈁", 0, 0);
      ctx.restore();
    }

    if (f.atlasPin) {
      const pulse = 1 + Math.sin(timeElapsed * 12) * 0.14;
      ctx.save();
      ctx.translate(f.atlasPin.x, f.atlasPin.y);
      ctx.strokeStyle = "rgba(255, 209, 102, 0.45)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.scale(pulse, pulse);
      ctx.font = '24px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("📍", 0, -2);
      ctx.restore();
    }

    if (!prefersReducedMotion && f.invincibleTimer > 0 && f.starTimer <= 0 && Math.floor(f.invincibleTimer * 18) % 2 === 0) {
      continue;
    }
    {
      const gy = groundYBelow(f);
      const dist = Math.max(0, gy - (f.y + f.h));
      const k = Math.max(0.35, 1 - dist / 320);
      ctx.save();
      ctx.globalAlpha = (f.stealthTimer > 0 ? 0.08 : 0.38) * k;
      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.ellipse(f.x + f.w / 2, gy + 1, 17 * k, 4.5 * k, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const cx = f.x + f.w / 2;
    const cy = f.y + f.h / 2;
    const bob = f.onGround && Math.abs(f.vx) > 10 ? Math.abs(Math.sin(f.animTime)) * -4 : 0;

    ctx.save();
    if (f.stealthTimer > 0) {
      ctx.globalAlpha = 0.16;
    }
    const jitterX = !prefersReducedMotion && f.mindChargeTimer > 0 ? (Math.random() - 0.5) * 6 : 0;
    const jitterY = !prefersReducedMotion && f.mindChargeTimer > 0 ? (Math.random() - 0.5) * 6 : 0;
    ctx.translate(cx + jitterX, cy + bob + jitterY);
    if (f.hp <= 0) {
      ctx.rotate(f.koAngle || 0);
    } else {
      ctx.save();
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(11,9,24,0.9)";
      ctx.strokeText(f.label, 0, -34);
      ctx.fillStyle = f.accentColor;
      ctx.fillText(f.label, 0, -34);
      ctx.beginPath();
      ctx.moveTo(-4, -27);
      ctx.lineTo(4, -27);
      ctx.lineTo(0, -22);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (f.starTimer > 0) {
      const hue = (timeElapsed * 420) % 360;
      ctx.save();
      ctx.strokeStyle = `hsl(${hue}, 95%, 65%)`;
      ctx.fillStyle = `hsla(${hue}, 95%, 65%, 0.18)`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 29, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (f.orbitTimer > 0) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 159, 28, 0.28)";
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let k = 0; k < 2; k++) {
        const ang = timeElapsed * 8.5 + k * Math.PI;
        const ox = Math.cos(ang) * 44;
        const oy = Math.sin(ang) * 44;
        ctx.fillStyle = "#ff5c8a";
        ctx.beginPath();
        ctx.arc(ox, oy, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.arc(ox, oy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (f.bandageChangeTimer > 0) {
      const ratio = 1 - f.bandageChangeTimer / (f.def.bandageChangeDuration || 2.4);
      ctx.save();
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();
      ctx.font = '22px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🩹", 0, -34);
      ctx.restore();
    }

    if (f.mindChargeTimer > 0) {
      const ratio = 1 - f.mindChargeTimer / (f.mindChargeMax || 0.45);
      const maxR = f.def.explosionRadius || 155;
      ctx.save();
      ctx.strokeStyle = "rgba(255, 92, 138, 0.48)";
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, maxR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(255, 92, 138, 0.16)";
      ctx.beginPath();
      ctx.arc(0, 0, maxR * ratio, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 26 + ratio * 16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();
      ctx.restore();
    }

    if (f.emoji === "😇") {
      ctx.strokeStyle = "rgba(255, 209, 102, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -24, 13, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (f.emoji === "😈" || f.emoji === "🤯") {
      ctx.strokeStyle = "rgba(255, 92, 138, 0.5)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 23, 0, Math.PI * 2);
      ctx.stroke();
    } else if (f.emoji === "🥶") {
      ctx.strokeStyle = "rgba(112, 228, 255, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 23, 0, Math.PI * 2);
      ctx.stroke();
    } else if (f.emoji === "🤑" || f.emoji === "🗺️") {
      ctx.strokeStyle = "rgba(255, 209, 102, 0.5)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 23, 0, Math.PI * 2);
      ctx.stroke();
    } else if (f.emoji === "💩") {
      ctx.strokeStyle = "rgba(176, 137, 104, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 23, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (f.chillTimer > 0) {
      ctx.save();
      ctx.strokeStyle = "#70e4ff";
      ctx.fillStyle = "rgba(112, 228, 255, 0.18)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-20, -22, 40, 44, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.strokeStyle = f.accentColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, f.h / 2 - 2 - bob, 18, 6, 0, 0, Math.PI * 2);
    ctx.stroke();

    const auraColor = getCharacterAuraColor(f);
    const auraPulse = 1 + Math.sin(timeElapsed * 5.5 + (f.id === "p2" ? 1.2 : 0)) * 0.04;
    const auraPower = (f.isChargingPulse || isSpecialActive(f) || f.starTimer > 0) ? 1 : 0.48;
    ctx.save();
    ctx.globalAlpha = 0.075 * auraPower;
    ctx.fillStyle = auraColor;
    ctx.beginPath();
    ctx.arc(0, 2, 34 * auraPulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.28 * auraPower;
    ctx.strokeStyle = auraColor;
    ctx.lineWidth = f.isChargingPulse ? 2 : 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 29 + Math.sin(timeElapsed * 4 + f.x * 0.02) * 2, 0, Math.PI * 2);
    ctx.stroke();
    const moteAngle = timeElapsed * 2.2 + (f.id === "p2" ? 0.6 : 0);
    ctx.globalAlpha = 0.42 * auraPower;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(Math.cos(moteAngle) * 34, Math.sin(moteAngle) * 17, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (f.isChargingPulse) {
      const chargeRatio = Math.min(1, f.pulseChargeTime / MAX_CHARGE_TIME);
      const isMax = chargeRatio >= 0.99;
      ctx.save();
      ctx.strokeStyle = isMax ? "#ffd166" : f.accentColor;
      ctx.lineWidth = isMax ? 3.5 : 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * chargeRatio);
      ctx.stroke();

      const estLife = getChargedPulseRangeLife(
        f.def,
        chargeRatio,
        f.gear.pulseRangeMultiplier || 1
      );
      const previewSpeed = f.def.pulseSpeed * (f.gear.pulseSpeedMultiplier || 1);
      const previewVy = f.def.projectileStyle === "bounce_ball"
        ? -320 - chargeRatio * 120
        : f.def.projectileStyle === "poop_bomb"
          ? -210 - chargeRatio * 95
          : f.def.projectileStyle === "slime_drop"
            ? -195 - chargeRatio * 75
            : 0;
      const previewVx = f.facing * previewSpeed;
      const previewLength = Math.min(260, Math.hypot(previewVx, previewVy) * estLife * 0.45);
      const previewAngle = Math.atan2(previewVy, previewVx);
      const lineEndX = f.facing * 20 + Math.cos(previewAngle) * previewLength;
      const lineEndY = Math.sin(previewAngle) * previewLength;
      ctx.globalAlpha = 0.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(f.facing * 20, 0);
      ctx.lineTo(lineEndX, lineEndY);
      ctx.stroke();
      // Small arrowhead indicates the actual initial launch direction.
      ctx.setLineDash([]);
      ctx.translate(lineEndX, lineEndY);
      ctx.rotate(previewAngle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-8, -4);
      ctx.lineTo(-8, 4);
      ctx.closePath();
      ctx.fillStyle = isMax ? "#ffd166" : f.accentColor;
      ctx.fill();
      ctx.restore();
    }

    const arrowX = f.facing * 26;
    ctx.save();
    ctx.translate(arrowX, 0);
    ctx.scale(f.facing, 1);
    ctx.fillStyle = f.accentColor;
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(-4, -5.5);
    ctx.lineTo(-4, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (f.barrierTimer > 0) {
      const barrierFade = Math.min(1, f.barrierTimer / 0.18);
      drawPrismaticGuard(ctx, 0, 0, 31, timeElapsed, 0.96 * barrierFade, "full", f.facing, 7);
    }
    if (f.counterTimer > 0 || f.counterFlashTimer > 0) {
      const parryFade = f.counterFlashTimer > 0 ? 1 : Math.min(1, f.counterTimer / 0.12);
      drawPrismaticGuard(ctx, f.facing * 3, -1, 39, timeElapsed, 0.98 * parryFade, "front", f.facing, 5);
    }

    const launchFxRemaining = f.emoji === "🫪" ? Math.max(0, (f.insaneLaunchFxUntil || 0) - timeElapsed) : 0;
    if (launchFxRemaining > 0) {
      const launchProgress = 1 - launchFxRemaining / 0.2;
      ctx.save();
      ctx.globalAlpha = (launchFxRemaining / 0.2) * 0.72;
      ctx.strokeStyle = "#c9a8ff";
      ctx.lineCap = "round";
      for (let n = 0; n < 4; n++) {
        const y = (n - 1.5) * 8;
        ctx.lineWidth = 2.5 - n * 0.3;
        ctx.beginPath();
        ctx.moveTo(-f.insaneLaunchFxFacing * (18 + launchProgress * 22), y);
        ctx.lineTo(-f.insaneLaunchFxFacing * (44 + launchProgress * 30), y * 1.35);
        ctx.stroke();
      }
      if (insaneEmojiImage.complete && insaneEmojiImage.naturalWidth > 0) {
        ctx.globalAlpha = (launchFxRemaining / 0.2) * 0.36;
        const ghostX = f.insaneLaunchFxFacing * (18 + launchProgress * 18);
        ctx.drawImage(insaneEmojiImage, ghostX - 19, -19, 38, 38);
      }
      ctx.restore();
    }
    const chargeScale = f.mindChargeTimer > 0 ? 1 + (1 - f.mindChargeTimer / (f.mindChargeMax || 0.45)) * 0.35 : 1;
    ctx.scale(f.squashX * chargeScale, f.squashY * chargeScale);
    if (f.rollAttackTimer > 0) ctx.rotate(f.rollAngle);
    ctx.font = '34px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    if (f.emoji === "🤺") {
      ctx.save();
      // 🤺 glyph faces opposite to the game's facing value.
      ctx.scale(-f.facing, 1);
      ctx.font = '38px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      // The custom sword branch also needs to draw the character itself.
      ctx.fillText("🤺", 0, 0);
      if (f.counterTimer > 0 || f.counterFlashTimer > 0) {
        ctx.globalAlpha = f.counterFlashTimer > 0 ? 1 : 0.95;
        if (f.counterFlashTimer > 0) ctx.fillText("✨", 32, -18);
      } else if (f.swordAttackTimer > 0) {
        const age = f.swordAttackAge;
        const rawProgress = Math.max(0, Math.min(1, (age - 0.015) / 0.155));
        const fadeIn = Math.min(1, age / 0.025);
        const fadeOut = Math.max(0, Math.min(1, (0.24 - age) / 0.075));
        const trailAlpha = fadeIn * fadeOut;
        ctx.save();
        // 攻撃開始時の向きを固定。残像は刀身の移動軌道をなぞる。
        ctx.scale(-((f.swordAttackFacing || f.facing) / f.facing), 1);
        ctx.scale(1.75, 1.75);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        const samples = Math.max(3, Math.ceil(rawProgress * 42));
        const points = [];
        for (let i = 0; i <= samples; i++) {
          const u = i / samples * rawProgress;
          const point = getSwordSlashPoint(u);
          points.push({ x: point.x / 1.75, y: point.y / 1.75, u });
        }
        if (points.length > 1) {
          // 武器の軌跡を、幅のある残像・色付きの刀光・白い刃芯の三層で描く。
          // 各区間を個別に描いて、斬り始め側から自然に薄くなる残像を作る。
          const drawTrailLayer = (width, color, alpha, blur, offset = 0) => {
            ctx.strokeStyle = color;
            ctx.shadowColor = color;
            ctx.shadowBlur = blur;
            for (let i = 1; i < points.length; i++) {
              const a = points[i - 1];
              const b = points[i];
              const mid = (a.u + b.u) * 0.5;
              const prev = points[Math.max(0, i - 2)];
              const next = points[Math.min(points.length - 1, i + 1)];
              const dx = next.x - prev.x;
              const dy = next.y - prev.y;
              const len = Math.hypot(dx, dy) || 1;
              const nx = -dy / len;
              const ny = dx / len;
              const taper = Math.pow(Math.max(0, Math.sin(Math.PI * mid)), 0.72);
              const progressFade = 0.18 + 0.82 * Math.pow(i / (points.length - 1), 1.35);
              ctx.globalAlpha = alpha * trailAlpha * progressFade;
              ctx.lineWidth = Math.max(0.45, width * taper);
              ctx.beginPath();
              ctx.moveTo(a.x + nx * offset, a.y + ny * offset);
              ctx.lineTo(b.x + nx * offset, b.y + ny * offset);
              ctx.stroke();
            }
          };
          drawTrailLayer(19, "#d8f8ff", 0.34, 16);
          drawTrailLayer(11, "#68dfff", 0.68, 9);
          drawTrailLayer(5.2, "#f5fdff", 0.94, 4);
          drawTrailLayer(2, "#ffffff", 0.98, 1.5);
          // 薄い平行残像を少しだけ残し、刀が高速で振られた印象を強める。
          drawTrailLayer(5.5, "#8eeaff", 0.16, 5, -3.2);
          drawTrailLayer(3.5, "#c4f5ff", 0.11, 3, 4.4);
        }
        ctx.restore();
      } else {
        // 待機中は剣を表示しない。
      }
      ctx.restore();
    } else {
      ctx.save();
      ctx.scale(f.facing, 1);
      if (f.emoji === "🫪" && insaneEmojiImage.complete && insaneEmojiImage.naturalWidth > 0) {
        ctx.drawImage(insaneEmojiImage, -22, -22, 44, 44);
      } else {
        ctx.fillText(f.emoji, 0, 0);
      }
      ctx.restore();
    }

    if (f.starCannon && f.starCannon.visualTimer > 0) {
      const pulse = 1 + Math.sin(timeElapsed * 24) * 0.07;
      ctx.save();
      ctx.translate(0, -f.h / 2 - 26);
      ctx.scale(pulse, pulse);
      ctx.globalAlpha = Math.min(1, f.starCannon.visualTimer / 0.12);
      ctx.fillStyle = "rgba(255,209,102,0.16)";
      ctx.strokeStyle = "rgba(255,209,102,0.72)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = '44px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(255,209,102,0.5)";
      ctx.shadowBlur = 8;
      ctx.fillText("⭐", 0, 0);
      ctx.restore();
    }

    if (f.pulseTimer > 0) {
      if (f.def.projectileStyle === "alien_laser") {
        ctx.font = '24px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🔫", f.facing * 24, 0);
      } else if (f.def.projectileStyle === "bullet") {
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.arc(f.facing * 24, 0, 7, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = f.def.projectileColorOverride || f.accentColor;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(f.facing * 18, 0, 24, f.facing > 0 ? -0.8 : Math.PI - 0.8, f.facing > 0 ? 0.8 : Math.PI + 0.8);
        ctx.stroke();
      }
    }

    ctx.restore();
  }
}

function drawPulsesAndParticles() {
  for (const f of fighters) {
    if (!f.webAnchor) continue;
    ctx.save();
    ctx.strokeStyle = f.accentColor;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.setLineDash([7, 4]);
    ctx.beginPath();
    ctx.moveTo(f.x + f.w / 2, f.y + f.h / 2);
    ctx.quadraticCurveTo(
      (f.x + f.w / 2 + f.webAnchor.x) / 2,
      (f.y + f.h / 2 + f.webAnchor.y) / 2 - 18,
      f.webAnchor.x, f.webAnchor.y
    );
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  for (const sm of slotMachines) {
    const shakeX = (Math.random() - 0.5) * 6;
    const pulseScale = 1.05 + Math.sin(timeElapsed * 42) * 0.14;
    ctx.save();
    ctx.translate(sm.x + shakeX, sm.y);
    ctx.scale(pulseScale, pulseScale);
    ctx.font = '30px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🎰", 0, 0);
    ctx.restore();
  }

  for (const ufo of ufoDrones) {
    ctx.save();
    ctx.translate(ufo.x, ufo.y);
    ctx.strokeStyle = "rgba(181, 23, 158, 0.45)";
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(0, 70);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '30px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🛸", 0, 0);
    ctx.restore();
  }

  for (const hz of hazardZones) {
    const alpha = Math.min(1, hz.life / 0.35);
    ctx.save();
    ctx.globalAlpha = alpha * 0.88;
    if (hz.type === "reality_collapse") {
      const progress = 1 - Math.max(0, hz.life / hz.maxLife);
      const pulse = 1 + Math.sin(timeElapsed * 18) * 0.035;
      const coreRadius = 27 + Math.sin(timeElapsed * 9) * 2;
      const fieldFade = Math.min(1, hz.life / 0.22);
      ctx.globalAlpha = alpha * 0.34;
      const fieldGlow = ctx.createRadialGradient(hz.x, hz.y, coreRadius, hz.x, hz.y, hz.radius * pulse);
      fieldGlow.addColorStop(0, "rgba(12,7,24,0.92)");
      fieldGlow.addColorStop(0.42, "rgba(48,25,75,0.34)");
      fieldGlow.addColorStop(1, "rgba(183,160,255,0)");
      ctx.fillStyle = fieldGlow;
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, hz.radius * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(hz.x, hz.y);
      ctx.rotate(timeElapsed * 2.8);
      ctx.globalAlpha = alpha * 0.92;
      ctx.strokeStyle = "#c9a8ff";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.ellipse(0, 0, hz.radius * 0.62, hz.radius * 0.19, -0.12, Math.PI, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.82)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, hz.radius * 0.72, hz.radius * 0.22, -0.12, Math.PI * 1.05, Math.PI * 1.88);
      ctx.stroke();
      ctx.rotate(-timeElapsed * 5.2);
      ctx.globalAlpha = alpha * 0.58;
      ctx.strokeStyle = "#8e5bda";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, hz.radius * 0.84, hz.radius * 0.25, 0.08, 0.08, Math.PI * 1.94);
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = alpha * fieldFade;
      const blackCore = ctx.createRadialGradient(hz.x - 9, hz.y - 11, 2, hz.x, hz.y, coreRadius * 1.35);
      blackCore.addColorStop(0, "#292033");
      blackCore.addColorStop(0.58, "#08060d");
      blackCore.addColorStop(1, "#000000");
      ctx.fillStyle = blackCore;
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, coreRadius * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(222,205,255,0.72)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, coreRadius * 1.12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = alpha * 0.8;
      for (let n = 0; n < 12; n++) {
        const angle = timeElapsed * (3.5 + n % 3) + n * Math.PI * 2 / 12;
        const orbit = hz.radius * (0.32 + ((n * 7) % 9) / 16) * (1 - progress * 0.16);
        const px = hz.x + Math.cos(angle) * orbit;
        const py = hz.y + Math.sin(angle) * orbit * 0.32;
        ctx.fillStyle = n % 3 === 0 ? "#ffffff" : "#c9a8ff";
        ctx.beginPath();
        ctx.arc(px, py, n % 3 === 0 ? 2.5 : 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = alpha * 0.5;
      ctx.strokeStyle = "rgba(183,160,255,0.72)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 8]);
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, hz.radius * (0.94 - progress * 0.12), -timeElapsed * 2.1, Math.PI * 1.7 - timeElapsed * 2.1);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (hz.type === "moon_gravity") {
      ctx.globalAlpha = alpha;
      ctx.font = '68px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🌕", hz.x, hz.y);
      ctx.strokeStyle = "rgba(232,230,255,0.25)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(hz.x, hz.y + 20, 170, 38, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (hz.type === "snowman_minion") {
      ctx.font = '28px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("⛄", hz.x, hz.y);
    } else if (hz.type === "mystic_orb") {
      const pulseR = hz.radius + Math.sin(timeElapsed * 10) * 3;
      ctx.fillStyle = "rgba(76, 201, 240, 0.22)";
      ctx.strokeStyle = "#4cc9f0";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(hz.x, hz.y, pulseR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = '24px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🪬", hz.x, hz.y);
    } else {
      ctx.fillStyle = hz.type === "slime_pool" ? "rgba(141, 255, 122, 0.24)" : "rgba(255, 209, 102, 0.28)";
      ctx.strokeStyle = hz.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(hz.x, hz.y - 3, hz.radius, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  for (const tug of hugTugEffects) {
    ctx.save(); ctx.globalAlpha = tug.life / tug.maxLife; ctx.strokeStyle = "#ff82bd"; ctx.lineWidth = 9; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(tug.x1, tug.y1); ctx.quadraticCurveTo((tug.x1+tug.x2)/2, tug.y1-25, tug.x2, tug.y2); ctx.stroke();
    ctx.font = '24px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("🫂", (tug.x1+tug.x2)/2, (tug.y1+tug.y2)/2-18); ctx.restore();
  }
  for (const fighter of fighters) {
    if (fighter.teddyGuardTimer > 0) {
      const guardFade = Math.min(1, fighter.teddyGuardTimer / 0.4);
      const guardY = fighter.y + fighter.h / 2;
      const guardLeftX = fighter.x - 20;
      const guardRightX = fighter.x + fighter.w + 20;
      // Each bodyguard receives a small prism ward, matching the reference shield.
      drawPrismaticGuard(ctx, guardLeftX, guardY, 18, timeElapsed, guardFade, "full", fighter.facing, 5);
      drawPrismaticGuard(ctx, guardRightX, guardY, 18, timeElapsed + 0.35, guardFade, "full", fighter.facing, 5);
      ctx.save();
      ctx.globalAlpha = guardFade;
      ctx.font = '30px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🧸", guardLeftX, guardY);
      ctx.fillText("🧸", guardRightX, guardY);
      ctx.restore();
    }
  }
  for (const tug of hugTugEffects) {
    ctx.save(); ctx.globalAlpha = tug.life/tug.maxLife; ctx.strokeStyle="#ff82bd"; ctx.lineWidth=9; ctx.lineCap="round";
    ctx.beginPath(); ctx.moveTo(tug.x1,tug.y1); ctx.quadraticCurveTo((tug.x1+tug.x2)/2,tug.y1-25,tug.x2,tug.y2); ctx.stroke();
    ctx.font='24px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif'; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillText("🫂",(tug.x1+tug.x2)/2,(tug.y1+tug.y2)/2-18); ctx.restore();
  }
  for (const sw of shockwaves) {
    const progress = 1 - Math.max(0, sw.life / sw.maxLife);
    const alpha = Math.max(0, 1 - progress);
    ctx.save();
    if (sw.style === "dust_slam") {
      const radius = sw.radius;
      ctx.translate(sw.x, sw.y);
      ctx.scale(1, 0.42);

      // Wide, uneven dust skirt that expands across the floor.
      const dust = ctx.createRadialGradient(0, 0, radius * 0.48, 0, 0, radius * 1.12);
      dust.addColorStop(0, "rgba(190,164,127,0)");
      dust.addColorStop(0.58, `rgba(177,151,116,${0.32 * alpha})`);
      dust.addColorStop(0.82, `rgba(123,103,81,${0.46 * alpha})`);
      dust.addColorStop(1, "rgba(100,83,65,0)");
      ctx.fillStyle = dust;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.12, 0, Math.PI * 2);
      ctx.fill();

      // Broken, irregular shockwave rim rather than a perfect UI-like circle.
      for (let ring = 0; ring < 2; ring++) {
        ctx.globalAlpha = alpha * (ring === 0 ? 0.9 : 0.48);
        ctx.strokeStyle = ring === 0 ? "#e6d0ad" : "#806b53";
        ctx.lineWidth = ring === 0 ? 8 * (1 - progress * 0.35) : 3;
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const a = i / 40 * Math.PI * 2;
          const irregular = 1 + Math.sin(a * 5 + 0.7) * 0.045 + Math.sin(a * 11 + 1.8) * 0.025;
          const rr = radius * (ring === 0 ? 1 : 0.78) * irregular;
          const x = Math.cos(a) * rr;
          const y = Math.sin(a) * rr;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }

      // Dust puffs roll outward and lift slightly from the ground.
      ctx.globalAlpha = alpha * 0.72;
      for (let i = 0; i < 18; i++) {
        const a = i / 18 * Math.PI * 2;
        const wobble = 0.78 + 0.12 * Math.sin(i * 2.7);
        const distance = radius * wobble;
        const lift = progress * (18 + (i % 4) * 7);
        const puffR = (10 + (i % 5) * 3) * (0.65 + progress * 0.5);
        const px = Math.cos(a) * distance;
        const py = Math.sin(a) * distance - lift;
        ctx.fillStyle = i % 3 === 0 ? "#d6c09d" : i % 3 === 1 ? "#a99475" : "#75634e";
        ctx.beginPath();
        ctx.arc(px, py, puffR, 0, Math.PI * 2);
        ctx.arc(px + Math.cos(a + 0.6) * puffR * 0.65, py - puffR * 0.35, puffR * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }

      // Small chunks kick out from the impact, then fall away.
      if (progress < 0.82) {
        ctx.globalAlpha = alpha;
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * Math.PI * 2 + 0.18;
          const travel = radius * (0.18 + progress * 0.85) * (0.72 + (i % 4) * 0.12);
          const px = Math.cos(a) * travel;
          const py = Math.sin(a) * travel - progress * (38 + (i % 5) * 13);
          const size = 3 + (i % 4) * 1.5;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(a + progress * (i % 2 ? 3 : -3));
          ctx.fillStyle = i % 2 ? "#8b765f" : "#d8c09b";
          ctx.beginPath();
          ctx.moveTo(-size, -size * 0.55);
          ctx.lineTo(size * 1.25, -size * 0.25);
          ctx.lineTo(size * 0.45, size);
          ctx.lineTo(-size * 0.8, size * 0.35);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
    } else {
      const lifeRatio = Math.max(0, sw.life / sw.maxLife);
      ctx.globalAlpha = Math.min(1, lifeRatio / 0.35);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = sw.maxRadius >= 130 ? 6 : 3.5;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (prefersReducedMotion || !window.BattleEffects?.isReady) {
  for (const fx of impactFlashes) {
    const progress = 1 - Math.max(0, fx.life / fx.maxLife);
    const eased = 1 - Math.pow(1 - progress, 3);
    const radius = prefersReducedMotion ? Math.min(38, fx.maxRadius) : 7 + (fx.maxRadius - 7) * eased;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - progress);
    ctx.strokeStyle = fx.color;
    ctx.lineWidth = 4 * (1 - progress) + 1;
    ctx.beginPath();
    ctx.arc(fx.x, fx.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha *= 0.45;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(fx.x, fx.y, radius * 0.68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  }

  for (const pl of pulses) {
    if (!prefersReducedMotion && !window.BattleEffects?.isReady && pl.trail && pl.trail.length > 1) {
      ctx.save();
      if (pl.style === "zigzag_spring") {
        // スプリング弾専用の風切り残像。軌道をなぞる細い二重リボン。
        const trail = pl.trail;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let j = 1; j < trail.length; j++) {
          const t = j / (trail.length - 1);
          const alpha = 0.06 + t * 0.24;
          const width = 1.2 + t * Math.min(5, pl.radius * 0.3);
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = t > 0.65 ? "#e9c9ff" : "#9c62e8";
          ctx.lineWidth = width;
          ctx.beginPath();
          ctx.moveTo(trail[j - 1].x, trail[j - 1].y);
          ctx.lineTo(trail[j].x, trail[j].y);
          ctx.stroke();
          ctx.globalAlpha = alpha * 0.48;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = Math.max(1, width * 0.32);
          ctx.beginPath();
          ctx.moveTo(trail[j - 1].x, trail[j - 1].y - 2);
          ctx.lineTo(trail[j].x, trail[j].y - 2);
          ctx.stroke();
        }
      } else {
        ctx.globalAlpha = 0.24;
        ctx.strokeStyle = pl.color || "#ffffff";
        ctx.lineWidth = Math.max(1.5, Math.min(5, pl.radius * 0.32));
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(pl.trail[0].x, pl.trail[0].y);
        for (let j = 1; j < pl.trail.length; j++) ctx.lineTo(pl.trail[j].x, pl.trail[j].y);
        ctx.stroke();
      }
      ctx.restore();
    }
    const lifeRatio = Math.max(0, pl.life / pl.maxLife);
    const alpha = Math.min(1, lifeRatio / 0.18);
    const angle = Math.atan2(pl.vy || 0, pl.vx || pl.dir);
    ctx.save();
    ctx.translate(pl.x, pl.y);
    ctx.globalAlpha = alpha;

    if (pl.style === "web_needle") {
      ctx.rotate(angle);
      ctx.strokeStyle = pl.color || "#d9e2ec";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, 3);
      ctx.lineTo(6, -3);
      ctx.lineTo(2, 5);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (pl.style === "alien_laser") {
      ctx.rotate(angle);
      const r = pl.radius;
      const tailLen = r * 12;
      ctx.shadowColor = pl.color || "#7dff5a";
      ctx.shadowBlur = 12;
      ctx.strokeStyle = pl.color || "#7dff5a";
      ctx.lineWidth = r * 2.8;
      ctx.beginPath();
      ctx.moveTo(-tailLen, 0);
      ctx.lineTo(r * 1.5, 0);
      ctx.stroke();
      ctx.shadowBlur = 4;
      ctx.strokeStyle = pl.color || "#7dff5a";
      ctx.lineWidth = r * 1.15;
      ctx.beginPath();
      ctx.moveTo(-tailLen * 0.75, 0);
      ctx.lineTo(r * 1.3, 0);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(2, r * 0.45);
      ctx.beginPath();
      ctx.moveTo(-tailLen * 0.45, 0);
      ctx.lineTo(r, 0);
      ctx.stroke();
    } else if (pl.style === "bullet") {
      ctx.rotate(angle);
      const r = pl.radius;
      const tailLen = r * 4.5;
      const trailGrad = ctx.createLinearGradient(-tailLen, 0, r, 0);
      trailGrad.addColorStop(0, "rgba(255, 209, 102, 0)");
      trailGrad.addColorStop(1, pl.color);
      ctx.fillStyle = trailGrad;
      ctx.beginPath();
      ctx.moveTo(-tailLen, -r * 0.45);
      ctx.lineTo(0, -r * 0.85);
      ctx.lineTo(0, r * 0.85);
      ctx.lineTo(-tailLen, r * 0.45);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = pl.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.35, r * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(r * 0.4, -r * 0.15, r * 0.65, r * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();

    } else if (pl.style === "bandage_fist") {
      ctx.rotate(angle);
      ctx.font = '30px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🩹", 0, 0);

    } else if (pl.style === "brain_spark") {
      ctx.rotate((pl.age || 0) * 22);
      const outerR = pl.radius * 0.9;
      const innerR = outerR * 0.44;
      ctx.fillStyle = "#ff5c8a";
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const r = k % 2 === 0 ? outerR : innerR;
        const a = (k * Math.PI) / 5;
        if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, 0, outerR * 0.25, 0, Math.PI * 2);
      ctx.fill();

    } else if (pl.style === "poop_bomb") {
      ctx.rotate((pl.age || 0) * 14);
      ctx.font = '24px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("💩", 0, 0);

    } else if (pl.style === "compass_arrow") {
      ctx.rotate(angle);
      const r = pl.radius * 0.85;
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#ff5c8a";
      ctx.beginPath();
      ctx.moveTo(r * 1.15, 0);
      ctx.lineTo(0, -r * 0.36);
      ctx.lineTo(0, r * 0.36);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#72efdd";
      ctx.beginPath();
      ctx.moveTo(-r * 1.15, 0);
      ctx.lineTo(0, -r * 0.36);
      ctx.lineTo(0, r * 0.36);
      ctx.closePath();
      ctx.fill();

    } else if (pl.style === "gold_coin") {
      const spinScale = Math.max(0.25, Math.abs(Math.cos((pl.age || 0) * 18)));
      const r = pl.radius * 0.78;
      ctx.scale(spinScale, 1);
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = "#f77f00";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#b5651d";
      ctx.font = `bold ${Math.round(r * 1.25)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("$", 0, 1);

    } else if (pl.style === "joker_card") {
      ctx.rotate((pl.age || 0) * 20);
      ctx.font = '28px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🃏", 0, 0);

    } else if (pl.style === "cyber_square") {
      ctx.rotate((pl.age || 0) * 12);
      const s = pl.radius * 0.9;
      ctx.strokeStyle = "#4cc9f0";
      ctx.lineWidth = 3;
      ctx.strokeRect(-s * 0.5, -s * 0.5, s, s);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = "rgba(76, 201, 240, 0.35)";
      ctx.fillRect(-s * 0.38, -s * 0.38, s * 0.76, s * 0.76);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.8;
      ctx.strokeRect(-s * 0.38, -s * 0.38, s * 0.76, s * 0.76);

    } else if (pl.style === "pixel_laser") {
      ctx.rotate(angle);
      ctx.fillStyle = pl.color;
      ctx.fillRect(-14, -4, 18, 8);
      ctx.fillStyle = "#72efdd";
      ctx.fillRect(-6, -7, 14, 14);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, -3, 10, 6);

    } else if (pl.style === "ice_crystal") {
      ctx.rotate(angle);
      const r = pl.radius;
      const age = pl.age || 0;

      // Frostcrystal Dart風：氷の光核、鋭い結晶先端、後方へ伸びる霜の尾。
      // Three.js/WebGLの素材をそのまま組み込まず、既存Canvas描画へ軽量移植。
      const glow = ctx.createRadialGradient(-r * 0.1, 0, r * 0.08, -r * 0.1, 0, r * 1.65);
      glow.addColorStop(0, "rgba(226,252,255,0.95)");
      glow.addColorStop(0.32, "rgba(112,228,255,0.52)");
      glow.addColorStop(1, "rgba(65,171,225,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
      ctx.fill();

      // 霜の尾を数本の細い結晶線で表現。
      ctx.globalAlpha *= 0.72;
      ctx.strokeStyle = "#b9f5ff";
      ctx.lineWidth = Math.max(1.2, r * 0.11);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-r * 0.25, 0);
      ctx.lineTo(-r * 1.9, -r * 0.32);
      ctx.moveTo(-r * 0.35, 0);
      ctx.lineTo(-r * 1.55, r * 0.48);
      ctx.moveTo(-r * 0.55, -r * 0.12);
      ctx.lineTo(-r * 1.15, -r * 0.78);
      ctx.moveTo(-r * 0.55, r * 0.12);
      ctx.lineTo(-r * 1.05, r * 0.72);
      ctx.stroke();
      ctx.globalAlpha /= 0.72;

      // 外側の透明氷片。
      ctx.fillStyle = "rgba(143,239,255,0.82)";
      ctx.strokeStyle = "rgba(240,255,255,0.95)";
      ctx.lineWidth = Math.max(1.2, r * 0.09);
      ctx.beginPath();
      ctx.moveTo(r * 1.48, 0);
      ctx.lineTo(r * 0.22, -r * 0.72);
      ctx.lineTo(-r * 0.68, -r * 0.25);
      ctx.lineTo(-r * 0.28, 0);
      ctx.lineTo(-r * 0.68, r * 0.25);
      ctx.lineTo(r * 0.22, r * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 明暗の異なる面で、矢じり型の結晶に見せる。
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.beginPath();
      ctx.moveTo(r * 1.48, 0);
      ctx.lineTo(r * 0.18, -r * 0.16);
      ctx.lineTo(-r * 0.42, -r * 0.25);
      ctx.lineTo(r * 0.2, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "rgba(45,151,207,0.72)";
      ctx.beginPath();
      ctx.moveTo(r * 0.2, 0);
      ctx.lineTo(r * 0.22, r * 0.72);
      ctx.lineTo(-r * 0.68, r * 0.25);
      ctx.closePath();
      ctx.fill();

      // 中心の白い霜晶と、細い六角形の光輪。
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(-r * 0.18, 0, r * 0.36, r * 0.22, Math.sin(age * 10) * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(224,252,255,0.9)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-r * 0.48, -r * 0.38);
      ctx.lineTo(r * 0.38, -r * 0.38);
      ctx.lineTo(r * 0.68, 0);
      ctx.lineTo(r * 0.38, r * 0.38);
      ctx.lineTo(-r * 0.48, r * 0.38);
      ctx.lineTo(-r * 0.78, 0);
      ctx.closePath();
      ctx.stroke();

    } else if (pl.style === "glitch_burst" || pl.style === "glitch_fragment") {
      const r = pl.radius;
      const spin = (pl.age || 0) * (pl.style === "glitch_burst" ? 9 : 13);
      ctx.rotate(spin);
      if (pl.style === "glitch_burst" && insaneEmojiImage.complete && insaneEmojiImage.naturalWidth > 0) {
        ctx.shadowColor = "rgba(183,160,255,0.9)";
        ctx.shadowBlur = 18;
        ctx.drawImage(insaneEmojiImage, -r * 1.35, -r * 1.35, r * 2.7, r * 2.7);
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "rgba(216,201,255,0.9)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
        ctx.stroke();
      } else {
      ctx.fillStyle = "rgba(183,160,255,0.24)";
      ctx.strokeStyle = "#d8c9ff";
      ctx.lineWidth = pl.style === "glitch_burst" ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r * 0.36, -r * 0.34);
      ctx.lineTo(r, 0);
      ctx.lineTo(r * 0.3, r * 0.28);
      ctx.lineTo(0, r);
      ctx.lineTo(-r * 0.38, r * 0.3);
      ctx.lineTo(-r, 0);
      ctx.lineTo(-r * 0.28, -r * 0.32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-r * 0.55, -r * 0.12);
      ctx.lineTo(r * 0.42, r * 0.16);
      ctx.moveTo(-r * 0.16, r * 0.56);
      ctx.lineTo(r * 0.18, -r * 0.58);
      ctx.stroke();
      }
    } else if (pl.style === "star_shuriken") {
      ctx.rotate((pl.age || 0) * 18);
      const outerR = pl.radius * 0.85;
      const innerR = outerR * 0.42;
      ctx.fillStyle = pl.fillColor || "#ffd166";
      ctx.strokeStyle = pl.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const r = k % 2 === 0 ? outerR : innerR;
        const a = (k * Math.PI) / 4;
        if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

    } else if (pl.style === "zigzag_spring") {
      const r = pl.radius;
      const spin = (pl.age || 0) * 11;
      ctx.rotate(angle + spin);

      // 飛翔方向をはっきり見せる太い風の尾。
      const tail = ctx.createLinearGradient(-r * 3.4, 0, r * 0.4, 0);
      tail.addColorStop(0, "rgba(156,98,232,0)");
      tail.addColorStop(0.45, "rgba(156,98,232,0.18)");
      tail.addColorStop(1, "rgba(233,201,255,0.82)");
      ctx.fillStyle = tail;
      ctx.beginPath();
      ctx.moveTo(-r * 3.4, -r * 0.72);
      ctx.lineTo(-r * 0.35, -r * 0.48);
      ctx.lineTo(r * 0.7, -r * 0.22);
      ctx.lineTo(r * 0.7, r * 0.22);
      ctx.lineTo(-r * 0.35, r * 0.48);
      ctx.lineTo(-r * 3.4, r * 0.72);
      ctx.closePath();
      ctx.fill();

      // 実際の弾半径を明るい輪郭で表示し、弾の位置とサイズを読みやすくする。
      ctx.shadowColor = "#d9a8ff";
      ctx.shadowBlur = 15;
      ctx.fillStyle = "rgba(128,55,210,0.92)";
      ctx.strokeStyle = "#fff3ff";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 輪郭内の金色セグメントは回転し、弾の存在を遠目でも示す。
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 3.4;
      ctx.lineCap = "round";
      for (let k = 0; k < 3; k++) {
        const a = spin + k * (Math.PI * 2 / 3);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.78, a, a + 0.72);
        ctx.stroke();
      }

      // 中央の白いコアを大きめにして、ヒット判定の中心を明確化。
      const core = ctx.createRadialGradient(-r * 0.22, -r * 0.25, 1, 0, 0, r * 0.68);
      core.addColorStop(0, "#ffffff");
      core.addColorStop(0.34, "#fff6ff");
      core.addColorStop(0.7, "#e4baff");
      core.addColorStop(1, "#8b45d6");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
      ctx.fill();

      // 前方の矢印型ノーズ。向きが分かるよう金色で強調。
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = "#fff8df";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(r * 1.38, 0);
      ctx.lineTo(r * 0.72, -r * 0.42);
      ctx.lineTo(r * 0.84, 0);
      ctx.lineTo(r * 0.72, r * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

    } else if (pl.style === "dizzy_bubble") {
      ctx.rotate((pl.age || 0) * 10);
      const r = pl.radius * 0.78;
      ctx.fillStyle = "rgba(114, 239, 221, 0.2)";
      ctx.strokeStyle = pl.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      for (let t = 0; t < 12; t++) {
        const sr = (t / 12) * r * 0.75;
        const sa = t * 0.7;
        if (t === 0) ctx.moveTo(0, 0);
        else ctx.lineTo(Math.cos(sa) * sr, Math.sin(sa) * sr);
      }
      ctx.stroke();

    } else if (pl.style === "mega_wave") {
      ctx.rotate(angle);
      ctx.strokeStyle = pl.color;
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, pl.radius, -0.95, 0.95);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(-7, 0, pl.radius * 0.72, -0.8, 0.8);
      ctx.stroke();

    } else if (pl.style === "cool_triple_wave") {
      ctx.rotate(angle);
      const pCol = pl.playerColor || pl.color;
      const sCol = pl.secondaryColor || "#ffffff";
      const tailGrad = ctx.createLinearGradient(-46, 0, 12, 0);
      tailGrad.addColorStop(0, "rgba(255,255,255,0)");
      tailGrad.addColorStop(1, pCol);
      ctx.fillStyle = tailGrad;
      ctx.beginPath();
      ctx.moveTo(-46, -12);
      ctx.lineTo(6, -22);
      ctx.lineTo(6, 22);
      ctx.lineTo(-46, 12);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = pCol;
      ctx.lineWidth = 5.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, pl.radius, -1.0, 1.0);
      ctx.stroke();

      ctx.strokeStyle = sCol;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-6, 0, pl.radius * 0.72, -0.85, 0.85);
      ctx.stroke();

    } else if (pl.style === "quake_ring") {
      ctx.rotate(angle);
      const jitter = Math.sin((pl.age || 0) * 60) * 2.5;
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, jitter, pl.radius * 0.55, pl.radius * 0.95, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = pl.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(-6, -jitter, pl.radius * 0.4, pl.radius * 0.7, 0, 0, Math.PI * 2);
      ctx.stroke();

    } else if (pl.style === "teddy_roll") {
      // 🧸本体だけを表示し、転がる動きに合わせて回転させる
      const spin = (pl.age || 0) * (pl.rollDir || 1) * 9;
      ctx.rotate(spin);
      ctx.font = '30px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🧸", 0, 0);

    } else if (pl.style === "bounce_ball" || pl.style === "playing_card") {
      ctx.rotate((pl.age || 0) * 14);
      ctx.fillStyle = pl.color;
      ctx.beginPath();
      ctx.arc(0, 0, pl.radius * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-pl.radius * 0.45, 0);
      ctx.lineTo(pl.radius * 0.45, 0);
      ctx.moveTo(0, -pl.radius * 0.45);
      ctx.lineTo(0, pl.radius * 0.45);
      ctx.stroke();

    } else if (pl.style === "scythe_spin") {
      ctx.rotate((pl.age || 0) * 20);
      ctx.strokeStyle = "#e0aaff";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, pl.radius * 0.85, -0.4, 2.3);
      ctx.stroke();
      ctx.strokeStyle = "#9d4edd";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-pl.radius * 0.6, -pl.radius * 0.3);
      ctx.lineTo(pl.radius * 0.6, pl.radius * 0.5);
      ctx.stroke();

    } else if (pl.style === "slime_drop") {
      ctx.rotate(angle);
      const r = pl.radius * 0.75;
      ctx.fillStyle = "#8dff7a";
      ctx.beginPath();
      ctx.moveTo(r * 1.2, 0);
      ctx.quadraticCurveTo(0, -r * 1.1, -r * 1.3, -r * 0.35);
      ctx.quadraticCurveTo(-r * 0.9, 0, -r * 1.3, r * 0.35);
      ctx.quadraticCurveTo(0, r * 1.1, r * 1.2, 0);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(r * 0.25, -r * 0.25, r * 0.22, 0, Math.PI * 2);
      ctx.fill();

    } else if (pl.style === "ghost_wisp") {
      ctx.rotate(angle);
      const pulseA = 0.65 + Math.sin((pl.age || 0) * 24) * 0.35;
      ctx.globalAlpha = alpha * pulseA;
      ctx.fillStyle = pl.color;
      ctx.beginPath();
      ctx.arc(2, 0, pl.radius * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(2, -pl.radius * 0.65);
      ctx.lineTo(-18, 0);
      ctx.lineTo(2, pl.radius * 0.65);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(4, 0, pl.radius * 0.3, 0, Math.PI * 2);
      ctx.fill();

    } else if (pl.style === "angel_halo") {
      ctx.rotate(angle);
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, pl.radius * 0.55, pl.radius * 0.95, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, pl.radius * 0.35, pl.radius * 0.72, 0, 0, Math.PI * 2);
      ctx.stroke();

    } else if (pl.style === "devil_flame") {
      ctx.rotate(angle);
      const r = pl.radius * 0.85;
      ctx.fillStyle = "#ff5c8a";
      ctx.beginPath();
      ctx.moveTo(r * 1.25, 0);
      ctx.lineTo(-r * 0.8, -r * 0.85);
      ctx.lineTo(-r * 0.35, 0);
      ctx.lineTo(-r * 0.8, r * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.arc(r * 0.15, 0, r * 0.42, 0, Math.PI * 2);
      ctx.fill();

    } else if (pl.style === "crescent") {
      ctx.font = '30px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🌛", 0, 0);
      ctx.strokeStyle = "rgba(232,230,255,0.55)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, pl.radius + 3, -0.85, 0.85); ctx.stroke();
    } else if (pl.style === "tear_drop") {
      ctx.font = '29px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("💧", 0, 0);
      ctx.globalAlpha *= 0.6;
      ctx.fillStyle = "#79caff"; ctx.beginPath(); ctx.ellipse(-pl.radius * 0.7, 0, pl.radius * 0.35, 3, -0.25, 0, Math.PI * 2); ctx.fill();
    } else if (pl.style === "snowball") {
      const r = pl.radius * 0.95;
      ctx.fillStyle = "#f7fdff"; ctx.strokeStyle = "#a8e5ff"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.beginPath(); ctx.arc(-r * 0.28, -r * 0.3, r * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.font = '13px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("❄️", 0, 1);
    } else if (pl.style === "candy") {
      ctx.font = '27px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("🍬", 0, 0);
    } else if (pl.style === "bank_shot_ball") {
      ctx.font = "31px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🎱", 0, 0);
      ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, pl.radius + 2, 0, Math.PI * 2); ctx.stroke();
    } else if (pl.style === "trick_web") {
      ctx.font = '28px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("🕸️", 0, 0);
      ctx.strokeStyle = "rgba(199,125,255,0.65)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, pl.radius + 5, 0, Math.PI * 2); ctx.stroke();
    } else if (pl.style === "trick_ghost") {
      ctx.font = '29px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("👻", 0, 0);
    } else if (pl.style === "playing_card") {
      ctx.rotate(Math.atan2(pl.vy || 0, pl.vx || 1) * 0.25);
      ctx.fillStyle = "#fffaf0";
      ctx.strokeStyle = pl.color || "#c77dff";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-pl.radius * 0.62, -pl.radius * 0.9, pl.radius * 1.24, pl.radius * 1.8, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = pl.color || "#c77dff";
      ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(Math.random() < 0.5 ? "♠" : "♦", 0, 0);
    } else if (pl.style === "jack_box") {
      ctx.fillStyle = "#9d4edd"; ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(-pl.radius, -pl.radius * 0.8, pl.radius * 2, pl.radius * 1.6, 4); ctx.fill(); ctx.stroke();
      ctx.font = "18px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("🎁", 0, 0);
    } else if (pl.style === "yoyo" || pl.style === "rock_baby") {
      const r = pl.radius * 0.9;
      if (pl.style === "rock_baby") {
        const owner = fighters.find((fighter) => fighter.id === pl.ownerId);
        if (owner) {
          const ox = owner.x + owner.w / 2;
          const oy = owner.y + owner.h / 2;
          const dir = owner.facing;
          const topX = ox + dir * 70 - pl.x;
          const topY = oy - 18 - pl.y;
          const bottomX = ox + dir * 44 - pl.x;
          const bottomY = oy + 48 - pl.y;
          ctx.save();
          ctx.globalAlpha = Math.min(1, pl.life / 0.18);
          ctx.strokeStyle = "#d9f7f2";
          ctx.lineWidth = 2.5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(ox + dir * 18 - pl.x, oy - 10 - pl.y);
          ctx.lineTo(topX, topY);
          ctx.lineTo(bottomX, bottomY);
          ctx.closePath();
          ctx.stroke();
          ctx.strokeStyle = "rgba(114,239,221,0.65)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(ox + dir * 18, oy - 10);
          ctx.lineTo(pl.x, pl.y);
          ctx.stroke();
          ctx.restore();
        }
      }
      ctx.rotate((pl.age || 0) * (pl.style === "rock_baby" ? 28 : 20));
      ctx.fillStyle = "#72efdd";
      ctx.strokeStyle = "#eaffff";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#287f82";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.62, 0);
      ctx.lineTo(r * 0.62, 0);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else if (pl.style === "boomerang") {
      ctx.rotate((pl.age || 0) * 18);
      ctx.strokeStyle = pl.color;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(0, 0, pl.radius, -1.2, 1.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, pl.radius, Math.PI - 1.2, Math.PI + 1.2);
      ctx.stroke();

    } else if (pl.style === "mystic_eye") {
      ctx.rotate(angle);
      const r = pl.radius * 0.85;
      ctx.fillStyle = "rgba(76, 201, 240, 0.3)";
      ctx.strokeStyle = "#4cc9f0";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.1, r * 0.68, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffd166";
      ctx.beginPath(); ctx.arc(r * 0.2, 0, r * 0.38, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0b0918";
      ctx.beginPath(); ctx.arc(r * 0.28, 0, r * 0.18, 0, Math.PI * 2); ctx.fill();

    } else if (pl.style === "plasma_bolt") {
      ctx.rotate(angle);
      const r = pl.radius * 0.85;
      ctx.fillStyle = "#72efdd"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-r * 1.3, -r * 0.48, r * 2.6, r * 0.96, r * 0.48);
      ctx.fill(); ctx.stroke();

    } else if (pl.style === "mecha_missile") {
      ctx.rotate(angle);
      const r = pl.radius * 0.9;
      ctx.fillStyle = "#ff5c8a";
      ctx.beginPath(); ctx.moveTo(r * 1.2, 0); ctx.lineTo(r * 0.3, -r * 0.45); ctx.lineTo(r * 0.3, r * 0.45); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#e0e6ff"; ctx.fillRect(-r * 0.9, -r * 0.38, r * 1.2, r * 0.76);
      ctx.fillStyle = "#ffd166";
      ctx.beginPath(); ctx.arc(-r * 1.1, 0, r * 0.36, 0, Math.PI * 2); ctx.fill();

    } else if (pl.style === "party_popper") {
      ctx.rotate(angle);
      const r = pl.radius * 0.85;
      ctx.fillStyle = "#ff5c8a"; ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(r * 1.2, 0); ctx.lineTo(-r * 0.9, -r * 0.75); ctx.lineTo(-r * 0.9, r * 0.75); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#72efdd"; ctx.fillRect(r * 0.2, -r * 0.55, 4, 4);
      ctx.fillStyle = "#ffd166"; ctx.fillRect(r * 0.45, r * 0.25, 4, 4);

    } else if (pl.style === "bounce_ball") {
      // 風船本体、結び目、揺れるひもを描画
      const r = pl.radius * 0.9;
      ctx.fillStyle = pl.color || "#ff5c8a";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.12, r * 0.72, r, Math.sin((pl.age || 0) * 8) * 0.12, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, r * 0.82); ctx.lineTo(-r * 0.16, r * 1.05); ctx.lineTo(r * 0.16, r * 1.05);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = pl.color || "#ff5c8a";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, r * 1.05);
      ctx.quadraticCurveTo(Math.sin((pl.age || 0) * 10) * r * 0.35, r * 1.45, Math.sin((pl.age || 0) * 7) * r * 0.18, r * 1.75);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.beginPath(); ctx.ellipse(-r * 0.24, -r * 0.38, r * 0.16, r * 0.28, -0.25, 0, Math.PI * 2); ctx.fill();

    } else if (pl.style === "mystic_reflect") {
      ctx.rotate(angle);
      const r = pl.radius;
      ctx.strokeStyle = "#4cc9f0"; ctx.lineWidth = 3;
      ctx.fillStyle = "rgba(76,201,240,0.25)";
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(r * 0.2, 0, r * 0.28, 0, Math.PI * 2); ctx.fill();

    } else {
      ctx.rotate(angle);
      ctx.strokeStyle = pl.color;
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, pl.radius, -0.9, 0.9);
      ctx.stroke();
    }

    ctx.restore();
  }

  for (const fp of floatingPopups) {
    const entrance = Math.min(1, (fp.age || 0) / 0.18);
    const popScale = entrance < 1
      ? 0.72 + Math.sin(entrance * Math.PI / 2) * 0.42
      : 1.14 - Math.min(0.14, ((fp.age || 0) - 0.18) * 0.8);
    ctx.save();
    ctx.globalAlpha = Math.min(1, fp.life / 0.3);
    ctx.translate(Math.max(38, Math.min(VIEW_WIDTH - 38, fp.x)), Math.max(38, fp.y));
    if (!prefersReducedMotion) ctx.scale(popScale, popScale);
    ctx.font = "900 16px sans-serif";
    ctx.textAlign = "center";
    ctx.strokeStyle = "#0b0918";
    ctx.lineWidth = 5;
    ctx.lineJoin = "round";
    ctx.strokeText(fp.text, 0, 0);
    ctx.fillStyle = fp.color;
    ctx.fillText(fp.text, 0, 0);
    ctx.restore();
  }

  if (!window.BattleEffects?.isReady) {
  ctx.lineCap = "round";
  for (const pt of particles) {
    const fade = Math.max(0, pt.life / pt.maxLife);
    const size = pt.size;
    ctx.globalAlpha = fade;
    ctx.fillStyle = pt.color;
    ctx.strokeStyle = pt.color;
    if (pt.shape === "circle") {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, size * 0.48, 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.shape === "spark") {
      ctx.lineWidth = Math.max(1, size * 0.32);
      ctx.beginPath();
      ctx.moveTo(pt.x - size * 1.5, pt.y);
      ctx.lineTo(pt.x + size * 1.5, pt.y);
      ctx.moveTo(pt.x, pt.y - size * 0.7);
      ctx.lineTo(pt.x, pt.y + size * 0.7);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y - size);
      ctx.lineTo(pt.x + size * 0.62, pt.y);
      ctx.lineTo(pt.x, pt.y + size);
      ctx.lineTo(pt.x - size * 0.62, pt.y);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  }
}

function render() {
  ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.save();
  let shakeX = 0;
  let shakeY = 0;
  if (screenShakeTimer > 0 && screenShakeMagnitude > 0) {
    shakeX = (Math.random() - 0.5) * 2 * screenShakeMagnitude;
    shakeY = (Math.random() - 0.5) * 2 * screenShakeMagnitude;
    ctx.translate(shakeX, shakeY);
  }
  drawArena();
  if (screenMode === "battle" || screenMode === "result") {
    drawFieldItems();
    drawFighters();
    drawPulsesAndParticles();
    drawCombatCues();
    drawOverlayBanners();
  }
  ctx.restore();
  const showGpu = !prefersReducedMotion && (screenMode === "battle" || (screenMode === "result" && koTimer > 0));
  window.BattleEffects?.setVisible(showGpu);
  if (showGpu && window.BattleEffects?.isReady && !paused) {
    window.BattleEffects.render(impactFlashes, pulses, particles, shakeX, shakeY);
  }
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  try {
    update(dt);
    render();
  } catch (error) {
    // 1フレームの例外で requestAnimationFrame が止まり、画面全体が固まるのを防ぐ。
    console.error("[BattleArena] frame error; recovered", error);
    pulses = [];
    shockwaves = [];
    particles = [];
    impactFlashes = [];
    for (const fighter of fighters) {
      if (fighter.meteorSlamActive) {
        fighter.meteorSlamActive = false;
        fighter.meteorSlamTimer = 0;
        fighter.vy = Math.min(fighter.vy || 0, 360);
        if (fighter.pendingSpecialCooldown > 0) {
          fighter.specialCooldown = fighter.pendingSpecialCooldown;
          fighter.pendingSpecialCooldown = 0;
        }
      }
    }
  } finally {
    requestAnimationFrame(loop);
  }
}

window.addEventListener("keydown", (e) => {
  Sound.unlock();
  const code = e.code;
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", " ", "Slash"].includes(e.key) || code === "Slash") {
    e.preventDefault();
  }
  if (code === "KeyM" && !e.repeat) {
    Sound.toggleMute();
    refreshSoundBtn();
    return;
  }

  if (screenMode === "stage") {
    const stageColumns = Math.max(1, getComputedStyle(stageGrid).gridTemplateColumns.split(" ").length);
    if (code === "ArrowLeft") selectStage(selectedStageIndex - 1);
    else if (code === "ArrowRight") selectStage(selectedStageIndex + 1);
    else if (code === "ArrowUp") selectStage(selectedStageIndex - stageColumns);
    else if (code === "ArrowDown") selectStage(selectedStageIndex + stageColumns);
    else if ((code === "Enter" || code === "NumpadEnter") && !e.repeat) {
      e.preventDefault();
      Sound.sfx("click");
      openCharScreen();
    }
    return;
  }
  if (screenMode === "char") {
    if ((code === "Enter" || code === "NumpadEnter") && !e.repeat) {
      e.preventDefault();
      startNewSeries();
    } else if (code === "Escape" && !e.repeat) {
      openStageScreen();
    }
    return;
  }
  if (screenMode === "result") {
    if (code === "KeyR" && !e.repeat) {
      startBattle();
    } else if ((code === "Enter" || code === "NumpadEnter") && !e.repeat && koTimer <= 0) {
      e.preventDefault();
      startBattle();
    }
    return;
  }

  if ((code === "KeyP" || code === "Escape") && !e.repeat) {
    setPaused(!paused);
    return;
  }
  if (code === "KeyR" && !e.repeat) {
    startBattle();
    return;
  }
  if (screenMode !== "battle" || paused || countdownTimer > 0) return;
  if (code === "Enter" || code === "NumpadEnter") e.preventDefault();
  if (!cpuP1Mode) {
    if (code === "KeyA") p1Input.left = true;
    if (code === "KeyD") p1Input.right = true;
    if ((code === "KeyW" || code === "Space") && !e.repeat) p1Input.jumpPressed = true;
    if (code === "KeyS" && !e.repeat) {
      p1Input.pulseHeld = true;
      p1Input.pulseReleased = false;
    }
    if (code === "KeyQ" && !e.repeat) p1Input.specialPressed = true;
  }
  if (!cpuMode) {
    if (code === "ArrowLeft") p2Input.left = true;
    if (code === "ArrowRight") p2Input.right = true;
    if (code === "ArrowUp" && !e.repeat) p2Input.jumpPressed = true;
    if (code === "ArrowDown" && !e.repeat) {
      p2Input.pulseHeld = true;
      p2Input.pulseReleased = false;
    }
    if ((code === "Enter" || code === "NumpadEnter" || code === "Slash") && !e.repeat) {
      p2Input.specialPressed = true;
    }
  }
});

window.addEventListener("keyup", (e) => {
  const code = e.code;
  if (!cpuP1Mode) {
    if (code === "KeyA") p1Input.left = false;
    if (code === "KeyD") p1Input.right = false;
    if (code === "KeyS" && p1Input.pulseHeld) {
      p1Input.pulseHeld = false;
      p1Input.pulseReleased = true;
    }
  }

  if (!cpuMode) {
    if (code === "ArrowLeft") p2Input.left = false;
    if (code === "ArrowRight") p2Input.right = false;
    if (code === "ArrowDown") {
      if (p2Input.pulseHeld) {
        p2Input.pulseHeld = false;
        p2Input.pulseReleased = true;
      }
    }
  }
});

canvas.addEventListener("mousedown", (e) => {
  Sound.unlock();
  if (screenMode !== "battle" || paused || countdownTimer > 0 || cpuMode) return;
  if (e.button === 0) {
    p2Input.specialPressed = true;
  } else if (e.button === 2) {
    p2Input.jumpPressed = true;
  }
});

canvas.addEventListener("contextmenu", (e) => {
  e.preventDefault();
});

window.addEventListener("blur", () => {
  clearInputs();
  if (screenMode === "battle" && countdownTimer <= 0) setPaused(true);
});
window.addEventListener("resize", resizeCanvas);
document.addEventListener("pointerdown", () => Sound.unlock());
document.addEventListener("click", (e) => {
  if (e.target.closest && e.target.closest("button")) Sound.sfx("click");
});
soundBtn.addEventListener("click", () => {
  Sound.toggleMute();
  refreshSoundBtn();
  soundBtn.blur();
});
pauseBtn.addEventListener("click", () => {
  setPaused(!paused);
  pauseBtn.blur();
});
resumeBtn.addEventListener("click", () => setPaused(false));
pauseRestartBtn.addEventListener("click", startBattle);
pauseMenuBtn.addEventListener("click", openStageScreen);
p1Random.addEventListener("click", () => {
  selectedP1 = randomCharacter();
  refreshActiveButtons();
  updateAbilityInfoUI();
});
p2Random.addEventListener("click", () => {
  selectedP2 = randomCharacter();
  refreshActiveButtons();
  updateAbilityInfoUI();
});

toCharSelectBtn.addEventListener("click", openCharScreen);
backToStageBtn.addEventListener("click", openStageScreen);
cpuModeToggle.addEventListener("change", () => {
  cpuMode = cpuModeToggle.checked;
  cpuDifficultySelect.disabled = !cpuMode;
  cpuP1Toggle.disabled = !cpuMode;
  if (!cpuMode) {
    cpuP1Toggle.checked = false;
    cpuP1Mode = false;
    if (savedP1AssistOptions) {
      Object.assign(assistOptions.p1, savedP1AssistOptions);
      savedP1AssistOptions = null;
    }
  } else {
    cpuP1Mode = cpuP1Toggle.checked;
  }
  if (cpuMode) {
    savedP2AssistOptions = { ...assistOptions.p2 };
    assistOptions.p2.autoFire = false;
    assistOptions.p2.autoAim = false;
    assistOptions.p2.fullAuto = false;
  } else if (savedP2AssistOptions) {
    Object.assign(assistOptions.p2, savedP2AssistOptions);
    savedP2AssistOptions = null;
  }
  syncAssistUI();
  updateCpuModePanels();
});

cpuP1Toggle.addEventListener("change", () => {
  cpuP1Mode = cpuMode && cpuP1Toggle.checked;
  if (cpuP1Mode) {
    savedP1AssistOptions = { ...assistOptions.p1 };
    assistOptions.p1.autoFire = false;
    assistOptions.p1.autoAim = false;
    assistOptions.p1.fullAuto = false;
  } else if (savedP1AssistOptions) {
    Object.assign(assistOptions.p1, savedP1AssistOptions);
    savedP1AssistOptions = null;
  }
  syncAssistUI();
  updateCpuModePanels();
});

function updateCpuModePanels() {
  const p1Panel = p1Grid.closest(".player-panel");
  const p2Panel = p2Grid.closest(".player-panel");
  const p1Header = p1Panel?.querySelector(".panel-header");
  const p2Header = p2Panel?.querySelector(".panel-header");
  if (p1Header) p1Header.firstChild.textContent = cpuP1Mode ? "CPUキャラクター" : "1P（WASD ＋ Q特殊） ";
  if (p2Header) p2Header.firstChild.textContent = cpuMode ? "CPUキャラクター" : "2P（矢印キー ＋ 左右クリック） ";
  p1Panel?.querySelector(".assist-box")?.classList.toggle("hidden", cpuP1Mode);
  p2Panel?.querySelector(".assist-box")?.classList.toggle("hidden", cpuMode);
  const p1Note = p1Panel?.querySelector(".key-note");
  const p2Note = p2Panel?.querySelector(".key-note");
  if (p1Note) p1Note.textContent = cpuP1Mode ? "CPUの使用キャラクター・装備を選択できます。" : "A/D: 移動 ／ W・Space: ジャンプ ／ S: 攻撃 ／ Q: 特殊";
  if (p2Note) p2Note.textContent = cpuMode ? "CPUの使用キャラクター・装備を選択できます。" : "←/→: 移動 ／ ↑・右Click: 2段ジャンプ ／ ↓: 攻撃 ／ 左Click/Enter: 特殊";
  pauseOverlay.querySelector(".pause-assist-col.p1")?.classList.toggle("hidden", cpuP1Mode);
  pauseOverlay.querySelector(".pause-assist-col.p2")?.classList.toggle("hidden", cpuMode);
}

startBattleBtn.addEventListener("click", startNewSeries);
rematchBtn.addEventListener("click", startBattle);
toCharBtn.addEventListener("click", openCharScreen);
toStageBtn.addEventListener("click", openStageScreen);

buildStageSelectUI();
buildCharacterSelectUI();
syncAssistUI();
refreshSoundBtn();
resizeCanvas();
requestAnimationFrame(loop);
