int pressurePin = A0;
int threshold = 500;

void setup() {
  Serial.begin(9600);
  pinMode(pressurePin, INPUT);
}

void loop() {
  int pressureValue = analogRead(pressurePin);

  if (pressureValue > threshold) {
    Serial.println("DOWN");
  } else {
    Serial.println("UP");
  }

  delay(100);
}