// Pemantau tandon asrama - Santri Fisika
// Ultrasonik + 4 LED + relai pompa + sensor aliran + halaman pantau di HP (satu jaringan WiFi)
#include <WiFi.h>
#include <WebServer.h>

const char* WIFI_NAMA  = "ISI_NAMA_WIFI";
const char* WIFI_SANDI = "ISI_SANDI_WIFI";

const int PIN_TRIG = 5, PIN_ECHO = 18;               // ECHO lewat pembagi tegangan 1k : 2k
const int PIN_LED[4]   = {33, 27, 26, 25};           // merah, kuning, biru, hijau
const float BATAS_LED[4] = {10, 40, 70, 95};         // persen isi
const int PIN_RELAI = 23, PIN_ALIRAN = 19;           // sinyal aliran juga lewat pembagi 1k : 2k
const int RELAI_NYALA = LOW, RELAI_MATI = HIGH;      // tukar kalau modul relaimu aktif HIGH

// Sesuaikan dengan tandonmu (cm)
const float JARAK_KOSONG = 150.0;                    // sensor ke dasar tandon
const float JARAK_PENUH  = 25.0;                     // harus > 20-25 cm: batas buta sensor kedap air
const float PULSA_PER_LITER = 450.0;                 // YF-S201, kalibrasi dengan ember berukuran
const int   JUMLAH_SANTRI = 100;                     // contoh
const float ISI_NYALA = 40.0, ISI_MATI = 95.0;       // dua batas = pompa tidak kedap-kedip

volatile unsigned long pulsa = 0;
void IRAM_ATTR hitungPulsa() { pulsa++; }

WebServer server(80);
float persen = 0;
bool pompa = false, sensorOke = false;
int gagal = 0;
unsigned long terakhirUkur = 0, mulaiHari = 0;

float ukurJarakCm() {                                // -1 kalau tidak ada gema
  digitalWrite(PIN_TRIG, LOW);  delayMicroseconds(3);
  digitalWrite(PIN_TRIG, HIGH); delayMicroseconds(20);
  digitalWrite(PIN_TRIG, LOW);
  unsigned long t = pulseIn(PIN_ECHO, HIGH, 30000);
  if (t == 0) return -1;
  return 0.034 * t / 2.0;                            // s = v x t / 2, v = 340 m/s = 0,034 cm/us
}

float nilaiTengah() {                                // buang nilai aneh karena riak air
  float a[5]; int n = 0;
  for (int i = 0; i < 5; i++) { float d = ukurJarakCm(); if (d > 0) a[n++] = d; delay(60); }
  if (n < 3) return -1;
  for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) if (a[j] < a[i]) { float x = a[i]; a[i] = a[j]; a[j] = x; }
  return a[n / 2];
}

float literHariIni() {
  noInterrupts(); unsigned long p = pulsa; interrupts();
  return p / PULSA_PER_LITER;
}

void halaman() {
  float L = literHariIni();
  String h = "<!doctype html><meta name=viewport content='width=device-width'><meta http-equiv=refresh content=3>"
             "<title>Air Asrama</title><body style='font-family:sans-serif;text-align:center;background:#dff4ff'>";
  h += "<h2>Air Asrama</h2><h1>" + (sensorOke ? String(persen, 0) + "%" : String("sensor bermasalah")) + "</h1>";
  h += "<p>Pompa: <b>" + String(pompa ? "NYALA" : "MATI") + "</b></p>";
  h += "<p>Pemakaian: <b>" + String(L, 0) + " L</b></p>";
  h += "<p>Per santri: <b>" + String(L / JUMLAH_SANTRI, 1) + " L</b></p></body>";
  server.send(200, "text/html; charset=utf-8", h);
}

void setup() {
  Serial.begin(115200);
  digitalWrite(PIN_RELAI, RELAI_MATI); pinMode(PIN_RELAI, OUTPUT); digitalWrite(PIN_RELAI, RELAI_MATI);
  pinMode(PIN_TRIG, OUTPUT); pinMode(PIN_ECHO, INPUT);
  for (int i = 0; i < 4; i++) pinMode(PIN_LED[i], OUTPUT);
  pinMode(PIN_ALIRAN, INPUT);
  attachInterrupt(digitalPinToInterrupt(PIN_ALIRAN), hitungPulsa, RISING);
  WiFi.begin(WIFI_NAMA, WIFI_SANDI);                 // tidak ditunggu: pompa tetap terkendali tanpa WiFi
  server.on("/", halaman);
  server.begin();
}

void loop() {
  server.handleClient();
  unsigned long kini = millis();
  if (kini - terakhirUkur >= 2000) {
    terakhirUkur = kini;
    float d = nilaiTengah();
    if (d > 0) {
      gagal = 0; sensorOke = true;
      persen = constrain((JARAK_KOSONG - d) / (JARAK_KOSONG - JARAK_PENUH) * 100.0, 0.0, 100.0);
      if (persen >= ISI_MATI) pompa = false;
      else if (persen <= ISI_NYALA) pompa = true;    // di antara dua batas: biarkan seperti semula
    } else if (++gagal >= 3) {
      sensorOke = false; pompa = false;              // gagal mengukur = pompa mati, supaya aman
    }
    digitalWrite(PIN_RELAI, pompa ? RELAI_NYALA : RELAI_MATI);
    for (int i = 0; i < 4; i++) digitalWrite(PIN_LED[i], sensorOke && persen >= BATAS_LED[i]);
    Serial.println("isi " + String(persen, 0) + "%  " + WiFi.localIP().toString());
  }
  if (kini - mulaiHari >= 86400000UL) {              // hitungan baru tiap 24 jam sejak dinyalakan
    mulaiHari = kini;
    noInterrupts(); pulsa = 0; interrupts();
  }
}
