#include <Arduino.h>
#include "pins.h"

void setup() {
  pinMode(PIN_LED_CH1, OUTPUT);
}

void loop() {
  digitalWrite(PIN_LED_CH1, HIGH);
  delay(500);
  digitalWrite(PIN_LED_CH1, LOW);
  delay(500);
}