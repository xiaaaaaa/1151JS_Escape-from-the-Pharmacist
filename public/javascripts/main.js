let mainBgImg;
let mainBtnImg;
let mainBgm;

const startButton = { x: 590, y: 438, w: 320, h: 136 };
const mainBgmStartTime = 3;

function preload() {
  mainBgImg = loadImage('../../images/Main/main.png');
  mainBtnImg = loadImage('../../images/Main/main-btn.png');
  mainBgm = loadSound('../../bgms/main-bgm.mp3');
}

function setup() {
  createCanvas(1200, 780);
  createPortSelector('連接 Arduino 1', 12);
  createPortSelector('連接 Arduino 2', 152);
  playMainBgm();
}

function draw() {
  image(mainBgImg, 0, 0, width, height);

  const hovered = isMouseIn(startButton);
  const scaleFactor = hovered ? 1.06 : 1;

  push();
  translate(startButton.x + startButton.w / 2, startButton.y + startButton.h / 2);
  scale(scaleFactor);
  imageMode(CENTER);
  image(mainBtnImg, 0, 0, startButton.w, startButton.h);
  pop();

  cursor(hovered ? HAND : ARROW);
}

function mousePressed() {
  userStartAudio();
  if (!mainBgm.isPlaying()) {
    playMainBgm();
  }

  if (isMouseIn(startButton)) {
    window.location.href = '../stage1/index.html';
  }
}

function playMainBgm() {
  mainBgm.loop(0, 1, 1, mainBgmStartTime);
}

function isMouseIn(box) {
  return mouseX >= box.x && mouseX <= box.x + box.w &&
    mouseY >= box.y && mouseY <= box.y + box.h;
}

function createPortSelector(label, x) {
  const button = createButton(label);
  button.position(x, 8);
  button.addClass('port-selector');
  button.attribute('title', '選取 Arduino 裝置，進入 Stage 1 後自動連線');
  button.mousePressed(selectArduinoPort);
}

async function selectArduinoPort() {
  if (!('serial' in navigator)) {
    console.error('此瀏覽器不支援 Web Serial API');
    return;
  }

  try {
    await navigator.serial.requestPort();
  } catch (error) {
    console.error('Arduino 裝置選取失敗:', error);
  }
}