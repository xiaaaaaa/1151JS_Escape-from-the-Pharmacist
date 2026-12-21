const stage1BGM = new Audio("../../bgms/Stage1-bgm.mp3");

stage1BGM.loop = true;
stage1BGM.volume = 0.35;

document.addEventListener("click", function () {
    stage1BGM.play().catch(console.error);
}, { once: true });

let bgImg, foregroundImg;
let playerChatBoxImg, customerChatBoxImg;
let ansBoxImg, ansCardImg;
let tableIcon, tableImg;
let customerImgs = [];

// ==============================
// 1. 顧客題庫
// ==============================

const customers = [
    {
        img: "Stage1-p1.png",
        question: "藥效學與藥物動力學分別研究什麼？",
        segments: ["前者研究", "，後者研究", "。"],
        answers: ["藥物作用", "體內歷程"],
        options: [
            "藥物作用", "體內歷程",
            "因果評估", "疾病分類", "檢驗效度"
        ]
    },
    {
        img: "Stage1-p2.png",
        question: "致效劑與拮抗劑對受體的作用有何不同？",
        segments: ["致效劑可", "，拮抗劑可", "。"],
        answers: ["活化受體", "阻斷作用"],
        options: [
            "活化受體", "阻斷作用",
            "形成抗體", "修復細胞", "辨識抗原"
        ]
    },
    {
        img: "Stage1-p3.png",
        question: "檢驗敏感度與特異度分別代表哪種辨識能力？",
        segments: ["敏感度辨識", "，特異度辨識", "。"],
        answers: ["真陽性", "真陰性"],
        options: [
            "真陽性", "真陰性",
            "偽陽性", "偽陰性", "因果關係"
        ]
    },
    {
        img: "Stage1-p4.png",
        question: "藥物不良反應通報是否能直接證明因果關係？",
        segments: ["通報提供", "，仍須進行", "。"],
        answers: ["安全訊號", "因果評估"],
        options: [
            "安全訊號", "因果評估",
            "確定診斷", "療效保證", "處方審核"
        ]
    },
    {
        img: "Stage1-p5.png",
        question: "對方意識不清，沒有拒絕就代表同意嗎？",
        segments: ["", ""],
        answers: ["不行，必須尊重自主同意。"],
        options: [
            "不行，必須尊重自主同意。",
            "沉默就代表同意。",
            "只要認識就可以。"
        ]
    },
    {
        img: "Stage1-p6.png",
        question: "有人疑似遭人下藥，意識不清，該怎麼辦？",
        segments: ["", ""],
        answers: ["立即尋求緊急醫療協助。"],
        options: [
            "立即尋求緊急醫療協助。",
            "讓對方獨自離開。",
            "要求對方自行處理。"
        ]
    }
];

// ==============================
// 2. 藥物資訊查找表
// ==============================

const reference = [
    [
        "理",
        "基礎藥理學",
        "藥效學研究藥物對人體的作用；藥物動力學研究藥物在人體內的歷程。"
    ],
    [
        "受",
        "受體與神經藥理",
        "致效劑可活化受體；拮抗劑可阻斷致效劑所引發的受體作用。"
    ],
    [
        "檢",
        "毒物檢驗與判讀",
        "敏感度為正確辨識真陽性的比例；特異度為正確辨識真陰性的比例。"
    ],
    [
        "藥",
        "藥物安全監測",
        "藥物不良反應通報可提供安全訊號，但仍須進行因果評估。"
    ],
    [
        "護",
        "同意與緊急求助",
        "意識不清時無法有效表達同意。疑似遭人下藥或中毒，應立即尋求醫療協助。"
    ]
];

// ==============================
// 3. 遊戲變數
// ==============================

let hp = 100;
let maxHP = 100;
let damagePerWrongAnswer = 10;

let hpBoxImg;
let hpImgs = [];
let waterImg;
let waterBoxImg;
let waterPImg;
let waterBoxPImg;
let waterPercent = 0;
let waterDuration = 20000;
let lastWaterTime = 0;
let handImg;
let handX;
let handSide;
let handActive = false;
let handSpeed = 3.75;
let handInterval = 7000;
let firstHandDelay = 5000;
let nextHandTime = 0;

let serialPorts = [];
let connectingPorts = new Set();
let lastBottleState = null;

let currentCustomer = 0;
let served = 0;
let order = [];

let answerCards = [];
let slots = [];

let draggingCard = null;
let dragOffsetX = 0;
let dragOffsetY = 0;

let tableOpen = false;
let gameFinished = false;

