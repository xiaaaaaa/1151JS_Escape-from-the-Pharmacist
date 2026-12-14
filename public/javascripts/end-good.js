let bgImg;
let imgChatBubble;  
let imgSummaryCard; 
let imgBtnRenew;    

let bubbleIndex = 0;
let lastSwitchTime = 0;
let showSummary = false; // 是否已點擊下方按鈕打開總結卡片
const switchInterval = 2500;

// 依角色設定頭上座標 x, y 與氣泡寬高 w, h
let goodEndingDialogues = [
  {
    speaker: '變態藥師',
    color: [107, 114, 128],
    box: { x: 380, y: 100, w: 340, h: 125 }, 
    text: '「我只是要測試過期藥品的藥效~」'
  },
  {
    speaker: '變態藥師',
    color: [107, 114, 128],
    box: { x: 380, y: 100, w: 340, h: 125 },
    text: '「只是開開玩笑嘛!」'
  },
  {
    speaker: '受害者 A',
    color: [236, 72, 153],
    box: { x: 95, y: 325, w: 395, h: 145 },
    text: '「謝謝妳留下證據報警！之前我怕沒人相信，一直不敢說出口……」'
  },
  {
    speaker: '藥師公會代表',
    color: [37, 99, 235],
    box: { x: 700, y: 325, w: 395, h: 140 },
    text: '「我們會全力配合檢警調查並提供受害者協助。」'
  },
  {
    speaker: '受害者 B',
    color: [236, 72, 153],
    box: { x: 95, y: 325, w: 395, h: 145 },
    text: '「這次一定要讓他在法庭上為自己的行為付出代價！」'
  },
  {
    speaker: '藥師公會代表',
    color: [37, 99, 235],
    box: { x: 700, y: 315, w: 415, h: 160 }, 
    text: '「經藥師懲戒委員會決議，陳慶鴻違反藥師法，併處廢止執業執照與藥師證書。」'
  }
];

let btnBottomRenew  = { x: 485, y: 670, w: 230, h: 85 };
let summaryCardBox  = { x: 225, y: 200, w: 750, h: 360 };
let btnSummaryRenew = { x: 485, y: 550, w: 230, h: 85 };


function preload() {
  bgImg          = loadImage('../../images/End/End-goodEnding.jpg');
  imgChatBubble  = loadImage('../../images/Stage1-1/Stage1-playerChatBox-S.png');
  imgSummaryCard = loadImage('../../images/Stage1-1/Stage1-ansBox-XL.png');
  imgBtnRenew    = loadImage('../../images/End/End-Btn-reNew.png');
}


function setup() {
  createCanvas(1200, 780);
  textFont('Microsoft JhengHei, PingFang TC, sans-serif');
  lastSwitchTime = millis();
}


function draw() {
  background(20);

  // 繪製好結局背景圖
  if (bgImg) {
    image(bgImg, 0, 0, width, height);
  }

  if (!showSummary) {
    // 無限循環對話（使用 % 餘數讓播完最後一句自動回到第 0 句）
    if (millis() - lastSwitchTime >= switchInterval) {
      bubbleIndex = (bubbleIndex + 1) % goodEndingDialogues.length;
      lastSwitchTime = millis();
    }


    // 1. 繪製目前說話角色頭上的對話氣泡
    drawRoleSpeechBubble(goodEndingDialogues[bubbleIndex]);

    // 2. 「再重生...」按鈕
    drawImageButton(btnBottomRenew, imgBtnRenew, true);
  } else {
    // 點擊按鈕後，跳出總結卡片
    drawSummaryOverlay();
  }

  // 更新滑鼠游標
  let canClick = (!showSummary && isMouseIn(btnBottomRenew)) ||
                 (showSummary && isMouseIn(btnSummaryRenew));
  cursor(canClick ? HAND : ARROW);
}

// ================= 滑鼠點擊互動 =================
function mousePressed() {
  if (!showSummary) {
    // 第一階段：點擊畫面下方的「再重生...」按鈕 -> 跳出總結卡片
    if (isMouseIn(btnBottomRenew)) {
      showSummary = true;
      return;
    }
  } else {
    // 第二階段：看完總結卡片後，點擊總結卡片下方的按鈕 -> 回到主畫面
    if (isMouseIn(btnSummaryRenew)) {
      window.location.href = '../main/index.html';
      return;
    }
  }
}

