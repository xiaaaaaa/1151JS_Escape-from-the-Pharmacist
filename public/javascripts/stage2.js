// ==========================================
// 1. 全域變數與參數設定
// ==========================================
let bgImgs = [], talkImgs = [];
let voiceSounds = []; 
let breathingSound;
let bgmSound; 
let btnNoImg, btnYesImg;

let currentLoop = 0;
let talkTargetScales = [0.65, 0.8, 0.8];
let yesCounts = [30, 40, 0];
let speedMultipliers = [1.0, 1.2, 1.6];

let bgFadeDuration = 1200, talkDelay = 1500, btnDelay = 5000;
let startTime, talkEntryScale = 0, talkX, talkY;
let hasPlayedVoice = false; 
let hasPlayedBreathing = false; 


let noBtn = { x: 0, y: 0, angle: 0.8, offset: 0, noiseStep: 0.008, turnRange: 0.04, appearOffset: 0 }; // turnRange：路徑轉向幅度、appearOffset：按鈕延遲出現的時間差
let noW, noH, noBaseSpeed = 1.5;

// 第3輪：NO 震動閃現 
let noCycleStart = 400, noShowDuration = 1500, noHideDuration = 900;
let isNoVisibleLoop3 = false; // isNoVisibleLoop3 = true 出現 / false 消失

let yesList = [], yesW, yesH;

// ==========================================
// 2. 預載素材與初始化
// =========================================
function preload() {
  for (let i = 1; i <= 3; i++) {
    bgImgs.push(loadImage(`../../images/Stage2/Stage2-background-Loop${i}.png`));
    talkImgs.push(loadImage(`../../images/Stage2/Stage2-talk-Loop${i}.svg`));
    voiceSounds.push(new Audio(`../../sounds/Stage2/stage2-voice-${i}.mp3`)); 
  }
  breathingSound = new Audio('../../sounds/Stage2/stage2-heavy breathing.mp3'); 
  breathingSound.loop = true; // 超過12秒自動輪播
  bgmSound = new Audio('../../bgms/stage2-bgm.mp3'); 
  bgmSound.loop = true; // 播完自動輪播
  bgmSound.volume = 0.4; // 壓低音量避免蓋過人聲
  btnNoImg = loadImage('../../images/Stage2/Stage2-no.png');
  btnYesImg = loadImage('../../images/Stage2/Stage2-yes.png');
}

// 隨機抽對話框位置（預留 margin=20 與最大 1.05 倍縮放空間，避免被畫布邊緣裁切)
function setRandomTalkPos() {
  let img = talkImgs[currentLoop];
  let maxW = width * 0.5 * talkTargetScales[currentLoop] * 1.05;
  let maxH = maxW * (img.height / img.width); 
  let margin = 20;
  talkX = random(maxW / 2 + margin, width - maxW / 2 - margin); 
  talkY = random(maxH / 2 + margin, height - maxH / 2 - margin);
}

// 第3輪專用：最多抽 30 次位置，讓 NO 避開對話框(+30px)範圍後確定位置
function pickRandomNoPosLoop3() {
  let img = talkImgs[currentLoop];
  let talkW = width * 0.5 * talkTargetScales[currentLoop];
  let talkH = talkW * (img.height / img.width);

  for (let attempt = 0; attempt < 30; attempt++) {
    noBtn.x = random(90, width - 90);
    noBtn.y = random(70, height - 70);
    if (abs(noBtn.x - talkX) >= talkW * 0.5 + 30 || abs(noBtn.y - talkY) >= talkH * 0.5 + 30) break;
  }
}

