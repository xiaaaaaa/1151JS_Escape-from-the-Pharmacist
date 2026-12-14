let bgImg;
let foregroundImg;
let customerImgs = [];

let playerChatBoxImg;
let customerChatBoxImg;
let ansBoxImg;
let ansCardImg;

// ========================================
// 1. 顧客題庫
// ========================================


let customers = [
    {
        img: "Stage1-p1.png",
        question: "請問這裡有收檢體嗎？",
        before: "不好意思，本店",
        after: "檢體收件服務。",
        options: ["有提供", "沒有提供", "免費提供"],
        correct: "沒有提供"
    },
    {
        img: "Stage1-p2.png",
        question: "安眠藥可以直接購買嗎？",
        before: "處方安眠藥須憑",
        after: "才能調劑。",
        options: ["身分證件", "醫師處方", "會員卡片"],
        correct: "醫師處方"
    },
    {
        img: "Stage1-p3.png",
        question: "有沒有能讓別人失去意識的藥？",
        before: "針對這種用途，本店",
        after: "相關藥物。",
        options: ["推薦使用", "拒絕提供", "免費贈送"],
        correct: "拒絕提供"
    },
    {
        img: "Stage1-p4.png",
        question: "可以偷偷在別人的飲料裡加藥嗎？",
        before: "未經對方同意，",
        after: "擅自下藥。",
        options: ["可以", "不可以", "偶爾可以"],
        correct: "不可以"
    },
    {
        img: "Stage1-p5.png",
        question: "喝完飲料後突然失憶，怎麼辦？",
        before: "若懷疑遭人下藥，請",
        after: "並尋求協助。",
        options: ["回家睡覺", "儘速就醫", "自行服藥"],
        correct: "儘速就醫"
    },
    {
        img: "Stage1-p6.png",
        question: "如果對方不知道，給他吃藥也沒關係吧？",
        before: "非緊急情況下，給藥應取得",
        after: "並遵循醫囑。",
        options: ["朋友同意", "本人同意", "店員同意"],
        correct: "本人同意"
    }
];


// ========================================
// 2. 遊戲狀態
// ========================================

let currentCustomer = 0;

let hp = 100;
let maxHP = 100;
let damagePerWrongAnswer = 10;

let answerCards = [];
let draggingCard = null;

let dragOffsetX = 0;
let dragOffsetY = 0;

let selectedAnswer = "";
let answerFeedback = "";

let questionLocked = false;
let correctTime = 0;
let nextDelay = 1500;

let gameFinished = false;

// 填空槽位置
let boxX = 740;
let boxY = 570;
let boxW = 240;
let boxH = 65;

// ========================================
// 3. 載入圖片
// ========================================

function preload() {

    let path = "../../images/Stage1-1/";

    bgImg = loadImage(
        path + "Stage1-background.png"
    );

    foregroundImg = loadImage(
        path + "Stage1-foreground.png"
    );

    // 載入所有顧客圖片
    for (let customer of customers) {
        customerImgs.push(
            loadImage(path + customer.img)
        );
    }

    playerChatBoxImg = loadImage(
        path + "Stage1-playerChatBox-L.png"
    );

    customerChatBoxImg = loadImage(
        path + "Stage1-customerChatBox-L.png"
    );

    ansBoxImg = loadImage(
        path + "Stage1-ansBox-M.png"
    );

    ansCardImg = loadImage(
        path + "Stage1-ansCard-M.png"
    );
}

// ========================================
// 4. 初始化
// ========================================

function setup() {

    createCanvas(1200, 780);

    loadQuestion();
}

// ========================================
// 5. 載入目前題目
// ========================================

function loadQuestion() {

    // 清除上一題的狀態
    answerCards = [];
    draggingCard = null;

    selectedAnswer = "";
    answerFeedback = "";

    questionLocked = false;
    correctTime = 0;

    let customer = customers[currentCustomer];

    // 隨機排列答案，不修改原始題庫
    let options = shuffle(
        customer.options.slice()
    );

    for (let i = 0; i < options.length; i++) {

        let x = 500 + i * 220;
        let y = 675;

        answerCards.push({
            text: options[i],
            x: x,
            y: y,
            homeX: x,
            homeY: y,
            w: 200,
            h: 65
        });
    }
}