// ================= 畫面元件繪製小工具 =================
function drawRoleSpeechBubble(data) {
  push();
  let r = data.color[0];
  let g = data.color[1];
  let b = data.color[2];
  let box = data.box;

  // 氣泡切換時前 0.22 秒的微幅彈出縮放效果
  let elapsed = millis() - lastSwitchTime;
  let scaleFactor = elapsed < 220 ? map(elapsed, 0, 220, 0.92, 1.0) : 1.0;

  let centerX = box.x + box.w / 2;
  let centerY = box.y + box.h / 2;
  translate(centerX, centerY);
  scale(scaleFactor);
  translate(-centerX, -centerY);

  // 1. Stage1-playerChatBox-S.png
  if (imgChatBubble) {
    image(imgChatBubble, box.x, box.y, box.w, box.h);
  }

  // 2. Speaker 標籤（放在氣泡左上角）
  // textSize(14);
  // textStyle(BOLD);
  // let tagW = textWidth(data.speaker) + 24;
  // noStroke();
  // fill(r, g, b);
  // rect(box.x + 28, box.y + 4, tagW, 26, 13);

  // fill(255);
  // textAlign(CENTER, CENTER);
  // text(data.speaker, box.x + 28 + tagW / 2, box.y + 17);

  // 3. 對話內文
  fill(60, 48, 36);
  textSize(16);
  textStyle(BOLD);
  textAlign(LEFT, TOP);
  drawChineseText(
    data.text,
    box.x + 38,
    box.y + 43,
    box.w - 68,
    23
  );
  pop();
}


// 總結卡片
function drawSummaryOverlay() {
  push();
  // 背景微暗遮罩，凸顯總結卡片
  fill(0, 0, 0, 135);
  noStroke();
  rect(0, 0, width, height);

  // 1. 繪製總結卡片底圖（Stage1-ansBox-XL.png）
  if (imgSummaryCard) {
    image(imgSummaryCard, summaryCardBox.x, summaryCardBox.y, summaryCardBox.w, summaryCardBox.h);
  }

  // 2. 標題
  noStroke();
  fill(140, 55, 35);
  textSize(26);
  textStyle(BOLD);
  textAlign(CENTER, TOP);
  text('打破沉默，終止惡意', summaryCardBox.x + summaryCardBox.w / 2, summaryCardBox.y + 85);

  // 3. 總結內文
  fill(60, 48, 36);
  textSize(17);
  textStyle(BOLD);
  textAlign(LEFT, TOP);
  let summaryText = '因為你的警覺與果斷報警，水壺裡殘留的藥物成為重要證據，不僅讓加害者遭到懲處，更讓過去不敢發聲的受害者看見了希望。面對職場與生活中的不對等權力，你的勇敢打破了沉默。';
  drawChineseText(
    summaryText,
    summaryCardBox.x + 75,
    summaryCardBox.y + 140,
    summaryCardBox.w - 150,
    30
  );

  // 4. 總結卡片下方的「再重生...」按鈕
  drawImageButton(btnSummaryRenew, imgBtnRenew, true);
  pop();
}

// 圖片按鈕繪製工具（放大 1.06 倍）
function drawImageButton(btn, img, isInteractive = true) {
  if (!img) return;

  push();
  let hovered = isInteractive && isMouseIn(btn);
  let scaleFactor = hovered ? 1.06 : 1.0;

  let centerX = btn.x + btn.w / 2;
  let centerY = btn.y + btn.h / 2;

  translate(centerX, centerY);
  scale(scaleFactor);
  imageMode(CENTER);
  image(img, 0, 0, btn.w, btn.h);
  pop();
}

// ================= 中文自動換行工具函式 =================
function drawChineseText(str, x, y, maxWidth, lineHeight) {
  let line = '';
  let currentY = y;

  for (let i = 0; i < str.length; i++) {
    let testLine = line + str[i];
    if (textWidth(testLine) > maxWidth && i > 0) {
      text(line, x, currentY);
      line = str[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  text(line, x, currentY);
}

function isMouseIn(box) {
  return mouseX >= box.x && mouseX <= box.x + box.w &&
         mouseY >= box.y && mouseY <= box.y + box.h;
}