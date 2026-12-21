let bgImg;
let foregroundImg;

// HP 相關
let hp = Number(
    sessionStorage.getItem("stage1HP") ?? 100
);

sessionStorage.removeItem("stage1HP");

let hpBoxImg;
let hpImgs = [];

// 水滴相關
let waterImg;
let waterBoxImg;
let waterPercent = 0;
let waterDuration = 10000;
let lastWaterTime = 0;

// 手部相關
let handImg;
let handX;
let handSide;
let handActive = false;

let handSpeed = 5;
let handInterval = 7000;
let firstHandDelay = 5000;
let nextHandTime = 0;

let gameFinished = false;

let gameStartTime = 0;
let gameDuration = 60000;

// Arduino 相關變數
let serialPorts = [];
let connectingPorts = new Set();

let lastBottleState = null; // 新增：記錄上一次水瓶狀態

function preload() {

    let path1 = "../../images/Stage1-1/";
    let path2 = "../../images/Stage1-2/";

    // 載入藥局背景及櫃檯
    bgImg = loadImage(path1 + "Stage1-background.png");
    foregroundImg = loadImage(path1 + "Stage1-foreground.png");

    // 載入 HP 外框
    hpBoxImg = loadImage(path2 + "Stage1-HPBox.png");

    // 載入 HP10 到 HP100
    for (let i = 1; i <= 10; i++) {
        hpImgs[i] = loadImage(
            path2 + "Stage1-HP" + i * 10 + ".png"
        );
    }

    // 載入水滴
    waterImg = loadImage(path2 + "Stage1-water.png");
    waterBoxImg = loadImage(path2 + "Stage1-waterBox.png");

    // 載入手
    handImg = loadImage(path2 + "Stage1-hand.png");
}

function setup() {

    createCanvas(1200, 780);

    reconnectArduino();

    gameStartTime = millis();

    lastWaterTime = millis();

    // 遊戲開始 5 秒後才出現第一隻手
    nextHandTime = millis() + firstHandDelay;

    // Arduino 1 連線按鈕
    let connectButton1 = createButton("連接 Arduino 1");
    connectButton1.position(20, 5);
    connectButton1.mousePressed(connectArduino); 

    // Arduino 2 連線按鈕
    let connectButton2 = createButton("連接 Arduino 2");
    connectButton2.position(160, 5);
    connectButton2.mousePressed(connectArduino);
}

function draw() {

    background(0);

    imageMode(CORNER);

    // 藥局背景
    image(bgImg, 0, 0, width, height);

    // 前景櫃檯
    image(
        foregroundImg,
        0,
        height * 0.6,
        width,
        height * 0.4
    );

    if (!gameFinished) {
    updateWater();
    updateHand();

    if (!gameFinished && hp > 0 &&
        millis() - gameStartTime >= gameDuration) {

        gameFinished = true;
        window.location.href = "../stage2/";
    }
}

    // 繪製三個功能
    drawHP();
    drawWater();
    drawHand();
    drawTimer();
}

//實作功能一：HP 血量條
function drawHP() {

    push();

    imageMode(CORNER);

    // 先畫血量圖片
    if (hp > 0) {
        let hpImg = hpImgs[hp / 10];
        image(hpImg, 110, 30);
    }

    // 再畫 HP 外框
    image(hpBoxImg, 20, 20);

    pop();
}

function loseHP(amount) {

    if (gameFinished) return;

    hp = max(0, hp - amount);

    if (hp <= 0) {

        gameFinished = true;

        window.location.href = "../end-bad1/";
    }
}

//實作功能二：水滴逐漸填滿
function updateWater() {

    if (lastBottleState !== "DOWN") {
        waterPercent = 0;
        return;
    }

    let elapsedTime = millis() - lastWaterTime;

    waterPercent = elapsedTime / waterDuration * 100;

    if (waterPercent >= 100) {

        loseHP(10);

        waterPercent = 0;
        lastWaterTime = millis();
    }
}

function drawWater() {

    push();

    imageMode(CENTER);

    let x = width - 70;
    let y = 70;

    let ratio = waterPercent / 100;

    // 實心水滴依照比例放大
    if (ratio > 0) {
        image(
            waterImg,
            x, y,
            waterImg.width * ratio,
            waterImg.height * ratio
        );
    }

    // 水滴外框大小固定
    image(waterBoxImg, x, y);

    pop();
}

function pickUpBottle() {

    if (gameFinished) return;

    waterPercent = 0;

    lastWaterTime = millis();
}

//實作功能三：左右手部閃避
function spawnHand() {

    handActive = true;

    if (random(0, 1) < 0.5) {

        handSide = "left";
        handX = -handImg.width / 2;

    } else {

        handSide = "right";
        handX = width + handImg.width / 2;
    }
}

