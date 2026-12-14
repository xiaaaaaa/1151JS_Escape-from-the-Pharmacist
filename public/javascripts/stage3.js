// ================= 狀態與素材變數 =================
let bgImg;
let isBottlePickedUp = false; // 是否已拿起水壺
let isObserved = false;       // 是否已點擊「觀察一下水壺」
let isAllDialogRead = false;  // 是否已讀完所有對話

// 分段對話內容
let bottleDialogLines = [
  '「奇怪……水裡怎麼有白白濁濁的沉澱物啊？」',
  '「而且昨天喝起來感覺有點苦澀，味道完全不像一般的開水……」'
];
let currentLineIndex = 0;

// 畫布上的按鈕座標與尺寸（1200 x 780 基準）
let btnObserve = { x: 800, y: 170, w: 320, h: 55 };
let btnPolice = { x: 800, y: 410, w: 320, h: 55 };
let btnGiveUp = { x: 300, y: 675, w: 600, h: 58 };
let dialogBox  = { x: 800, y: 245, w: 320, h: 145 };

// ================= 1. 圖片素材 =================
function preload() {
  // 請確認圖片檔名與路徑是否與你們 images 資料夾一致
  bgImg = loadImage('../../images/Stage3/Stage3-bedroom.jpg');
}

// ================= 2. 初始化畫布 (1200 * 780) =================
function setup() {
  createCanvas(1200, 780);
  textFont('Microsoft JhengHei, PingFang TC, sans-serif');
}

// ================= 3. 畫面繪製 =================
function draw() {
  background(20);

  // 繪製 Stage 3 臥室背景底圖（鋪滿 1200x780）
  if (bgImg) {
    image(bgImg, 0, 0, width, height);
  }



  // 繪製底部紅色按鈕
  drawButton(
    btnGiveUp,
    '頭好暈，應該是太累了…算了，準備去上班吧',
    color(185, 28, 28, 230),
    color(220, 38, 38, 255),
    color(252, 165, 165)
  );

  // 若已拿起水壺：顯示「觀察一下水壺」按鈕
  if (isBottlePickedUp) {
    let label = isObserved ? '已確認水質異常' : '觀察一下水壺';
    let baseCol = isObserved ? color(75, 85, 99, 210) : color(43, 108, 176, 235);
    let hoverCol = isObserved ? color(75, 85, 99, 210) : color(49, 130, 206, 255);
    drawButton(btnObserve, label, baseCol, hoverCol, color(144, 205, 244), !isObserved);
  }

  // 若已點擊觀察：顯示白白濁濁的對話框
  if (isObserved) {
    drawCloudyDialog();
  }

  // 若已讀完所有對話：顯示「保留水壺並立即報警」按鈕
  if (isAllDialogRead) {
    drawButton(
      btnPolice,
      '保留水壺並立即報警',
      color(47, 133, 90, 240),
      color(56, 161, 105, 255),
      color(154, 230, 180)
    );
  }

  // 滑鼠游標變化（移到可點擊元件上變成手指）
  updateCursor();
}

// ================= 4. 鍵盤與感測器觸發 =================
function keyPressed() {
  // 按下空白鍵模擬拿起水壺
  if (key === ' ' && !isBottlePickedUp) {
    onSensorPickupBottle();
  }
}

// 感測器接口（未來硬體感測器訊號進來直接呼叫這支函式）
function onSensorPickupBottle() {
  if (isBottlePickedUp) return;
  isBottlePickedUp = true;
}

// ================= 5. 滑鼠點擊互動 =================
function mousePressed() {
  // 1. 點擊底部紅色放棄按鈕 -> 壞結局 2
  if (isMouseIn(btnGiveUp)) {
    window.location.href = '../end-bad2/index.html';
    return;
  }

  // 2. 點擊「觀察一下水壺」
  if (isBottlePickedUp && !isObserved && isMouseIn(btnObserve)) {
    isObserved = true;
    currentLineIndex = 0;
    return;
  }

  // 3. 點擊白濁對話框 -> 切換下一句台詞
  if (isObserved && !isAllDialogRead && isMouseIn(dialogBox)) {
    if (currentLineIndex < bottleDialogLines.length - 1) {
      currentLineIndex++;
    }
    if (currentLineIndex === bottleDialogLines.length - 1) {
      isAllDialogRead = true; // 讀完最後一句，解鎖報警按鈕
    }
    return;
  }

  // 4. 點擊「保留水壺並立即報警」 -> 好結局
  if (isAllDialogRead && isMouseIn(btnPolice)) {
    window.location.href = '../end-good/index.html';
    return;
  }
}

// ================= 6. 畫面元件繪製小工具 =================
function drawButton(btn, label, baseColor, hoverColor, borderColor, isInteractive = true) {
  push();
  let hovered = isInteractive && isMouseIn(btn);
  fill(hovered ? hoverColor : baseColor);
  stroke(borderColor);
  strokeWeight(2);
  rect(btn.x, btn.y, btn.w, btn.h, 12);

  noStroke();
  fill(255);
  textSize(18);
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  text(label, btn.x + btn.w / 2, btn.y + btn.h / 2);
  pop();
}

//對話框
function drawCloudyDialog() {
  push();
  fill(240, 244, 248, 225);
  stroke(255, 255, 255, 240);
  strokeWeight(3);
  rect(dialogBox.x, dialogBox.y, dialogBox.w, dialogBox.h, 14);

  // 對話內文
  noStroke();
  fill(45, 55, 72);
  textSize(18);
  textAlign(LEFT, TOP);
  drawChineseText(
    bottleDialogLines[currentLineIndex],
    dialogBox.x + 18,
    dialogBox.y + 18,
    dialogBox.w - 36,
    28 // 每行行高
  );

  // 若還有下一句，右下角顯示「▼ 點擊繼續」
  if (!isAllDialogRead) {
    fill(100, 116, 139);
    textSize(15);
    textAlign(RIGHT, BOTTOM);
    text('▼ 點擊繼續', dialogBox.x + dialogBox.w - 16, dialogBox.y + dialogBox.h - 12);
  }
  pop();
}
// 中文自動換行工具函式
function drawChineseText(str, x, y, maxWidth, lineHeight) {
  let line = '';
  let currentY = y;

  for (let i = 0; i < str.length; i++) {
    let testLine = line + str[i];
    // 計算加上這個字後的總寬度，如果超過對話框寬度就換行
    if (textWidth(testLine) > maxWidth && i > 0) {
      text(line, x, currentY);
      line = str[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  text(line, x, currentY); // 畫出最後一行
}


function isMouseIn(box) {
  return mouseX >= box.x && mouseX <= box.x + box.w &&
         mouseY >= box.y && mouseY <= box.y + box.h;
}

function updateCursor() {
  let canClick =
    isMouseIn(btnGiveUp) ||
    (isBottlePickedUp && !isObserved && isMouseIn(btnObserve)) ||
    (isObserved && !isAllDialogRead && isMouseIn(dialogBox)) ||
    (isAllDialogRead && isMouseIn(btnPolice));

  cursor(canClick ? HAND : ARROW);
}