// 依目前輪數（currentLoop）生成該輪的 YES 與 NO 初始狀態
function setupButtonsForLoop() {
  yesList = [];

  // 【A part：第3輪】滿版 YES + NO 閃現
  if (currentLoop === 2) {
    let tempW = width * 0.12; // 算出 yes 按鈕大小
    let tempH = tempW * (btnYesImg.height / btnYesImg.width);
    let stepX = tempW * 0.92, stepY = tempH * 0.92; // 按鈕間距為按鈕寬高的 0.92 倍
    // 迴圈 r 列、c 行 填滿
    for (let r = 0; r <= ceil(height / stepY); r++) {
      for (let c = 0; c <= ceil(width / stepX); c++) {
        yesList.push({ x: c * stepX, y: r * stepY, appearOffset: random(0, 250), vibPhase: random(TWO_PI) });
      }
    }
    isNoVisibleLoop3 = false;
    pickRandomNoPosLoop3();
    return; // 第3輪建置完成，結束函式
  }

  // 【B part：第1、2輪】設定 NO 初始位置與出現時機（第1輪延遲1.2~3.2秒出現，第2輪同時出現）
  noBtn.x = random(100, width - 100);
  noBtn.y = random(100, height - 100);
  noBtn.appearOffset = (currentLoop === 0) ? random(1200, 3200) : 0;

  let count = yesCounts[currentLoop];
  let speedMult = speedMultipliers[currentLoop];

  // 生成 YES 按鈕（最多抽 50 次位置，確保彼此間距 > 80px 不重疊）
  for (let i = 0; i < count; i++) {
    let rx, ry;
    for (let attempt = 0; attempt < 50; attempt++) {
      rx = random(100, width - 100);
      ry = random(100, height - 100);
      if (!yesList.some(b => dist(rx, ry, b.x, b.y) < 80)) break;
    }

    yesList.push({
      x: rx, y: ry,
      angle: random(TWO_PI),
      speed: random(0.8, 2.2) * speedMult,
      turnRange: random(0.02, 0.06),
      offset: random(10000),
      noiseStep: random(0.005, 0.015), // Perlin noise
      appearOffset: (currentLoop === 0) ? i * 140 : 0, // 第 1 輪按鈕間隔 140ms 依序出現；第 2 輪 0ms 全部同時出現。
      pulsePhase: random(TWO_PI), // 按鈕開始時的放大縮小狀態（sin 波位置）
      pulseSpeed: random(0.035, 0.065) // 按鈕放大縮小一次的時間
    });
  }
}

function setup() {
  createCanvas(1200, 780);
  startTime = millis(); // 記下本輪開始的時間（毫秒）
  setRandomTalkPos();
  setupButtonsForLoop();
  bgmSound.play().catch(() => {}); // 進入 Stage 2 開始播放，.catch 防止自動播放被擋時報錯
}

// ==========================================
// 3. 畫面更新繪製函式（draw）
// ==========================================

// [工具 1] 圖片淡入（淡入完成後不再呼叫 tint，節省效能）
function drawSpriteWithFade(img, x, y, w, h, showTime, fadeTime) {
  if (showTime < fadeTime) {
    tint(255, map(showTime, 0, fadeTime, 0, 255));
    image(img, x, y, w, h);
    noTint();
  } else {
    image(img, x, y, w, h);
  }
}

// [工具 2] 按鈕轉彎、移動與四邊反彈（extraVx/extraVy 為按鈕間的排斥推力）
function updateWanderAndBounce(obj, speed, padX, padY, extraVx = 0, extraVy = 0) {
  obj.offset += obj.noiseStep;
  obj.angle += map(noise(obj.offset), 0, 1, -obj.turnRange, obj.turnRange);

  let vx = cos(obj.angle) * speed + extraVx;
  let vy = sin(obj.angle) * speed + extraVy;
  obj.x += vx;
  obj.y += vy;

  if (obj.x < padX || obj.x > width - padX) {
    obj.x = constrain(obj.x, padX, width - padX);
    obj.angle = atan2(vy, -vx);
  }
  if (obj.y < padY || obj.y > height - padY) {
    obj.y = constrain(obj.y, padY, height - padY);
    obj.angle = atan2(-vy, vx);
  }
}

// [工具 3] 繪製對話框（lerp 彈出放大 + sin 縮放）
function drawTalkBox() {
  talkEntryScale = lerp(talkEntryScale, talkTargetScales[currentLoop], 0.08);
  let totalScale = talkEntryScale * (1 + sin(frameCount * 0.05) * 0.05);
  let img = talkImgs[currentLoop];
  let talkW = width * 0.5 * totalScale;

  imageMode(CENTER);
  image(img, talkX, talkY, talkW, talkW * (img.height / img.width));
}

