// Pin kamera OV2640 di papan ESP32-CAM AI Thinker (sudah tetap dari pabrik)
#pragma once
#include "esp_camera.h"

inline camera_config_t pinKamera() {
  camera_config_t k = {};
  k.pin_pwdn = 32;     k.pin_reset = -1;    k.pin_xclk = 0;
  k.pin_sccb_sda = 26; k.pin_sccb_scl = 27;
  k.pin_d0 = 5;  k.pin_d1 = 18; k.pin_d2 = 19; k.pin_d3 = 21;
  k.pin_d4 = 36; k.pin_d5 = 39; k.pin_d6 = 34; k.pin_d7 = 35;
  k.pin_vsync = 25; k.pin_href = 23; k.pin_pclk = 22;
  k.xclk_freq_hz = 20000000;
  k.ledc_timer = LEDC_TIMER_0;
  k.ledc_channel = LEDC_CHANNEL_0;
  k.pixel_format = PIXFORMAT_JPEG;
  return k;
}