let phase = "enter";
let customerX = 1400;
let phaseTime = 0;
let lastFrame = 0;

const iconRect = {
    x: 100,
    y: 520,
    w: 150,
    h: 164
};

// ==============================
// 4. 載入圖片
// ==============================

function preload() {

    const p = "../../images/Stage1-1/";
    const p2 = "../../images/Stage1-2/";

    bgImg = loadImage(p + "Stage1-background.png");

    foregroundImg = loadImage(
        p + "Stage1-foreground.png"
    );

    playerChatBoxImg = loadImage(
        p + "Stage1-playerChatBox-L.png"
    );

    customerChatBoxImg = loadImage(
        p + "Stage1-customerChatBox-L.png"
    );

    ansBoxImg = loadImage(
        p + "Stage1-ansBox-M.png"
    );

    ansCardImg = loadImage(
        p + "Stage1-ansCard-M.png"
    );

    tableIcon = loadImage(
        p + "Stage1-comparTableIcon.png"
    );

    tableImg = loadImage(
        p + "Stage1-comparTable.png"
    );

    customerImgs = customers.map(
        c => loadImage(p + c.img)
    );

    hpBoxImg = loadImage(p2 + "Stage1-HPBox.png");

    for (let i = 1; i <= 10; i++) {
        hpImgs[i] = loadImage(p2 + "Stage1-HP" + i * 10 + ".png");
    }

    waterImg = loadImage(p2 + "Stage1-water.png");
    waterBoxImg = loadImage(p2 + "Stage1-waterBox.png");
    waterPImg = loadImage(p2 + "Stage1-water-p.png");
    waterBoxPImg = loadImage(p2 + "Stage1-waterBox-p.png");
    handImg = loadImage(p2 + "Stage1-hand.png");
}

// ==============================
// 5. 初始化
// ==============================

function setup() {

    createCanvas(1200, 780);

    textFont("sans-serif");

    lastFrame = millis();
    lastWaterTime = millis();
    nextHandTime = millis() + firstHandDelay;

    reconnectArduino();

    nextQuestion();
}

// ==============================
// 6. 隨機抽題
// ==============================

function nextQuestion() {

    if (!order.length) {

        order = shuffle(
            customers.map((_, i) => i)
        );

        if (
            served > 0 &&
            order[0] === currentCustomer
        ) {
            [order[0], order[1]] =
                [order[1], order[0]];
        }
    }

    currentCustomer = order.shift();

    const q = customers[currentCustomer];

    draggingCard = null;

    phase = "enter";
    customerX = 1400;
    phaseTime = millis();

    slots = q.answers.map((answer, i) => ({

        answer: answer,
        filled: false,

        x: q.answers.length === 1
            ? 865
            : 560 + i * 330,

        y: 460,

        w: q.answers.length === 1
            ? 220
            : 120,

        h: 54
    }));

    const longAnswer =
        q.segments.every(s => !s);

    if (longAnswer) {

        slots[0].x = 850;
        slots[0].y = 465;
        slots[0].w = 285;
    }

    const opts = shuffle(q.options.slice());

    const w = longAnswer ? 285 : 165; // ← 短卡片固定寬度 165，跟圖三比例最像
    const h = 65;

    // 兩排交錯座標
    const layoutPositions = longAnswer
        ? [
            // 【長選項 3 個】上 2 下 1 置中
            { x: 560, y: 605 },
            { x: 880, y: 605 },
            { x: 720, y: 670 }
        ]
        : [
            // 【短選項 5 個】上排 2 個、下排 3 個，稍微錯開像圖三
            { x: 530, y: 600 }, // 上左
            { x: 720, y: 600 }, // 上中
            { x: 430, y: 665 }, // 下左
            { x: 620, y: 665 }, // 下中
            { x: 960, y: 665 }  // 最右邊稍微往上錯開
        ];

    answerCards = opts.map((t, i) => {

        let pos = layoutPositions[i];

        return {

            text: t,

            x: pos.x,
            y: pos.y,

            homeX: pos.x,
            homeY: pos.y,

            w: w,
            h: h,

            locked: false,
            shakeTime: 0
        };
    });
}

// ==============================
// 7. 主畫面
// ==============================

