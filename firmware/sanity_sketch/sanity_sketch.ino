// Rev 3 sanity sketch (2026-12-15): proves circuit + data path, not the real firmware.
// Streams ~1 kHz "ch1:<raw>,mV:<mv>" lines over USB for MyoScope. Use Serial Monitor; Plotter can't keep up.
// Expected with stage 1 only: flat line, mV ~1650-1675 (VREF from MCP6004 pin 14).
void setup() {
  Serial.begin(115200);
  analogReadResolution(12);          // 0-4095
}

void loop() {
  int raw = analogRead(A0);
  int mv  = analogReadMilliVolts(A0); // factory-calibrated
  Serial.printf("ch1:%d,mV:%d\n", raw, mv);
  delayMicroseconds(1000);
}