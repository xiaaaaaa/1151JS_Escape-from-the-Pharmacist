let bgImgs = [];
let talkImgs = [];
let btnNoImg;
let btnYesImg;

let currentLoop = 0;
let talkTargetScales = [0.65, 0.8, 0.8];

let bgFadeDuration = 1200;
let talkDelay = 1500;
let btnDelay = 5000;
let startTime;

let talkEntryScale = 0;

let noX, noY;
let noW, noH;
let noSpeed = 1.5;
let noAngle = 0.8;
let noOffset = 0;

let yesList = [];
let yesCount = 30;
let yesW, yesH;

function preload() {
  for (let i = 1; i <= 3; i++) {
    bgImgs.push(loadImage(`../../images/Stage2/Stage2-background-Loop${i}.png`));
    talkImgs.push(loadImage(`../../images/Stage2/Stage2-talk-Loop${i}.svg`));
  }
  btnNoImg = loadImage('../../images/Stage2/Stage2-no.png');
  btnYesImg = loadImage('../../images/Stage2/Stage2-yes.png');
}

function setup() {
  createCanvas(1200, 780);
  startTime = millis();

  noX = width * 0.5;
  noY = height * 0.7;

  let minStartDist = 90;
  for (let i = 0; i < yesCount; i++) {
    let rx, ry;
    for (let attempt = 0; attempt < 50; attempt++) {
      rx = random(100, width - 100);
      ry = random(100, height - 100);
      let tooClose = yesList.some(b => dist(rx, ry, b.x, b.y) < minStartDist);
      if (!tooClose) break;
    }

    yesList.push({
      x: rx,
      y: ry,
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

  // 背景
  let bgAlpha = map(elapsed, 0, bgFadeDuration, 0, 255, true);
  imageMode(CORNER);
  tint(255, bgAlpha);
  image(bgImgs[currentLoop], 0, 0, width, height);
  noTint();

  // 對話框
  if (elapsed >= talkDelay) {
    talkEntryScale = lerp(talkEntryScale, talkTargetScales[currentLoop], 0.08);
    let pulse = sin(frameCount * 0.05) * 0.05 * talkEntryScale;
    let totalScale = talkEntryScale + pulse;

    imageMode(CENTER);
    let currentTalk = talkImgs[currentLoop];
    let talkW = width * 0.5 * totalScale;
    let talkH = talkW * (currentTalk.height / currentTalk.width);
    image(currentTalk, width / 2, height * 0.3, talkW, talkH);
  }

  // 按鈕（0.3 秒快速漸入）
  if (elapsed >= btnDelay) {
    let btnAlpha = map(elapsed, btnDelay, btnDelay + 300, 0, 255, true);
    tint(255, btnAlpha);
    imageMode(CENTER);

    yesW = width * 0.12;
    yesH = yesW * (btnYesImg.height / btnYesImg.width);
    let padX = 60;
    let padY = 75;
    let repelDist = 95;

    for (let i = 0; i < yesList.length; i++) {
      let yBtn = yesList[i];
      yBtn.offset += yBtn.noiseStep;
      yBtn.angle += map(noise(yBtn.offset), 0, 1, -yBtn.turnRange, yBtn.turnRange);

      let vx = cos(yBtn.angle) * yBtn.speed;
      let vy = sin(yBtn.angle) * yBtn.speed;

      for (let j = 0; j < yesList.length; j++) {
        if (i === j) continue;
        let other = yesList[j];
        let d = dist(yBtn.x, yBtn.y, other.x, other.y);
        if (d > 0 && d < repelDist) {
          let push = (repelDist - d) / repelDist * 0.6;
          vx += ((yBtn.x - other.x) / d) * push;
          vy += ((yBtn.y - other.y) / d) * push;
        }
      }

      yBtn.x += vx;
      yBtn.y += vy;

      if (yBtn.x < padX) {
        yBtn.x = padX;
        yBtn.angle = atan2(vy, -vx);
      } else if (yBtn.x > width - padX) {
        yBtn.x = width - padX;
        yBtn.angle = atan2(vy, -vx);
      }

      if (yBtn.y < padY) {
        yBtn.y = padY;
        yBtn.angle = atan2(-vy, vx);
      } else if (yBtn.y > height - padY) {
        yBtn.y = height - padY;
        yBtn.angle = atan2(-vy, vx);
      }

      image(btnYesImg, yBtn.x, yBtn.y, yesW, yesH);
    }

    noW = width * 0.07;
    noH = noW * (btnNoImg.height / btnNoImg.width);
    let noPadX = 35;
    let noPadY = 75;

    noOffset += 0.008;
    noAngle += map(noise(noOffset), 0, 1, -0.04, 0.04);

    let vx = cos(noAngle) * noSpeed;
    let vy = sin(noAngle) * noSpeed;
    noX += vx;
    noY += vy;

    if (noX < noPadX) {
      noX = noPadX;
      noAngle = atan2(vy, -vx);
    } else if (noX > width - noPadX) {
      noX = width - noPadX;
      noAngle = atan2(vy, -vx);
    }

    if (noY < noPadY) {
      noY = noPadY;
      noAngle = atan2(-vy, vx);
    } else if (noY > height - noPadY) {
      noY = height - noPadY;
      noAngle = atan2(-vy, vx);
    }

    image(btnNoImg, noX, noY, noW, noH);
    noTint();
  }
}

function mousePressed() {
  let elapsed = millis() - startTime;
  if (elapsed < btnDelay) return;

  if (
    mouseX > noX - noW / 2 &&
    mouseX < noX + noW / 2 &&
    mouseY > noY - noH / 2 &&
    mouseY < noY + noH / 2
  ) {
    if (currentLoop < 2) {
      currentLoop++;
      startTime = millis();
      talkEntryScale = 0;
    } else {
      window.location.href = '../stage3/';
    }
    return;
  }

  for (let yBtn of yesList) {
    if (
      mouseX > yBtn.x - yesW / 2 &&
      mouseX < yBtn.x + yesW / 2 &&
      mouseY > yBtn.y - yesH / 2 &&
      mouseY < yBtn.y + yesH / 2
    ) {
      window.location.href = '../end-bad1/';
      return;
    }
  }
}