function draw() {

    let now = millis();

    let dt = Math.min(
        50,
        now - lastFrame
    );

    lastFrame = now;

    if (!gameFinished) {
        updateWater();
        updateHand();
    }

    // 顧客進出場動畫

    if (!tableOpen && !gameFinished) {

        if (phase === "enter") {

            customerX = Math.max(
                400,
                customerX - dt * 1.25
            );

            if (customerX === 400) {
                phase = "answer";
            }

        } else if (
            phase === "hold" &&
            now - phaseTime >= 900
        ) {

            phase = "leave";

        } else if (phase === "leave") {

            customerX -= dt * 1.25;

            if (customerX < -220) {

                served++;

                if (served >= customers.length) {

                    goToStage2();

                } else {

                    nextQuestion();
                }
            }
        }
    }

    background(0);

    // 藥局背景

    imageMode(CORNER);

    image(
        bgImg,
        0, 0,
        width, height
    );

    // 顧客

    let im = customerImgs[currentCustomer];

    imageMode(CENTER);

    image(
        im,
        customerX,
        height * 0.38,
        300,
        300 * im.height / im.width
    );

    // 櫃檯前景

    imageMode(CORNER);

    image(
        foregroundImg,
        0,
        height * 0.6,
        width,
        height * 0.4
    );

    // 問答畫面

    if (
        phase === "answer" ||
        phase === "hold"
    ) {

        drawQuestion();
    }

    drawHP();
    drawWater();

    // 查找表圖示

    imageMode(CORNER);

    image(
        tableIcon,
        iconRect.x,
        iconRect.y,
        iconRect.w,
        iconRect.h
    );

    fill(65, 45, 30);
    noStroke();

    textSize(16);
    textAlign(CENTER, CENTER);

    // text("查找表", 147, 660);

    if (tableOpen) {

        drawReference();
    }

    drawHand();
}

// ==============================
// 8. 繪製問答畫面
// ==============================

function drawQuestion() {

    const q = customers[currentCustomer];

    imageMode(CORNER);

    image(
        playerChatBoxImg,
        560, 400,
        580, 175
    );

    image(
        customerChatBoxImg,
        540, 140,
        450, 150
    );

    noStroke();
    fill(65, 45, 30);

    textAlign(CENTER, CENTER);
textSize(20);
textLeading(28);

// 手動處理中文自動換行
let questionLines = [];
let currentLine = "";

for (let char of q.question) {

    if (textWidth(currentLine + char) > 310) {

        questionLines.push(currentLine);
        currentLine = char;

    } else {

        currentLine += char;
    }
    }

    if (currentLine !== "") {
        questionLines.push(currentLine);
    }

    text(
        questionLines.join("\n"),
        775,
        220
    );

        // 工讀生台詞（雙填空題先算位置，讓字與框間距一致）

    fill(65, 45, 30);
    textSize(18);

    if (slots.length === 2) {

        const gap = 8; // 統一設定字與框的間距

        // 1. 先量出每一段文字的寬度
        let w0 = textWidth(q.segments[0]);
        let w1 = textWidth(q.segments[1]);
        let w2 = textWidth(q.segments[2]);

        // 2. 計算整句話（3 段文字 + 2 個框 + 4 個間距）的總寬度
        let totalW = w0 + slots[0].w + w1 + slots[1].w + w2 + gap * 4;

        // 3. 以對話框中心算出起點 X，讓整句話水平置中
        let curX = 850 - totalW / 2;
        let textY = 470; // 越大越往下

        textAlign(LEFT, CENTER);

        // 第一段文字
        text(q.segments[0], curX, textY);
        curX += w0 + gap;

        // 更新第一個框的 X 位置
        slots[0].x = curX + slots[0].w / 2;
        slots[0].y = textY;
        curX += slots[0].w + gap;

        // 第二段文字
        text(q.segments[1], curX, textY);
        curX += w1 + gap;

        // 更新第二個框的 X 位置
        slots[1].x = curX + slots[1].w / 2;
        slots[1].y = textY;
        curX += slots[1].w + gap;

        // 第三段文字（句號）
        text(q.segments[2], curX, textY);


        // 恢復預設對齊
        textAlign(CENTER, CENTER);
    }

    // 填空槽

    imageMode(CENTER);

    for (const s of slots) {

        image(
            ansBoxImg,
            s.x, s.y,
            s.w, s.h
        );

        if (!s.filled) {

            fill(160, 130, 95);
            textSize(18);

            text("？", s.x, s.y);
        }
    }

    // 工讀生台詞（單填空題）

    fill(65, 45, 30);
    textSize(18);

    if (
        slots.length === 1 &&
        !q.segments.every(s => !s)
    ) {

        text(q.segments[0], 460, 460);
        text(q.segments[1], 1000, 460);
    }

    // 答案字卡

    for (const c of answerCards) {

        if (c !== draggingCard) {
            drawCard(c);
        }
    }

    if (draggingCard) {

        drawCard(draggingCard);
    }
}

