let bgLoop1;
let talkLoop1;
let btnNoImg;
let btnYesImg;

// 時間設定（毫秒）
let talkDelay = 1000;
let btnDelay = 2500;
let startTime;

let talkEntryScale = 0; // 對話框進場縮放值（從 0 開始）

let noX, noY;
let noSpeed = 1.5;
let noAngle = 0.8;
let noOffset = 0;

let yesList = [];
let yesCount = 30;

function preload() {
  bgLoop1 = loadImage('../../images/Stage2/Stage2-background-Loop1.png');
  talkLoop1 = loadImage('../../images/Stage2/Stage2-talk-Loop1.svg');
  btnNoImg = loadImage('../../images/Stage2/Stage2-no.png');
  btnYesImg = loadImage('../../images/Stage2/Stage2-yes.png');
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  startTime = millis();

  noX = width * 0.5;
  noY = height * 0.7;

  for (let i = 0; i < yesCount; i++) {
    yesList.push({
      x: random(width * 0.1, width * 0.9),
      y: random(height * 0.1, height * 0.9),
      angle: random(TWO_PI),
      speed: random(0.8, 2.2),
      turnRange: random(0.02, 0.06),
      offset: random(10000),
      noiseStep: random(0.005, 0.015)
    });
  }
}

function draw() {
  background(0);
  let elapsed = millis() - startTime;

  // 1. 背景
  imageMode(CORNER);
  image(bgLoop1, 0, 0, width, height);

  // 2. 對話框
  if (elapsed >= talkDelay) {
    talkEntryScale = lerp(talkEntryScale, 0.8, 0.08);
    let pulse = sin(frameCount * 0.05) * 0.05 * talkEntryScale;
    let totalScale = talkEntryScale + pulse;

    imageMode(CENTER);
    let talkW = width * 0.5 * totalScale;
    let talkH = talkW * (talkLoop1.height / talkLoop1.width);
    image(talkLoop1, width / 2, height * 0.3, talkW, talkH);
  }

  // 3. YES 與 NO 按鈕
  if (elapsed >= btnDelay) {
    imageMode(CENTER);

    let yesW = width * 0.12;
    let yesH = yesW * (btnYesImg.height / btnYesImg.width);

    for (let yBtn of yesList) {
      yBtn.offset += yBtn.noiseStep;
      yBtn.angle += map(noise(yBtn.offset), 0, 1, -yBtn.turnRange, yBtn.turnRange);

      let vx = cos(yBtn.angle) * yBtn.speed;
      let vy = sin(yBtn.angle) * yBtn.speed;
      yBtn.x += vx;
      yBtn.y += vy;

      if (yBtn.x < yesW / 2) {
        yBtn.x = yesW / 2;
        yBtn.angle = atan2(vy, -vx);
      } else if (yBtn.x > width - yesW / 2) {
        yBtn.x = width - yesW / 2;
        yBtn.angle = atan2(vy, -vx);
      }

      if (yBtn.y < yesH / 2) {
        yBtn.y = yesH / 2;
        yBtn.angle = atan2(-vy, vx);
      } else if (yBtn.y > height - yesH / 2) {
        yBtn.y = height - yesH / 2;
        yBtn.angle = atan2(-vy, vx);
      }

      image(btnYesImg, yBtn.x, yBtn.y, yesW, yesH);
    }

    let noW = width * 0.07;
    let noH = noW * (btnNoImg.height / btnNoImg.width);

    noOffset += 0.008;
    noAngle += map(noise(noOffset), 0, 1, -0.04, 0.04);

    let vx = cos(noAngle) * noSpeed;
    let vy = sin(noAngle) * noSpeed;
    noX += vx;
    noY += vy;

    if (noX < noW / 2) {
      noX = noW / 2;
      noAngle = atan2(vy, -vx);
    } else if (noX > width - noW / 2) {
      noX = width - noW / 2;
      noAngle = atan2(vy, -vx);
    }

    if (noY < noH / 2) {
      noY = noH / 2;
      noAngle = atan2(-vy, vx);
    } else if (noY > height - noH / 2) {
      noY = height - noH / 2;
      noAngle = atan2(-vy, vx);
    }

    image(btnNoImg, noX, noY, noW, noH);
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}