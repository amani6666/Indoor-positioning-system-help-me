#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BMP280.h>
#include "MPU9250.h"
#include <WiFi.h>
#include <WebSocketsServer.h>
#include <ArduinoJson.h>

#define BUTTON_PIN 12

MPU9250 imu(Wire, 0x68);
Adafruit_BMP280 bmp;
WebSocketsServer webSocket = WebSocketsServer(8080);

// ---- Wi-Fi ----
const char* ssid     = "test";
const char* password = "123456789";

// ---- Bouton ----
volatile bool buttonPressed = false;
unsigned long lastStepTime = 0;
const unsigned long stepDelay = 300;
int stepCount = 0;
float yaw = 0.0;
float prevAz = 0.0;
float filteredAz = 0.0;
const float alpha = 0.9;
bool stepDetected = false;

// ---- Pression / étage ----
const float altitudeSol = 59.0;
float pressionSol = 0.0;
float pressionNiveauMer = 0.0;
const float hauteurEtage = 3.4;

// ---- Coordonnées GPS ----
const float gps_lat = 35.68681;
const float gps_lon = 10.08433;
String gps_address = "Kairouan, Nord, Sahabi 2, Rue Zaher Al Aslami";

// ---- Utils ----
String getCardinalDirection(float deg) {
  if (deg >= 337.5 || deg < 22.5) return "nord";
  else if (deg < 67.5)  return "nord-est";
  else if (deg < 112.5) return "est";
  else if (deg < 157.5) return "sud-est";
  else if (deg < 202.5) return "sud";
  else if (deg < 247.5) return "sud-ouest";
  else if (deg < 292.5) return "ouest";
  else return "nord-ouest";
}

void IRAM_ATTR handleButton() { buttonPressed = true; }

void webSocketEvent(uint8_t num, WStype_t type, uint8_t * payload, size_t length) {
  if (type == WStype_CONNECTED)    Serial.printf("Client connecté (%u)\n", num);
  else if (type == WStype_DISCONNECTED) Serial.printf("Client déconnecté (%u)\n", num);
}

void setup() {
  Serial.begin(115200);
  Wire.begin();

  // Wi-Fi
  Serial.printf("Connexion Wi-Fi à %s...\n", ssid);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println("\nWi-Fi connecté !");
  Serial.print("IP locale : "); Serial.println(WiFi.localIP());

  // WebSocket
  webSocket.begin();
  webSocket.onEvent(webSocketEvent);

  // Bouton
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(BUTTON_PIN), handleButton, FALLING);

  // Capteurs
  if (!imu.begin()) { Serial.println("Erreur MPU9250 !"); while(1) {} }
  if (!bmp.begin(0x76)) { Serial.println("Erreur BMP280 !"); while(1) {} }

  // Calibration pression
  float sumP = 0;
  const int CAL_SAMPLES = 50;
  for (int i = 0; i < CAL_SAMPLES; i++) {
    sumP += bmp.readPressure() / 100.0F;
    delay(50);
  }
  pressionSol = sumP / CAL_SAMPLES;
  pressionNiveauMer = pressionSol / pow(1 - (altitudeSol / 44330.0), 5.255);

  Serial.println("Init terminée. Calibre le capteur en restant immobile.");
}

void loop() {
  imu.readSensor();

  // Calcul du yaw
  float mx = imu.getMagX_uT();
  float my = imu.getMagY_uT();
  yaw = atan2(my, mx) * 180.0 / PI;
  if (yaw < 0) yaw += 360.0;

  // Détection pas
  float az = -imu.getAccelZ_mss() / 9.81;
  filteredAz = alpha * (filteredAz + az - prevAz);
  prevAz = az;

  unsigned long now = millis();
  if (filteredAz > 0.15 && !stepDetected && (now - lastStepTime) > stepDelay) {
    stepCount++;
    lastStepTime = now;
    stepDetected = true;
  } else if (filteredAz <= 0.15) stepDetected = false;

  // Calcul étage
  float pressionMesuree = bmp.readPressure() / 100.0F;
  float altitude = 44330.0 * (1 - pow(pressionMesuree / pressionNiveauMer, 0.1903));
  int etage = round((altitude - altitudeSol) / hauteurEtage);
  if (etage < 0) etage = 0;

  // Affichage continu
  Serial.printf("Pas: %d | Direction (yaw): %.1f° | Etage: %d\n", stepCount, yaw, etage);

  // ALERTE bouton
  if (buttonPressed) {
    buttonPressed = false;
    String dirText = getCardinalDirection(yaw);

    Serial.println("\n--- ALERTE ---");
    Serial.printf("Personne en danger !\n-> Etage : %d\n-> Pas : %d\n-> Direction : %s (%.1f°)\n",
                  etage, stepCount, dirText.c_str(), yaw);
    Serial.printf("Coord GPS: %.6f, %.6f\nAdresse: %s\n", gps_lat, gps_lon, gps_address.c_str());
    Serial.printf("Google Maps: https://maps.google.com/?q=%.6f,%.6f\n", gps_lat, gps_lon);

    // Création JSON alerte
    StaticJsonDocument<512> doc;
    doc["alert"] = true;
    doc["etage"] = etage;
    doc["steps"] = stepCount;
    doc["yaw"] = yaw;
    doc["lat"] = gps_lat;
    doc["lon"] = gps_lon;
    doc["address"] = gps_address;

    String json;
    serializeJson(doc, json);
    webSocket.broadcastTXT(json);   // ENVOIE AU SITE
    Serial.println("ALERTE envoyée: " + json);
  }

  // Envoi JSON normal
  StaticJsonDocument<512> doc;
  doc["alert"] = false;
  doc["steps"] = stepCount;
  doc["etage"] = etage;
  doc["yaw"] = yaw;
  doc["lat"] = gps_lat;
  doc["lon"] = gps_lon;
  doc["address"] = gps_address;
  String json;
  serializeJson(doc, json);
  webSocket.broadcastTXT(json);

  webSocket.loop();
  delay(50);
}