//讓手逐漸靠近畫面中央
function updateHand() {

    // 判斷是否到了出手時間
    if (!handActive && millis() >= nextHandTime) {
        spawnHand();
    }

    if (!handActive) return;

    // 從左邊出現
    if (handSide === "left") {

        handX += handSpeed;

        if (handX >= width / 2) {
            loseHP(10);
            resetHand();
        }

    // 從右邊出現
    } else {

        handX -= handSpeed;

        if (handX <= width / 2) {
            loseHP(10);
            resetHand();
        }
    }
}

//繪製手部圖片(因為圖片原北只有左手 所以要翻轉右手)
function drawHand() {

    if (!handActive) return;

    push();

    imageMode(CENTER);

    translate(handX, height * 0.65);

    if (handSide === "left") {
        scale(-1, 1);
    }

    image(handImg, 0, 0);

    pop();
}

//判斷玩家是否成功閃避
function dodgeHand(buttonSide) {

    if (!handActive || gameFinished) return;

    // 手從右邊來，玩家按左邊
    if (handSide === "right" &&
        buttonSide === "left") {

        resetHand();
    }

    // 手從左邊來，玩家按右邊
    else if (handSide === "left" &&
             buttonSide === "right") {

        resetHand();
    }
}

//結束這次手部事件
function resetHand() {

    handActive = false;

    nextHandTime = millis() + handInterval;
}

//先使用鍵盤代替 Arduino
function keyPressed(event) {

    // 避免長按鍵盤時不斷觸發
    if (event && event.repeat) return;

    // 左按鈕
    if (key === "a" || key === "A") {
        dodgeHand("left");
    }

    // 右按鈕
    if (key === "d" || key === "D") {
        dodgeHand("right");
    }

    // 拿起水瓶
    if (key === "w" || key === "W") {
        pickUpBottle();
    }
}

// 建立 Arduino 連線
async function connectArduino() {

    try {

        // 選擇 Arduino 裝置
        let port = await navigator.serial.requestPort();

        await openArduinoPort(port);

    } catch (error) {
        console.error("Arduino 連線失敗:", error);
    }
}

// 重新進入頁面時，自動重連已授權的 Arduino
async function reconnectArduino() {

    if (!("serial" in navigator)) {
        console.error("此瀏覽器不支援 Web Serial API");
        return;
    }

    try {
        let ports = await navigator.serial.getPorts();
        await Promise.all(ports.map(port => openArduinoPort(port)));
    } catch (error) {
        console.error("Arduino 自動重連失敗:", error);
    }
}

async function openArduinoPort(port) {

    if (serialPorts.includes(port) || connectingPorts.has(port)) {
        return;
    }

    connectingPorts.add(port);

    try {
        await port.open({ baudRate: 9600 });

        let reader = port.readable.getReader();
        serialPorts.push(port);

        console.log("Arduino 連線成功");
        console.log("目前連線數量:", serialPorts.length);

        readArduino(reader, port);
    } catch (error) {
        console.error("Arduino 連線失敗:", error);
    } finally {
        connectingPorts.delete(port);
    }
}

// 讀取 Arduino 訊號
async function readArduino(reader, port) {

    let decoder = new TextDecoder();
    let buffer = "";

    try {
        while (true) {

            const { value, done } = await reader.read();

            if (done) break;

            // 將收到的資料轉換成文字
            buffer += decoder.decode(value, { stream: true });

            // 分割每一行訊號
            let lines = buffer.split("\n");

            // 保留尚未接收完整的資料
            buffer = lines.pop();

            for (let line of lines) {

                let message = line.trim();

                console.log("Arduino:", message);

                handleArduinoMessage(message);
            }
        }
    } catch (error) {
        console.error(error);
    } finally {

        reader.releaseLock();

        try {
            await port.close();
        } catch (error) {
            console.error(error);
        }

        serialPorts = serialPorts.filter(p => p !== port);
    }
}
// 判斷 Arduino 傳來的訊號
function handleArduinoMessage(message) {

    // 左按鈕 D2
    if (message === "LEFT") {
        dodgeHand("left");
    }

    // 右按鈕 D4
    if (message === "RIGHT") {
        dodgeHand("right");
    }

    // 水瓶被拿起
    if (message === "UP") {

        // 確認上一次水瓶是放下的
        if (lastBottleState === "DOWN") {
            pickUpBottle();
        }

        lastBottleState = "UP";
    }

    // 水瓶被放下
    if (message === "DOWN") {

        if (lastBottleState !== "DOWN") {
            waterPercent = 0;
            lastWaterTime = millis();
        }

        lastBottleState = "DOWN";
    }
}

function drawTimer() {
    let remaining = max(
        0,
        ceil((gameDuration - (millis() - gameStartTime)) / 1000)
    );

    push();

    rectMode(CENTER);
    noStroke();

    fill(250, 235, 200);
    rect(width / 2, 55, 220, 65, 12);

    fill(65, 45, 30);
    textAlign(CENTER, CENTER);

    textSize(16);
    text("剩餘時間", width / 2, 40);

    textSize(26);
    text(remaining + " 秒", width / 2, 65);

    pop();
}