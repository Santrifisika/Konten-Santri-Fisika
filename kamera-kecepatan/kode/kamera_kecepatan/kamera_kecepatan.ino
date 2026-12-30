// Kamera Deteksi Kecepatan - Santri Fisika
// ESP32-CAM + 2 sensor ultrasonik HC-SR04 + LCD 16x2 I2C
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <WiFi.h>
#include <WebServer.h>
#include "esp_camera.h"
#include "pin_kamera.h"

const int PIN_TRIG  = 13;              // TRIG sensor 1 dan 2 digabung
const int PIN_ECHO1 = 2;               // lewat pembagi tegangan 1k : 2k
const int PIN_ECHO2 = 12;              // lewat pembagi tegangan 1k : 2k
const int PIN_SDA = 14, PIN_SCL = 15;  // LCD I2C
const int PIN_FLASH = 4;               // LED flash di papan ESP32-CAM

const float JARAK_SENSOR = 5.0;        // meter, sensor 1 ke sensor 2
const float BATAS_KMJ    = 30.0;       // batas laju, km/jam
const float JANGKAUAN_CM = 250.0;      // mobil lewat lebih dekat dari ini
const unsigned long BATAL_MS = 5000;   // batal kalau tidak sampai sensor 2

LiquidCrystal_I2C lcd(0x27, 16, 2);    // sebagian modul memakai 0x3F
WebServer server(80);

// ---------- sensor ultrasonik ----------
volatile unsigned long naik[2], lebar[2];
volatile bool selesai[2];
bool mobil[2];                         // bacaan terakhir tiap sensor

void IRAM_ATTR catat(int i, int pin) {
  if (digitalRead(pin)) naik[i] = micros();
  else { lebar[i] = micros() - naik[i]; selesai[i] = true; }
}
void IRAM_ATTR gema1() { catat(0, PIN_ECHO1); }
void IRAM_ATTR gema2() { catat(1, PIN_ECHO2); }

void tembak() {                        // kirim bunyi 40 kHz dari dua sensor
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);
}

void baca(int i) {
  if (!selesai[i]) return;             // belum ada gema baru
  selesai[i] = false;
  float jarak = 0.034 * lebar[i] / 2;  // s = v x t / 2, dalam cm
  mobil[i] = jarak > 2 && jarak < JANGKAUAN_CM;
}

// ---------- kamera ----------
uint8_t* foto = nullptr;
size_t ukuranFoto = 0;

bool siapkanKamera() {
  camera_config_t k = pinKamera();     // lihat pin_kamera.h
  k.frame_size   = FRAMESIZE_SVGA;     // 800 x 600
  k.jpeg_quality = 10;
  k.fb_count     = 2;
  k.fb_location  = CAMERA_FB_IN_PSRAM;
  k.grab_mode    = CAMERA_GRAB_LATEST; // selalu ambil gambar terbaru
  return esp_camera_init(&k) == ESP_OK;
}

void ambilFoto() {
  digitalWrite(PIN_FLASH, HIGH);       // jepret!
  delay(60);
  camera_fb_t* fb = esp_camera_fb_get();
  digitalWrite(PIN_FLASH, LOW);
  if (!fb) return;
  uint8_t* baru = (uint8_t*)ps_malloc(fb->len);
  if (baru) {
    memcpy(baru, fb->buf, fb->len);
    free(foto);
    foto = baru;
    ukuranFoto = fb->len;
  }
  esp_camera_fb_return(fb);
}

void kirimFoto() {                     // buka 192.168.4.1 di HP
  if (!foto) { server.send(200, "text/plain", "Belum ada pelanggar"); return; }
  server.sendHeader("Cache-Control", "no-store");
  server.send_P(200, "image/jpeg", (const char*)foto, ukuranFoto);
}

// ---------- layar ----------
void tulis(const char* atas, const char* bawah) {
  char b[17];
  snprintf(b, sizeof b, "%-16s", atas);  lcd.setCursor(0, 0); lcd.print(b);
  snprintf(b, sizeof b, "%-16s", bawah); lcd.setCursor(0, 1); lcd.print(b);
}

void layarSiaga() {
  char teks[17];
  snprintf(teks, sizeof teks, "Batas %.0f km/jam", BATAS_KMJ);
  tulis("Tidak ada mobil", teks);
}

// ---------- program utama ----------
bool menunggu = false;                 // mobil sudah lewat sensor 1
bool dulu1 = false;                    // keadaan sensor 1 sebelumnya
unsigned long t1 = 0, terakhir = 0, hapusLayar = 0;

void setup() {
  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_FLASH, OUTPUT);
  pinMode(PIN_ECHO1, INPUT);
  pinMode(PIN_ECHO2, INPUT);

  Wire.begin(PIN_SDA, PIN_SCL);
  lcd.init();
  lcd.backlight();
  if (!siapkanKamera()) { tulis("Kamera gagal", "Cek kabel pita"); while (true) delay(1000); }
  attachInterrupt(PIN_ECHO1, gema1, CHANGE);  // dipasang setelah kamera aktif
  attachInterrupt(PIN_ECHO2, gema2, CHANGE);

  WiFi.softAP("KameraSantri", "santrifisika");
  server.on("/", kirimFoto);
  server.begin();
  layarSiaga();
}

void hitungLaju(unsigned long t2) {
  float waktu = (t2 - t1) / 1000000.0;       // sekon
  float laju  = JARAK_SENSOR / waktu * 3.6;  // v = s / t, lalu ke km/jam
  char teks[17];
  snprintf(teks, sizeof teks, "Laju: %.0f km/jam", laju);
  if (laju > BATAS_KMJ) { tulis(teks, "NGEBUT! DIFOTO"); ambilFoto(); }
  else                    tulis(teks, "NORMAL");
  hapusLayar = millis() + 4000;
}

void loop() {
  server.handleClient();
  if (digitalRead(PIN_ECHO1) || digitalRead(PIN_ECHO2)) return;  // gema belum selesai
  baca(0);
  baca(1);

  if (!menunggu && mobil[0] && !dulu1) { t1 = naik[0]; menunggu = true; }
  else if (menunggu && mobil[1])       { hitungLaju(naik[1]); menunggu = false; }
  if (menunggu && micros() - t1 > BATAL_MS * 1000) menunggu = false;
  dulu1 = mobil[0];

  if (hapusLayar && millis() > hapusLayar) { layarSiaga(); hapusLayar = 0; }
  if (millis() - terakhir >= 25) { terakhir = millis(); tembak(); }
}