// 依時間軸（elapsed）決定各元件出場時機與前後圖層順序
function draw() {
  background(0);
  let elapsed = millis() - startTime; // 本輪從開始到現在經過的毫秒數

  imageMode(CORNER);
  drawSpriteWithFade(bgImgs[currentLoop], 0, 0, width, height, elapsed, bgFadeDuration);

  // 對話框出現時，播放變態藥師語音一次
  if (elapsed >= talkDelay && !hasPlayedVoice) {
    voiceSounds[currentLoop].play().catch(() => {});
    hasPlayedVoice = true;
  }

  // 第1、2輪：對話框先畫，所以會在按鈕下層；第3輪：滿5秒後改交給 drawLoop3Buttons 畫在 YES 上層
  if (elapsed >= talkDelay && (currentLoop < 2 || elapsed < btnDelay)) {
    drawTalkBox();
  }
  if (elapsed < btnDelay) return; // 未滿 5 秒前不畫按鈕

  // 第3輪滿版 YES 開始出現時，循環播放喘氣音效
  if (currentLoop === 2 && !hasPlayedBreathing) {
    breathingSound.play().catch(() => {});
    hasPlayedBreathing = true;
  }

  let btnElapsed = elapsed - btnDelay; // 按鈕出現後經過的毫秒數
  imageMode(CENTER);
  yesW = width * 0.12;
  yesH = yesW * (btnYesImg.height / btnYesImg.width);
  noW = width * 0.07;
  noH = noW * (btnNoImg.height / btnNoImg.width);

  if (currentLoop === 2) {
    drawLoop3Buttons(elapsed, btnElapsed);
  } else {
    drawWanderButtons(btnElapsed);
  }
}

// [第3輪繪製] 圖層從底到頂：滿版震動 YES → 對話框 → 閃現 NO
function drawLoop3Buttons(elapsed, btnElapsed) {
  // 底層：滿版震動的 YES
  for (let yBtn of yesList) {
    let showTime = btnElapsed - yBtn.appearOffset;
    if (showTime < 0) continue;
    let drawX = yBtn.x + sin(frameCount * 0.55 + yBtn.vibPhase) * 5;
    let drawY = yBtn.y + cos(frameCount * 0.48 + yBtn.vibPhase * 1.3) * 4;
    drawSpriteWithFade(btnYesImg, drawX, drawY, yesW, yesH, showTime, 200);
  }

  // 中層：壓在滿版 YES 上的對話框
  if (elapsed >= talkDelay) drawTalkBox();

  // 頂層：淡入震動 → 淡出消失 → 換新位置的 NO
  if (btnElapsed >= noCycleStart) {
    let cycleTime = (btnElapsed - noCycleStart) % (noShowDuration + noHideDuration);
    let visible = cycleTime < noShowDuration;
    if (visible && !isNoVisibleLoop3) pickRandomNoPosLoop3(); // 從隱藏變顯示的瞬間，重抽新位置
    isNoVisibleLoop3 = visible;

    if (isNoVisibleLoop3) {
      let fadeEdge = 220; // 出現與消失前 220ms 做柔化淡入淡出
      let alpha = cycleTime < fadeEdge ? map(cycleTime, 0, fadeEdge, 0, 255)
                : cycleTime > noShowDuration - fadeEdge ? map(cycleTime, noShowDuration - fadeEdge, noShowDuration, 255, 0)
                : 255;

      let drawNoX = noBtn.x + sin(frameCount * 0.65) * 6;
      let drawNoY = noBtn.y + cos(frameCount * 0.55) * 5;
      if (alpha < 255) tint(255, alpha);
      image(btnNoImg, drawNoX, drawNoY, noW, noH);
      if (alpha < 255) noTint();
    }
  }
}

