let bgImg;
let endingMessage = '因為沉默與缺乏證據，惡意並沒有\n停止，只是轉移到下一個人身上...';
let typingSpeed = 130; // 每個字出現的間隔毫秒數（數字越小打字越快）

let charIndex = 0;
let lastTypeTime = 0;
let isTypingFinished = false;
let finishTime = 0;

// 重新開始按鈕座標與尺寸（1200 x 780 基準）
let btnRestart = { x: 505, y: 363, w: 200, h: 65 };


function preload() {
  bgImg = loadImage('../../images/End/End-badEnding2.jpg');
}


function setup() {
  createCanvas(1200, 780);
  textFont('Microsoft JhengHei, PingFang TC, sans-serif');
  lastTypeTime = millis();
}


function draw() {
  background(20);

  // 繪製壞結局 1 背景圖
  if (bgImg) {
    image(bgImg, 0, 0, width, height);
  }

  // 打字機計時邏輯
  if (!isTypingFinished) {
    if (millis() - lastTypeTime >= typingSpeed) {
      charIndex++;
      lastTypeTime = millis();

      // 全部文字都打完了
      if (charIndex >= endingMessage.length) {
        isTypingFinished = true;
        finishTime = millis(); // 紀錄打完字的時間點，用來計算按鈕淡入
      }
    }
  }

  // 繪製左下角打字機文字
  drawTypewriterText();

  // 打完字並停頓 0.4 秒 (400ms) 後，讓右下角按鈕慢慢浮現
  let btnAlpha = 0;
  if (isTypingFinished) {
    let elapsedAfterFinish = millis() - finishTime;
    if (elapsedAfterFinish > 400) {
      // 花 1.5 秒 (1500ms) 從透明 (0) 慢慢浮現到完全不透明 (255)
      btnAlpha = constrain(map(elapsedAfterFinish - 400, 0, 1500, 0, 255), 0, 255);
      drawRestartButton(btnAlpha);
    }
  }


  let canClick = btnAlpha > 50 && isMouseIn(btnRestart);
  cursor(canClick ? HAND : ARROW);
}

// ================= 滑鼠點擊互動 =================
function mousePressed() {
  // 確保按鈕已經浮現出來才能點擊
  if (isTypingFinished && millis() - finishTime > 400 && isMouseIn(btnRestart)) {
    window.location.href = '../stage1/index.html';
  }
}

// ================= 畫面元件繪製小工具 =================
function drawTypewriterText() {
  push();
  let currentStr = endingMessage.substring(0, charIndex);

  // 還在打字時加上閃爍游標
  if (!isTypingFinished && frameCount % 40 < 20) {
    currentStr += '▍';
  }

  textSize(32);
  textStyle(BOLD);
  textAlign(LEFT, TOP);
  textLeading(52); // 兩行文字之間的行距

  let textX = 65;
  let textY = 615;

  // 先畫一層深色文字陰影，確保白字在任何背景下都清楚
  noStroke();
  fill(0, 0, 0, 230);
  text(currentStr, textX + 3, textY + 3);

  // 再畫上白色主文字
  fill(255, 255, 255);
  text(currentStr, textX, textY);
  pop();
}

function drawRestartButton(alpha) {
  push();
  // 搭配一點點由下往上浮起的微動畫（從 +10px 回到原位）
  let offsetY = map(alpha, 0, 255, 10, 0);
  let btnY = btnRestart.y + offsetY;

  let hovered = alpha > 200 && isMouseIn({ x: btnRestart.x, y: btnY, w: btnRestart.w, h: btnRestart.h });

  if (hovered) {
    fill(220, 38, 38, alpha);
  } else {
    fill(185, 28, 28, alpha * 0.88);
  }
  stroke(255, 255, 255, alpha * 0.75);
  strokeWeight(2);
  rect(btnRestart.x, btnY, btnRestart.w, btnRestart.h, 10);

  noStroke();
  fill(255, 255, 255, alpha);
  textSize(22);
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  text('重新開始', btnRestart.x + btnRestart.w / 2, btnY + btnRestart.h / 2);
  pop();
}

function isMouseIn(box) {
  return mouseX >= box.x && mouseX <= box.x + box.w &&
         mouseY >= box.y && mouseY <= box.y + box.h;
}