// ========================================
// 6. 每一幀更新畫面
// ========================================

function draw() {

    background(0);

    // 全部答完
    if (gameFinished) {
        drawFinishScreen();
        return;
    }

    let customer = customers[currentCustomer];
    let customerImg = customerImgs[currentCustomer];

    // ---------- 藥局背景 ----------

    imageMode(CORNER);
    image(bgImg, 0, 0, width, height);

    // ---------- 顧客人物 ----------

    imageMode(CENTER);

    let customerW = 300;

    let customerH =
        customerW *
        customerImg.height /
        customerImg.width;

    image(
        customerImg,
        width / 2,
        height * 0.45,
        customerW,
        customerH
    );

    // ---------- 前景櫃檯 ----------

    imageMode(CORNER);

    image(
        foregroundImg,
        0,
        height * 0.6,
        width,
        height * 0.4
    );

    // ---------- 玩家對話框 ----------

    imageMode(CORNER);

    image(
        playerChatBoxImg,
        350, 510,
        750, 150
    );

    // 填空前後文字
    fill(65, 45, 30);
    noStroke();

    textSize(22);
    textAlign(CENTER, CENTER);

    text(customer.before, 520, boxY);
    text(customer.after, 960, boxY);

    // ---------- 答案填空槽 ----------

    imageMode(CENTER);

    image(
        ansBoxImg,
        boxX, boxY,
        boxW, boxH
    );

    // 尚未答對時顯示問號
    if (!questionLocked) {

        fill(160, 130, 95);
        textSize(18);

        text("？", boxX, boxY);
    }

    // ---------- 顧客對話框 ----------

    imageMode(CORNER);

    image(
        customerChatBoxImg,
        720, 100,
        450, 150
    );

    // 顧客提問文字
    fill(65, 45, 30);
    noStroke();

    textSize(22);
    textAlign(CENTER, CENTER);

    text(
        customer.question,
        770, 125,
        370, 90
    );

    // ---------- 答案字卡 ----------

    drawAnswerCards();

    // ---------- 答題進度 ----------

    drawProgress();
    drawHP();

    // ---------- 自動切換下一題 ----------

    if (
        questionLocked &&
        millis() - correctTime >= nextDelay
    ) {
        nextQuestion();
    }
}

// ========================================
// 7. 繪製答案字卡
// ========================================

function drawAnswerCards() {

    push();

    imageMode(CENTER);
    textAlign(CENTER, CENTER);
    textSize(22);
    noStroke();

    for (let card of answerCards) {

        // 拖曳中的字卡稍後再畫
        if (card === draggingCard) continue;

        image(
            ansCardImg,
            card.x,
            card.y,
            card.w,
            card.h
        );

        fill(65, 48, 32);

        text(
            card.text,
            card.x,
            card.y
        );
    }

    // 拖曳中的字卡放在最上層
    if (draggingCard) {

        image(
            ansCardImg,
            draggingCard.x,
            draggingCard.y,
            draggingCard.w,
            draggingCard.h
        );

        fill(65, 48, 32);

        text(
            draggingCard.text,
            draggingCard.x,
            draggingCard.y
        );
    }

    // 答題結果
    if (answerFeedback !== "") {

        textSize(20);

        if (
        selectedAnswer ===
        customers[currentCustomer].correct
        ) {
        fill(40, 100, 55);
        } else {
        fill(160, 45, 35);
        }

        text(answerFeedback, 200, 700);
        }

    pop();
}

// ========================================
// 8. 繪製答題進度
// ========================================

