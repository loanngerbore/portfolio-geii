// AOP Arduino · Piano Tiles · Loann Gerbore · BUT 1 GEII
// Transcription des captures du compte rendu, pages 5 à 7.
// Les commentaires et la mise en forme ont été relus pour le portfolio.

#include <stdint.h>
#include "TouchScreen.h"
#define YP A2
#define XM A3
#define YM 8
#define XP 9

#include <Adafruit_GFX.h>
#include <Adafruit_TFTLCD.h>
#define LCD_CS A3
#define LCD_CD A2
#define LCD_WR A1
#define LCD_RD A0
#define LCD_RESET A4

#define BLACK 0x0000
#define BLUE  0x001F
#define RED   0xF800
#define GREEN 0x07E0
#define WHITE 0xFFFF

Adafruit_TFTLCD tft(LCD_CS, LCD_CD, LCD_WR, LCD_RD, LCD_RESET);
TouchScreen ts = TouchScreen(XP, YP, XM, YM, 300);

int tab[] = {2, 1, 2, 3};  // Colonne de chaque bloc, du haut vers le bas
bool jeu = false;
int score = 0;

void afficher() {
  tft.fillScreen(WHITE);
  for (int i = 0; i < 4; i++) {
    tft.fillRect(tab[i] * 60, i * 80, 60, 80, BLACK);
  }
  tft.setCursor(205, 20);
  tft.setTextColor(RED);
  tft.setTextSize(2);
  tft.print(score);
}

void defiler() {
  for (int i = 3; i > 0; i--) {
    tab[i] = tab[i - 1];
  }
  tab[0] = random(0, 4);
}

void perdu() {
  tft.fillScreen(RED);
  tft.setCursor(75, 100);
  tft.setTextColor(BLUE);
  tft.setTextSize(3);
  tft.print("PERDU");

  tft.setCursor(40, 150);
  tft.setTextColor(BLUE);
  tft.setTextSize(3);
  tft.print("Score : ");
  tft.print(score);
}

void menu() {
  tft.fillScreen(WHITE);
  tft.setCursor(40, 100);
  tft.setTextColor(BLACK);
  tft.setTextSize(2);
  tft.print("TAP THE SCREEN");
  tft.setCursor(68, 130);
  tft.print("TO START");

  tft.setCursor(10, 300);
  tft.setTextSize(1);
  tft.print("AOP ARDUINO - Loann GERBORE");

  tft.setCursor(10, 10);
  tft.setTextColor(BLUE);
  tft.setTextSize(2);
  tft.print("GEII");
}

void setup() {
  Serial.begin(9600);
  tft.begin(0x9341);
  menu();
}

void loop() {
  TSPoint p = ts.getPoint();
  pinMode(XM, OUTPUT);
  pinMode(YP, OUTPUT);

  if (p.z > ts.pressureThreshhold) {
    if (jeu == false) {
      jeu = true;
      score = 0;
      afficher();
      delay(300);
      return;
    }

    Serial.print("X = ");          Serial.print(p.x);
    Serial.print("\tY = ");        Serial.print(p.y);
    Serial.print("\tPressure = "); Serial.println(p.z);

    // Les axes du tactile et de l'écran sont croisés.
    int y = map(p.x, 130, 945, 0, 320);
    int x = map(p.y, 900, 120, 0, 240);

    if (y >= 240 && x >= tab[3] * 60 && x <= tab[3] * 60 + 60) {
      score++;
      if (score == 10) {
        tft.fillScreen(GREEN);
        tft.setCursor(40, 100);
        tft.setTextColor(WHITE);
        tft.setTextSize(3);
        tft.print("BIEN JOUE");
        tft.setCursor(35, 160);
        tft.print("SCORE : 10");
        delay(1000);
      }
      defiler();
      afficher();
      delay(300);
    } else {
      perdu();
      delay(2000);
      menu();
      jeu = false;
    }
  }
}