// ==============================
// 9. 繪製字卡
// ==============================

function drawCard(c) {

    push();

    let offsetX = 0;

    if (c.shakeTime > 0) {

        let elapsed = millis() - c.shakeTime;
        const duration = 400;

        if (elapsed < duration) {

            offsetX = sin(elapsed * 0.06) * 10 * (1 - elapsed / duration);

        } else {

            c.shakeTime = 0;
        }
    }

    imageMode(CENTER);

    image(
        ansCardImg,
        c.x + offsetX, c.y,
        c.w, c.h
    );

    fill(65, 48, 32);
    noStroke();

    textAlign(CENTER, CENTER);

    textSize(
        c.text.length > 12 ? 17 : 20
    );

    
    // 句號結尾的選項，右移一點
    let textShiftX = c.text.endsWith("。") ? 4 : 0;

    text(
        c.text,
        c.x + offsetX + textShiftX - c.w / 2 + 10,
        c.y - c.h / 2 + 5,
        c.w - 20,
        c.h - 10
    );

    pop();
}

// ==============================
// 11. 查找表視窗
// ==============================

function drawReference() {

    push();

    rectMode(CORNER);
    imageMode(CORNER);
    noStroke();

    // 黑色半透明遮罩

    fill(0, 0, 0, 170);

    rect(0, 0, width, height);

    // 手冊背景

    fill(249, 236, 207);

    rect(
        180, 45,
        840, 690,
        18
    );

    image(
        tableImg,
        205, 62,
        60, 70
    );

    fill(65, 45, 30);

    textAlign(LEFT, CENTER);
    textSize(30);

    text(
        "藥物安全與臨床辨識手冊",
        280, 100
    );

    textSize(18);

    text("× 關閉", 920, 100);

    // 手冊內容

    for (
        let i = 0;
        i < reference.length;
        i++
    ) {

        let y = 145 + i * 108;

        fill(235, 217, 182);

        rect(
            210, y,
            780, 96,
            10
        );

        // 圓形分類圖示

        fill(123, 105, 75);

        ellipse(
            251,
            y + 48,
            52, 52
        );

        fill(255, 245, 220);

        textAlign(CENTER, CENTER);
        textSize(25);

        text(
            reference[i][0],
            251,
            y + 48
        );

        // 標題

        textAlign(LEFT, TOP);

        fill(65, 45, 30);
        textSize(21);

        text(
            reference[i][1],
            292,
            y + 10
        );

        // 內文

        textSize(17);

        text(
            reference[i][2],
            292,
            y + 38,
            675,
            53
        );
    }

    textSize(14);
    textAlign(CENTER, CENTER);

    text(
        "遊戲用簡化衛教資料｜疑似中毒請尋求專業醫療協助",
        600, 710
    );

    pop();
}

// ==============================
// 12. 碰撞判定
// ==============================

function inside(x, y, r) {

    return (
        x >= r.x &&
        x <= r.x + r.w &&
        y >= r.y &&
        y <= r.y + r.h
    );
}

// ==============================
// 13. 滑鼠按下
// ==============================

function mousePressed() {

    if (gameFinished) return;

    // 關閉查找表

    if (tableOpen) {

        if (
            (mouseX > 900 && mouseY < 130) ||
            mouseX < 180 ||
            mouseX > 1020 ||
            mouseY < 45 ||
            mouseY > 735
        ) {

            tableOpen = false;
        }

        return;
    }

    // 開啟查找表

    if (
        inside(mouseX, mouseY, iconRect)
    ) {

        tableOpen = true;

        return;
    }

    if (phase !== "answer") return;

    // 選擇字卡

    for (const c of answerCards) {

        if (
            !c.locked &&
            Math.abs(mouseX - c.x) < c.w / 2 &&
            Math.abs(mouseY - c.y) < c.h / 2
        ) {

            draggingCard = c;
            c.shakeTime = 0;

            dragOffsetX = mouseX - c.x;
            dragOffsetY = mouseY - c.y;

            break;
        }
    }
}

// ==============================
// 14. 拖曳字卡
// ==============================

function mouseDragged() {

    if (
        draggingCard &&
        !tableOpen
    ) {

        draggingCard.x =
            mouseX - dragOffsetX;

        draggingCard.y =
            mouseY - dragOffsetY;
    }
}

// ==============================
// 15. 答案判定
// ==============================

