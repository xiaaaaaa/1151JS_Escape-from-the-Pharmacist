// ================= 狀態與素材變數 =================
let bgImg;
let imgBtnGiveUp;
let imgBtnWatch;
let imgBtnWatchResult;
let imgBtnPolice;
let imgDialogBox;

let isBottlePickedUp = false; // 是否已拿起水壺
let isObserved = false;       // 是否已點擊「觀察一下水壺」
let isAllDialogRead = false;  // 是否已讀完所有對話
let serialPorts = [];
let connectingPorts = new Set();
let lastBottleState = null;

// 分段對話內容
let bottleDialogLines = [
  '「奇怪……水裡怎麼有白白濁濁的沉澱物啊？」',
  '「而且昨天喝起來感覺有點苦澀，味道完全不像一般的開水……」'
];
let currentLineIndex = 0;

// 畫布上的按鈕座標與尺寸（1200 x 780 基準，可依圖片實際比例微調 w 和 h）
let btnObserve = { x: 800, y: 123, w: 320, h: 155 };
let dialogBox  = { x: 800, y: 220, w: 350, h: 200 };
let btnPolice  = { x: 800, y: 355, w: 320, h: 180 };
let btnGiveUp  = { x: 350, y: 585, w: 510, h: 180 };

// ================= 1. 預載圖片素材 =================
function preload() {
  bgImg             = loadImage('../../images/Stage3/Stage3-bedroom.jpg');
  imgBtnGiveUp      = loadImage('../../images/Stage3/Stage3-Btn-toBadEnd2.png');
  imgBtnWatch       = loadImage('../../images/Stage3/Stage3-Btn-watch.png');
  imgBtnWatchResult = loadImage('../../images/Stage3/Stage3-Btn-watchResult.png');
  imgBtnPolice      = loadImage('../../images/Stage3/Stage3-Btn-police.png');
  imgDialogBox      = loadImage('../../images/Stage1-1/Stage1-ansBox-M.png');
}

// ================= 2. 初始化畫布 (1200 * 780) =================
function setup() {
  createCanvas(1200, 780);
  textFont('Microsoft JhengHei, PingFang TC, sans-serif');
  reconnectArduino();
}

// ================= 3. 畫面繪製 =================
function draw() {
  background(20);

  // 繪製 Stage 3 臥室背景底圖（鋪滿 1200x780）
  if (bgImg) {
    image(bgImg, 0, 0, width, height);
  }

  // 1. 繪製「頭好暈…算了，準備去上班吧」圖片按鈕（滑鼠靠近會放大）
  drawImageButton(btnGiveUp, imgBtnGiveUp, true);

  // 2. 若已拿起水壺：繪製「觀察一下水壺」圖片按鈕
  if (isBottlePickedUp) {
    // 點擊觀察前顯示 watch，點擊後切換成 watchResult（且不再放大表示已點過）
    let currentWatchImg = isObserved ? imgBtnWatchResult : imgBtnWatch;
    drawImageButton(btnObserve, currentWatchImg, !isObserved);
  }

  // 3. 若已點擊觀察：顯示白白濁濁的對話框
  if (isObserved) {
    drawCloudyDialog();
  }

  // 4. 若已讀完所有對話：繪製「保留水壺並報警」圖片按鈕
  if (isAllDialogRead) {
    drawImageButton(btnPolice, imgBtnPolice, true);
  }

  // 滑鼠游標變化（移到可點擊元件上變成手指）
  updateCursor();
}

// ================= 4. Arduino 感測器觸發 =================
function keyPressed() {
  if (key === ' ') {
    onSensorPickupBottle();
  }
}

function onSensorPickupBottle() {
  if (isBottlePickedUp) return;
  isBottlePickedUp = true;
}

async function reconnectArduino() {
  if (!('serial' in navigator)) {
    console.error('此瀏覽器不支援 Web Serial API');
    return;
  }

  try {
    const ports = await navigator.serial.getPorts();
    await Promise.all(ports.map(port => openArduinoPort(port)));
  } catch (error) {
    console.error('Arduino 自動重連失敗:', error);
  }
}

async function openArduinoPort(port) {
  if (serialPorts.includes(port) || connectingPorts.has(port)) return;

  connectingPorts.add(port);
  try {
    await port.open({ baudRate: 9600 });
    const reader = port.readable.getReader();
    serialPorts.push(port);
    console.log('Arduino 連線成功');
    readArduino(reader, port);
  } catch (error) {
    console.error('Arduino 連線失敗:', error);
  } finally {
    connectingPorts.delete(port);
  }
}

async function readArduino(reader, port) {
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        const message = line.trim();
        console.log('Arduino:', message);
        handleArduinoMessage(message);
      }
    }
  } catch (error) {
    console.error('Arduino 訊號讀取失敗:', error);
  } finally {
    reader.releaseLock();

    try {
      await port.close();
    } catch (error) {
      console.error('Arduino 連線關閉失敗:', error);
    }

    serialPorts = serialPorts.filter(connectedPort => connectedPort !== port);
  }
}

function handleArduinoMessage(message) {
  if (message !== 'UP' && message !== 'DOWN') return;

  if (lastBottleState !== null && message !== lastBottleState) {
    onSensorPickupBottle();
  }
  lastBottleState = message;
}

// ================= 5. 滑鼠點擊互動 =================
function mousePressed() {
  // 1. 點擊底部放棄按鈕 -> 壞結局 2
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

  // 4. 點擊「保留水壺並報警」 -> 好結局
  if (isAllDialogRead && isMouseIn(btnPolice)) {
    window.location.href = '../end-good/index.html';
    return;
  }
}

// ================= 6. 圖片按鈕繪製工具（含滑鼠靠近放大效果） =================
function drawImageButton(btn, img, isInteractive = true) {
  if (!img) return;

  push();
  let hovered = isInteractive && isMouseIn(btn);
  // 滑鼠移上去時放大 1.06 倍，移開恢復 1.0 倍
  let scaleFactor = hovered ? 1.06 : 1.0;

  // 以按鈕中心點為基準進行縮放，才不會往右下角歪掉
  let centerX = btn.x + btn.w / 2;
  let centerY = btn.y + btn.h / 2;

  translate(centerX, centerY);
  scale(scaleFactor);
  imageMode(CENTER);
  image(img, 0, 0, btn.w, btn.h);
  pop();
}

// ================= 7. 對話框與文字換行 =================
// 對話框（ Stage1-ansBox-M.png ）
function drawCloudyDialog() {
  push();
  // 繪製對話框圖片
  if (imgDialogBox) {
    image(imgDialogBox, dialogBox.x, dialogBox.y, dialogBox.w, dialogBox.h);
  }

  // 對話內文（內縮一點邊距，避免壓到圖片外圍的筆刷毛邊）
  noStroke();
  fill(60, 48, 36);
  textSize(17);
  textStyle(BOLD);
  textAlign(LEFT, TOP);
  drawChineseText(
    bottleDialogLines[currentLineIndex],
    dialogBox.x + 45,
    dialogBox.y + 60,
    dialogBox.w - 90,
    26 // 每行行高
  );

  // 若還有下一句，右下角顯示「▼ 點擊繼續」
  if (!isAllDialogRead) {
    fill(130, 105, 80);
    textSize(14);
    textAlign(RIGHT, BOTTOM);
    text('▼ 點擊繼續', dialogBox.x + dialogBox.w - 45, dialogBox.y + dialogBox.h - 55);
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
  text(line, x, currentY);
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