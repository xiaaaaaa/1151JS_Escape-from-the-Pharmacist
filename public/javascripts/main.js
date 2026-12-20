let mainBgImg;
let mainBtnImg;
let mainBgm;

const startButton = { x: 480, y: 465, w: 240, h: 102 };
const mainBgmStartTime = 3;

function preload() {
  mainBgImg = loadImage('../../images/Main/main.png');
  mainBtnImg = loadImage('../../images/Main/main-btn.png');
  mainBgm = loadSound('../../bgms/main-bgm.mp3');
}

function setup() {
  createCanvas(1200, 780);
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
  image(mainBtnImg, 150, -10, 320, 136);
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