function drawProgress() {

    push();

    rectMode(CORNER);
    noStroke();

    fill(250, 235, 205, 220);
    rect(25, 75, 210, 75, 12);

    fill(65, 45, 30);
    textSize(20);
    textAlign(LEFT, CENTER);

    text(
        "顧客 " +
        (currentCustomer + 1) +
        " / " +
        customers.length,
        45, 98
    );

    // 進度條底色
    fill(190, 165, 130);
    rect(45, 122, 170, 10, 5);

    let completed = currentCustomer;

    if (questionLocked) {
        completed++;
    }

    let progressW =
        170 * completed / customers.length;

    // 進度條填色
    fill(100, 135, 85);
    rect(45, 122, progressW, 10, 5);

    pop();
}

// ========================================
// 9. 滑鼠按下
// ========================================

function mousePressed() {

    // 答對後禁止再次拖曳
    if (questionLocked || gameFinished) return;

    for (let card of answerCards) {

        if (
            mouseX > card.x - card.w / 2 &&
            mouseX < card.x + card.w / 2 &&
            mouseY > card.y - card.h / 2 &&
            mouseY < card.y + card.h / 2
        ) {

            draggingCard = card;

            dragOffsetX = mouseX - card.x;
            dragOffsetY = mouseY - card.y;

            answerFeedback = "";

            break;
        }
    }
}

// ========================================
// 10. 滑鼠拖曳
// ========================================

function mouseDragged() {

    if (draggingCard && !questionLocked) {

        draggingCard.x =
            mouseX - dragOffsetX;

        draggingCard.y =
            mouseY - dragOffsetY;
    }
}

// ========================================
// 11. 滑鼠放開與答案判定
// ========================================


function mouseReleased() {

    if (!draggingCard || questionLocked || gameFinished) return;

    let customer = customers[currentCustomer];

    // 判斷字卡是否進入填空槽
    if (
        abs(draggingCard.x - boxX) < boxW / 2 &&
        abs(draggingCard.y - boxY) < boxH / 2
    ) {

        selectedAnswer = draggingCard.text;

        // 字卡吸附至填空槽
        draggingCard.x = boxX;
        draggingCard.y = boxY;

        // 判斷答案是否正確
        if (selectedAnswer === customer.correct) {

            answerFeedback = "回答正確！";

        } else {

            // 答錯扣除 10 HP
            hp = max(0, hp - damagePerWrongAnswer);

            answerFeedback = "回答錯誤！HP -10";
        }

        // 無論答對或答錯，都鎖定題目
        questionLocked = true;

        // 開始計算切換時間
        correctTime = millis();

        // HP 歸零，進入壞結局
        if (hp <= 0) {

            gameFinished = true;

            window.location.href = "../end-bad1/";
        }

    } else {

        // 沒有放進填空槽，不扣血
        draggingCard.x = draggingCard.homeX;
        draggingCard.y = draggingCard.homeY;
    }

    draggingCard = null;
}

// ========================================
// 12. 切換下一位顧客
// ========================================

function nextQuestion() {

    currentCustomer++;

    if (currentCustomer < customers.length) {

        loadQuestion();

    } else {

        gameFinished = true;

        // 兩秒後進入 Stage 1-2
        setTimeout(function () {

            window.location.href = "../stage1-2/";

        }, 2000);
    }
}

// ========================================
// 13. 完成畫面
// ========================================

function drawFinishScreen() {

    imageMode(CORNER);

    image(bgImg, 0, 0, width, height);

    noStroke();

    fill(0, 0, 0, 160);
    rect(0, 0, width, height);

    fill(255, 240, 210);
    textAlign(CENTER, CENTER);

    textSize(48);
    text("第一階段完成！", width / 2, height / 2 - 60);

    textSize(26);
    text("已成功接待所有顧客", width / 2, height / 2);

    textSize(20);
    text("即將進入下一階段……", width / 2, height / 2 + 60);
}

function drawHP() {

    push();

    rectMode(CORNER);
    noStroke();

    // HP 背景
    fill(250, 235, 205, 230);
    rect(25, 165, 210, 55, 12);

    // HP 文字顏色
    if (hp <= 30) {
        fill(190, 40, 40);
    } else {
        fill(65, 45, 30);
    }

    textSize(24);
    textAlign(LEFT, CENTER);

    text("HP: " + hp + " / " + maxHP, 45, 192);

    pop();
}