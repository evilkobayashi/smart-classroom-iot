#include <WiFi.h>
#include <PubSubClient.h>
#include <DHT.h>
#include "config.h"

DHT dht(DHT_PIN, DHT22);
WiFiClient wifiClient;
PubSubClient mqtt(wifiClient);

void publish(const char* metric, float value) {
  char topic[80], payload[20];
  snprintf(topic, sizeof(topic), "classroom/%s/%s", ROOM_ID, metric);
  snprintf(payload, sizeof(payload), "%.1f", value);
  mqtt.publish(topic, payload, true);
}

void setup() {
  Serial.begin(115200);
  pinMode(PIR_PIN, INPUT);
  dht.begin();
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) delay(500);
  mqtt.setServer(MQTT_BROKER, MQTT_PORT);
  while (!mqtt.connected()) { mqtt.connect(ROOM_ID); delay(1000); }
}

void loop() {
  mqtt.loop();
  int presence = digitalRead(PIR_PIN);
  float temp = dht.readTemperature();
  float hum  = dht.readHumidity();

  publish("presence", presence);
  if (!isnan(temp)) publish("temperature", temp);
  if (!isnan(hum))  publish("humidity", hum);

  delay(INTERVAL_MS);
}
