// Keran wudu otomatis - Santri Fisika (pilihan lanjutan; di video sensor langsung ke relai tanpa Arduino)
// Sensor inframerah OUT -> D2, relai IN -> D7, pompa mini 5 V lewat kontak COM-NO
const int PIN_SENSOR = 2;
const int PIN_RELAI  = 7;

// Banyak modul relai aktif LOW. Kalau pompa malah menyala saat tidak ada tangan, tukar dua nilai ini.
const int RELAI_NYALA = LOW;
const int RELAI_MATI  = HIGH;

const unsigned long JEDA_MATI = 400;      // ms, supaya air tidak putus-putus saat tangan bergeser
const unsigned long MAKS_NYALA = 60000;   // ms, pengaman kalau sensor kotor atau tertutup terus

unsigned long terakhirAdaTangan = 0;
unsigned long mulaiAdaTangan = 0;
bool sebelumnyaAda = false;

void setup() {
  digitalWrite(PIN_RELAI, RELAI_MATI);    // tulis dulu, supaya relai tidak "klik" saat menyala
  pinMode(PIN_RELAI, OUTPUT);
  pinMode(PIN_SENSOR, INPUT);
}

void loop() {
  unsigned long kini = millis();
  bool adaTangan = digitalRead(PIN_SENSOR) == LOW;   // modul LM393: LOW = ada pantulan

  if (adaTangan) {
    if (!sebelumnyaAda) mulaiAdaTangan = kini;
    terakhirAdaTangan = kini;
  }
  sebelumnyaAda = adaTangan;

  bool terlaluLama = adaTangan && (kini - mulaiAdaTangan > MAKS_NYALA);
  bool baruSaja = terakhirAdaTangan > 0 && (kini - terakhirAdaTangan < JEDA_MATI);

  digitalWrite(PIN_RELAI, (baruSaja && !terlaluLama) ? RELAI_NYALA : RELAI_MATI);
  delay(20);
}
