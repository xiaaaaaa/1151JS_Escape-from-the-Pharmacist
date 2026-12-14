let bgImg;
let bubbleIndex = 0;
let lastSwitchTime = 0;
let isDialogFinished = false;
const switchInterval = 2000;

let goodEndingDialogues = [
  {
    speaker: '變態藥師',
    color: [107, 114, 128],
    text: '「我只是要測試過期藥品的藥效~」'
  },
  {
    speaker: '變態藥師',
    color: [107, 114, 128],
    text: '「只是開開玩笑嘛!」'
  },
  {
    speaker: '受害者 A',
    color: [236, 72, 153],
    text: '「謝謝妳留下證據報警！之前我怕沒人相信，一直不敢說出口……」'
  },
  {
    speaker: '藥師公會代表',
    color: [37, 99, 235],
    text: '「我們會全力配合檢警調查並提供受害者協助。」'
  },
  {
    speaker: '受害者 B',
    color: [236, 72, 153],
    text: '「這次一定要讓他在法庭上為自己的行為付出代價！」'
  },
  {
    speaker: '藥師公會代表',
    color: [37, 99, 235],
    text: '「經藥師懲戒委員會決議，陳慶鴻違反藥師法，併處廢止執業執照與藥師證書。」'
  }
];


// 畫布上的按鈕與對話框尺寸（1200 x 780 基準）
let bubbleBox  = { x: 240, y: 520, w: 720, h: 155 };
let summaryBox = { x: 275, y: 210, w: 650, h: 360 };
let btnRestart = { x: 500, y: 490, w: 200, h: 52 };

function preload() {
  bgImg = loadImage('../../images/End/End-goodEnding.jpg');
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

  if (!isDialogFinished) {
    // 2秒後切換下一句對話
    if (millis() - lastSwitchTime >= switchInterval) {
      bubbleIndex++;
      lastSwitchTime = millis();

      // 播完最後一句就停止對話，切換成總結框
      if (bubbleIndex >= goodEndingDialogues.length) {
        isDialogFinished = true;
      }
    }

    // 繪製對話氣泡
    if (!isDialogFinished) {
      drawSpeechBubble(goodEndingDialogues[bubbleIndex]);
    }
  } else {
    // 對話結束顯示重新開始按鈕
    drawSummaryBox();
  }

  let canClick = isDialogFinished && isMouseIn(btnRestart);
  cursor(canClick ? HAND : ARROW);
}

// ================= 滑鼠點擊互動 =================
function mousePressed() {
  if (isDialogFinished && isMouseIn(btnRestart)) {
    window.location.href = '../stage1/index.html';
  }
}



// ================= 畫面元件繪製小工具 =================
function drawSpeechBubble(data) {
  push();
  let r = data.color[0];
  let g = data.color[1];
  let b = data.color[2];
  // 氣泡切換時前 0.25 秒的微幅彈出縮放效果
  let elapsed = millis() - lastSwitchTime;
  let scaleFactor = elapsed < 250 ? map(elapsed, 0, 250, 0.94, 1.0) : 1.0;

  let centerX = bubbleBox.x + bubbleBox.w / 2;
  let centerY = bubbleBox.y + bubbleBox.h / 2;
  translate(centerX, centerY);
  scale(scaleFactor);
  translate(-centerX, -centerY);

  // 氣泡陰影
  noStroke();
  fill(0, 0, 0, 70);
  rect(bubbleBox.x + 4, bubbleBox.y + 6, bubbleBox.w, bubbleBox.h, 20);

  // 氣泡主體與外框
  fill(255, 255, 255, 248);
  stroke(r, g, b);
  strokeWeight(4);
  rect(bubbleBox.x, bubbleBox.y, bubbleBox.w, bubbleBox.h, 20);

  // 氣泡下方小三角形
  fill(255, 255, 255, 248);
  stroke(r, g, b);
  strokeWeight(4);
  triangle(
    centerX - 16, bubbleBox.y + bubbleBox.h,
    centerX + 16, bubbleBox.y + bubbleBox.h,
    centerX, bubbleBox.y + bubbleBox.h + 18
  );
  // 用白色細條遮住三角形上緣重疊的線條
  noStroke();
  fill(255, 255, 255, 248);
  rect(centerX - 14, bubbleBox.y + bubbleBox.h - 3, 28, 6);

  // Speaker 標籤
  textSize(15);
  textStyle(BOLD);
  let tagW = textWidth(data.speaker) + 28;
  fill(r, g, b);
  rect(bubbleBox.x + 28, bubbleBox.y + 20, tagW, 30, 15);

  fill(255);
  textAlign(CENTER, CENTER);
  text(data.speaker, bubbleBox.x + 28 + tagW / 2, bubbleBox.y + 35);

  // 對話內文
  fill(31, 41, 55);
  textSize(19);
  textStyle(NORMAL);
  textAlign(LEFT, TOP);
  drawChineseText(
    data.text,
    bubbleBox.x + 28,
    bubbleBox.y + 66,
    bubbleBox.w - 56,
    28
  );
  pop();
}

function drawSummaryBox() {
  push();
  // 背景微暗遮罩，凸顯正中央總結框
  fill(0, 0, 0, 100);
  noStroke();
  rect(0, 0, width, height);

  // 總結卡片
  fill(255, 255, 255, 246);
  stroke(16, 185, 129);
  strokeWeight(4);
  rect(summaryBox.x, summaryBox.y, summaryBox.w, summaryBox.h, 18);

  // 標題
  noStroke();
  fill(5, 150, 105);
  textSize(28);
  textStyle(BOLD);
  textAlign(CENTER, TOP);
  text('打破沉默，終止惡意', summaryBox.x + summaryBox.w / 2, summaryBox.y + 34);

  // 內文
  fill(55, 65, 81);
  textSize(17);
  textStyle(NORMAL);
  textAlign(LEFT, TOP);
  let summaryText = '因為你的警覺與果斷報警，水壺裡殘留的藥物成為重要證據，不僅讓加害者遭到懲處，更讓過去不敢發聲的受害者看見了希望。面對職場與生活中的不對等權力，你的勇敢打破了沉默。';
  drawChineseText(
    summaryText,
    summaryBox.x + 42,
    summaryBox.y + 92,
    summaryBox.w - 84,
    32
  );

  // 重新開始遊戲按鈕
  let hovered = isMouseIn(btnRestart);
  fill(hovered ? '#059669' : '#10b981');
  noStroke();
  rect(btnRestart.x, btnRestart.y, btnRestart.w, btnRestart.h, 10);

  fill(255);
  textSize(18);
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  text('重新開始遊戲', btnRestart.x + btnRestart.w / 2, btnRestart.y + btnRestart.h / 2);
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