// [第1、2輪繪製] 圖層從底到頂：對話框 → 互相排斥移動的 YES → 自由移動的 NO
function drawWanderButtons(btnElapsed) {
  let fadeTime = (currentLoop === 0) ? 350 : 250;

  for (let i = 0; i < yesList.length; i++) {
    let yBtn = yesList[i];
    let showTime = btnElapsed - yBtn.appearOffset;
    if (showTime < 0) continue;

    // 第2輪才開啟縮放（0.68倍 ~ 1.32倍），第1輪維持原尺寸 1
    let scaleFactor = (currentLoop === 1) ? 1 + sin(frameCount * yBtn.pulseSpeed + yBtn.pulsePhase) * 0.32 : 1;
    let pushX = 0, pushY = 0;

    // 計算與其他已出現 YES 的距離，小於 85px 就產生排斥力推開，避免過度重疊
    for (let j = 0; j < yesList.length; j++) {
      if (i === j || btnElapsed < yesList[j].appearOffset) continue;
      let d = dist(yBtn.x, yBtn.y, yesList[j].x, yesList[j].y);
      if (d > 0 && d < 85) {
        let push = (85 - d) / 85 * 0.6;
        pushX += ((yBtn.x - yesList[j].x) / d) * push;
        pushY += ((yBtn.y - yesList[j].y) / d) * push;
      }
    }

    updateWanderAndBounce(yBtn, yBtn.speed, yesW * scaleFactor * 0.41, yesH * scaleFactor * 0.45, pushX, pushY);
    drawSpriteWithFade(btnYesImg, yBtn.x, yBtn.y, yesW * scaleFactor, yesH * scaleFactor, showTime, fadeTime);
  }

  // 最後畫 NO，確保 NO 永遠在 YES 上層
  if (btnElapsed >= noBtn.appearOffset) {
    let noScale = (currentLoop === 1) ? 1 + sin(frameCount * 0.05) * 0.28 : 1;
    updateWanderAndBounce(noBtn, noBaseSpeed * speedMultipliers[currentLoop], noW * noScale * 0.41, noH * noScale * 0.45);
    drawSpriteWithFade(btnNoImg, noBtn.x, noBtn.y, noW * noScale, noH * noScale, btnElapsed - noBtn.appearOffset, fadeTime);
  }
}

// ==========================================
// 4. 滑鼠點擊判定（點中 NO 進下一輪，點中 YES 進壞結局）
// ==========================================

function mousePressed() {
  let elapsed = millis() - startTime;
  if (elapsed < btnDelay) return; // 按鈕還沒出現前點擊無效
  let btnElapsed = elapsed - btnDelay;

  // 優先判定是否點中 NO（第3輪必須在可見狀態下才能點）
  let canClickNo = (currentLoop === 2) ? isNoVisibleLoop3 : (btnElapsed >= noBtn.appearOffset);
  if (canClickNo && abs(mouseX - noBtn.x) < noW / 2 && abs(mouseY - noBtn.y) < noH / 2) {
    voiceSounds[currentLoop].pause(); 
    voiceSounds[currentLoop].currentTime = 0;

    if (currentLoop < 2) {
      currentLoop++;
      startTime = millis();
      talkEntryScale = 0;
      hasPlayedVoice = false; 
      setRandomTalkPos();
      setupButtonsForLoop();
    } else {
      breathingSound.pause(); 
      breathingSound.currentTime = 0;
      bgmSound.pause(); // 離開 Stage 2 停播
      bgmSound.currentTime = 0;
      window.location.href = '../stage3/'; // 第3輪也拒絕成功 → 前往 Stage 3
    }
    return;
  }

  // 判定是否誤觸任何一顆已出現的 YES
  for (let yBtn of yesList) {
    if (btnElapsed >= yBtn.appearOffset && abs(mouseX - yBtn.x) < yesW / 2 && abs(mouseY - yBtn.y) < yesH / 2) {
      voiceSounds[currentLoop].pause(); 
      breathingSound.pause(); 
      bgmSound.pause(); // 離開 Stage 2 停播
      bgmSound.currentTime = 0;
      window.location.href = '../end-bad1/'; // 點中 YES → 進入壞結局 1
      return;
    }
  }
}
