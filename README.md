# smart-classroom-iot

IoT system for smart classrooms. Arduino/ESP32 nodes detect student presence via PIR sensors, measure temperature, and publish to a Node.js hub. Attendance is logged automatically, and teachers get a live dashboard on their browser.

## Problem

Public schools waste energy heating/cooling empty classrooms, manually taking attendance takes 5-10 minutes per class, and broken equipment (projectors, AC units) goes unreported. This system costs ~R$80 per classroom in hardware and runs on the school's existing WiFi.

## Features

- Automatic attendance detection via PIR (presence = someone is in the seat)
- Temperature and humidity monitoring per classroom
- Projector/AC on/off tracking via current sensor
- Node.js hub aggregates all classroom nodes via MQTT
- Teacher dashboard: live attendance count, room temperature, equipment status
- Admin panel: attendance history, export per class/date
- Low-cost hardware: ESP32 + PIR + DHT22 (~R$80/room)

## Architecture

```
[Classroom 1]                [Classroom N]
ESP32 + PIR + DHT22  ───┐    ESP32 + PIR + DHT22 ──┐
                         │                           │
                   MQTT (WiFi) ──► [Raspberry Pi hub] ──► Node.js server
                                                              │
                                              Teacher browser ◄── live dashboard
```

## MQTT topics

```
classroom/{room_id}/presence     → 0 or 1 (PIR state)
classroom/{room_id}/temperature  → float (°C)
classroom/{room_id}/humidity     → float (%)
classroom/{room_id}/occupancy    → int (estimated count via multi-sensor)
```

## Hardware per classroom node

| Component | Cost (est.) | Purpose |
|-----------|------------|---------|
| ESP32 DevKit | R$35 | WiFi + MQTT client |
| HC-SR501 PIR | R$12 | Presence detection |
| DHT22 | R$18 | Temperature + humidity |
| Power supply 5V | R$15 | Power |

**Total: ~R$80 per classroom**

## Quick start — hub

```bash
git clone https://github.com/evilkobayashi/smart-classroom-iot
cd smart-classroom-iot/server
npm install
cp .env.example .env
node server.js
# dashboard at http://localhost:3000
```

## Quick start — firmware

1. Open `firmware/classroom_node.ino` in Arduino IDE
2. Edit `config.h`: WiFi SSID/pass, MQTT broker IP, room ID
3. Upload to ESP32
4. Watch attendance appear in the dashboard

## Real-world use cases

- **Energy saving**: auto-detect empty classrooms → send alert to turn off AC/lights
- **Attendance**: export attendance logs for school records
- **Maintenance**: alert when room temperature is out of range
- **Security**: after-hours presence detection

## Stack

`Arduino/ESP32` `MQTT (Mosquitto)` `Node.js` `Socket.IO` `SQLite` `Chart.js`
