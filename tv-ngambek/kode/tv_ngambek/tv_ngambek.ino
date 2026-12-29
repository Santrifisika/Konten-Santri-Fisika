// TV Ngambek - Santri Fisika
// TV 12 V mati kalau ada orang terlalu dekat selama 5 detik berturut-turut, dan menyala lagi setelah ia mundur.
//
// Papan   : Arduino Nano (Tools > Board > Arduino Nano; kalau gagal unggah, coba Processor "ATmega328P (Old Bootloader)")
//
// HC-SR04 : VCC -> 5V, GND -> GND, TRIG -> D9, ECHO -> D8
// Relai   : VCC -> 5V, GND -> GND, IN -> D12   (modul 5 V, LOW LEVEL TRIGGER)
// Daya TV : adaptor (+) -> COM, NC -> TV (+), TV (-) -> adaptor (-)
// Nano    : VIN -> adaptor 12 V (+), GND -> adaptor (-)

const int PIN_TRIG  = 9;
const int PIN_ECHO  = 8;
const int PIN_RELAI = 12;

// Relai menarik kontak = NC lepas = TV mati. Kalau relaimu high level trigger, tukar LOW dan HIGH.
const int TV_MATI  = LOW;
const int TV_NYALA = HIGH;

const int BATAS_CM = 60;                    // lebih dekat dari ini = "zona dekat"
const unsigned long SABAR_MS   = 5000;      // harus dekat selama ini, tanpa putus, baru TV mati
const unsigned long MUNDUR_MS  = 1000;      // harus jauh selama ini, baru TV menyala lagi

bool tvMati = false;
bool dekatTadi = false;
unsigned long sejak = 0;                    // kapan keadaan dekat/jauh yang sekarang dimulai

// Jarak dalam cm. Tidak ada gema (terlalu jauh, atau bunyi terserap) dianggap 400 cm.
int ukurJarak() {
  digitalWrite(PIN_TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);
  unsigned long waktu = pulseIn(PIN_ECHO, HIGH, 25000UL);   // mikrodetik, pulang pergi
  if (waktu == 0) return 400;
  return (int)(waktu * 0.034 / 2);          // s = v x t / 2, v = 340 m/s = 0,034 cm per mikrodetik
}

// Nilai tengah dari tiga pengukuran, supaya satu bacaan yang meleset tidak mengulang hitungan.
int jarakTengah() {
  int a = ukurJarak(); delay(30);
  int b = ukurJarak(); delay(30);
  int c = ukurJarak(); delay(30);
  return max(min(a, b), min(max(a, b), c));
}

void setup() {
  digitalWrite(PIN_RELAI, TV_NYALA);        // tulis dulu, supaya relai tidak "klik" saat dinyalakan
  pinMode(PIN_RELAI, OUTPUT);
  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);
  Serial.begin(9600);
  sejak = millis();
}

void loop() {
  int jarak = jarakTengah();
  bool dekat = jarak < BATAS_CM;
  unsigned long kini = millis();

  if (dekat != dekatTadi) {                 // mundur sebentar saja, hitungan mulai lagi dari 0
    dekatTadi = dekat;
    sejak = kini;
  }
  if (dekat && !tvMati && kini - sejak >= SABAR_MS) tvMati = true;
  if (!dekat && tvMati && kini - sejak >= MUNDUR_MS) tvMati = false;
  digitalWrite(PIN_RELAI, tvMati ? TV_MATI : TV_NYALA);

  Serial.print(jarak);
  Serial.print(" cm  ");
  Serial.println(tvMati ? "NGAMBEK" : (dekat ? "dekat, sabar..." : "aman"));
}