function mouseReleased() {

    if (!draggingCard) return;

    const c = draggingCard;

    draggingCard = null;

    const s = slots.find(s =>

        Math.abs(c.x - s.x) < s.w / 2 &&

        Math.abs(c.y - s.y) < s.h / 2
    );

    // 答對才吸附

    if (
        s &&
        !s.filled &&
        c.text === s.answer
    ) {

        c.x = s.x;
        c.y = s.y;

        c.w = s.w;
        c.h = s.h;

        c.locked = true;

        s.filled = true;

        // 所有空格填完才切換顧客

        if (
            slots.every(s => s.filled)
        ) {

            phase = "hold";

            phaseTime = millis();
        }

    } else {

        // 答錯返回原位

        c.x = c.homeX;
        c.y = c.homeY;

        // 只有放入錯誤答案才扣血

        if (s && !s.filled) {

            c.shakeTime = millis();

            changeHP(
                -damagePerWrongAnswer
            );
        }
    }
}

// ==============================
// 16. 共用 HP 函式
// ==============================

function changeHP(delta) {

    hp = Math.max(
        0,
        Math.min(
            maxHP,
            hp + delta
        )
    );

    if (
        hp === 0 &&
        !gameFinished
    ) {

        gameFinished = true;

        window.location.href =
            "../end-bad1/";
    }
}

function goToStage2() {

    if (gameFinished) return;

    gameFinished = true;
    window.location.href = "../stage2/";
}

function drawHP() {

    push();
    imageMode(CORNER);

    if (hp > 0) {
        image(hpImgs[Math.ceil(hp / 10)], 110, 30);
    }

    image(hpBoxImg, 20, 20);
    pop();
}

function loseHP(amount) {
    changeHP(-amount);
}

function updateWater() {

    if (lastBottleState !== "DOWN") {
        waterPercent = 0;
        return;
    }

    waterPercent = (millis() - lastWaterTime) / waterDuration * 100;

    if (waterPercent >= 100) {
        loseHP(10);
        waterPercent = 0;
        lastWaterTime = millis();
    }
}

function drawWater() {

    push();
    imageMode(CENTER);

    const fillImage = served >= 4 ? waterPImg : waterImg;
    const frameImage = served >= 4 ? waterBoxPImg : waterBoxImg;
    const x = width - 70;
    const y = 70;
    const ratio = waterPercent / 100;

    if (ratio > 0) {
        image(
            fillImage,
            x, y,
            fillImage.width * ratio,
            fillImage.height * ratio
        );
    }

    image(frameImage, x, y);
    pop();
}

function pickUpBottle() {

    if (gameFinished) return;

    waterPercent = 0;
    lastWaterTime = millis();
}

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

function updateHand() {

    if (served < 2) return;

    if (!handActive && millis() >= nextHandTime) {
        spawnHand();
    }

    if (!handActive) return;

    if (handSide === "left") {
        handX += handSpeed;

        if (handX >= width / 2) {
            loseHP(10);
            resetHand();
        }
    } else {
        handX -= handSpeed;

        if (handX <= width / 2) {
            loseHP(10);
            resetHand();
        }
    }
}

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

function dodgeHand(buttonSide) {

    if (!handActive || gameFinished) return;

    if (
        (handSide === "right" && buttonSide === "left") ||
        (handSide === "left" && buttonSide === "right")
    ) {
        resetHand();
    }
}

function resetHand() {

    handActive = false;
    nextHandTime = millis() + handInterval;
}

function keyPressed(event) {

    if (event && event.repeat) return;

    if (key === "a" || key === "A") {
        dodgeHand("left");
    } else if (key === "d" || key === "D") {
        dodgeHand("right");
    } else if (key === "w" || key === "W") {
        pickUpBottle();
    }

    if (keyCode === 27) {
        tableOpen = false;
    }
}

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

async function readArduino(reader, port) {

    let decoder = new TextDecoder();
    let buffer = "";

    try {
        while (true) {
            const { value, done } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            let lines = buffer.split("\n");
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

function handleArduinoMessage(message) {

    if (message === "LEFT") {
        dodgeHand("left");
    } else if (message === "RIGHT") {
        dodgeHand("right");
    } else if (message === "UP") {
        if (lastBottleState === "DOWN") {
            pickUpBottle();
        }

        lastBottleState = "UP";
    } else if (message === "DOWN") {
        if (lastBottleState !== "DOWN") {
            waterPercent = 0;
            lastWaterTime = millis();
        }

        lastBottleState = "DOWN";
    }
}
