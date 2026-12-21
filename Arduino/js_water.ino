int pressurePin = A0;
int threshold = 350;
const unsigned long debounceMs = 150;

bool stableDown = false;
bool candidateDown = false;
bool stateInitialized = false;
unsigned long candidateSince = 0;

void setup() {
  Serial.begin(9600);
  pinMode(pressurePin, INPUT);
  candidateSince = millis();
}

void loop() {
  int pressureValue = analogRead(pressurePin);
  bool readingDown = pressureValue > threshold;
  unsigned long now = millis();

  if (readingDown != candidateDown) {
    candidateDown = readingDown;
    candidateSince = now;
  }

  if ((!stateInitialized || candidateDown != stableDown) &&
      now - candidateSince >= debounceMs) {
    stableDown = candidateDown;
    stateInitialized = true;
    Serial.println(stableDown ? "DOWN" : "UP");
  }

  delay(20);
}