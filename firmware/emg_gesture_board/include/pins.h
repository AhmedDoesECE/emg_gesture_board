#ifndef PINS_H
#define PINS_H

// ADC inputs — EMG channels
#define PIN_CH1_ADC   PA0
#define PIN_CH2_ADC   PA1

// SPI display (ST7789)
#define PIN_TFT_SCK   PA5
#define PIN_TFT_MOSI  PA7
#define PIN_TFT_CS    PB1
#define PIN_TFT_DC    PB0
#define PIN_TFT_RST   PB2

// UART debug (hardware Serial1 on these pins)
#define PIN_UART_TX   PA9
#define PIN_UART_RX   PA10

// Buttons
#define PIN_BTN_CALIBRATE  PB4   // SW3

// Status LEDs
#define PIN_LED_CH1   PB5
#define PIN_LED_CH2   PB6

#endif