int leftButtonPin = 2;
int rightButtonPin = 4;

// 記錄上一次的按鈕狀態
int previousLeftState = LOW;
int previousRightState = LOW;

void setup() {
  Serial.begin(9600);

  pinMode(leftButtonPin, INPUT);
  pinMode(rightButtonPin, INPUT);
}

void loop() {

  // 讀取左右按鈕的狀態
  int leftButtonState = digitalRead(leftButtonPin);
  int rightButtonState = digitalRead(rightButtonPin);

  // 按下左按鈕
  if (leftButtonState == HIGH && previousLeftState == LOW) {
    Serial.println("LEFT");
  }

  // 按下右按鈕
  if (rightButtonState == HIGH && previousRightState == LOW) {
    Serial.println("RIGHT");
  }

  // 更新上一次的按鈕狀態
  previousLeftState = leftButtonState;
  previousRightState = rightButtonState;

  delay(20);
}