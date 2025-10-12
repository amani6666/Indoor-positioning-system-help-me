# Heelpmee - Indoor Positioning System for Personal Safety
## 🎯 Overview
Heelpmee is an innovative personal safety platform that combines advanced IoT technology with efficient human coordination to protect individuals in dangerous situations. This project focuses on developing an **indoor positioning system** that enables accurate location tracking inside buildings during emergency situations.

The platform operates 24/7 and consists of three fundamental pillars:

1. **IoT Device**: A compact, autonomous device that triggers alerts independently of smartphones, reducing the risk of neutralization by aggressors
2. **Management Center (CRM)**: Receives, processes, and coordinates real-time alerts, locating victims and directing security forces
3. **Security Force Collaboration**: Close coordination with local police, gendarmerie, and emergency services for rapid interventions


## 🎥 Demo Video

Watch the Heelpmee Indoor Positioning System in action:

[![Demo Video](https://img.youtube.com/vi/YOUR_VIDEO_ID/0.jpg)](https://www.youtube.com/watch?v=nNButrIOjBo))

*Click the image above to watch the full demonstration*

### Circuit Wiring Diagram

<p align="center">
  <img width="607" height="700" alt="ESP32 Wiring Diagram with BMP280 and MPU9250 sensors" src="https://github.com/user-attachments/assets/b34c3c14-104a-4809-9828-d6e6f0f25d3b" />
</p>

*Figure 1: real wiring photo showing ESP32 Wroom connections to BMP280, MPU9250, and SOS button*



## 🔌 Wiring Connection Table

| Component | Component Pin | ESP32 Pin | Signal Type | Notes |
|-----------|---------------|-----------|-------------|-------|
| **BMP280** | VCC | 3.3V | Power | ⚠️ DO NOT use 5V |
| **BMP280** | GND | GND | Ground | Common ground |
| **BMP280** | SCL | GPIO 22 | I2C Clock | Shared I2C bus |
| **BMP280** | SDA | GPIO 21 | I2C Data | Shared I2C bus |
| **MPU9250** | VCC | 3.3V | Power | ⚠️ DO NOT use 5V |
| **MPU9250** | GND | GND | Ground | Common ground |
| **MPU9250** | SCL | GPIO 22 | I2C Clock | Shared I2C bus |
| **MPU9250** | SDA | GPIO 21 | I2C Data | Shared I2C bus |
| **SOS Button** | Terminal 1 | GPIO 15 | Digital Input | With pull-down resistor |
| **SOS Button** | Terminal 2 | GND | Ground | - |

> **⚠️ Important:** Both sensors share the same I2C bus (SCL/SDA pins). Use 3.3V only!



## 🚨 Problem Statement

Personal safety is a major concern in many contexts: assaults, harassment, accidents, or medical emergencies. Existing solutions (mobile apps, traditional emergency calls) have significant limitations:

- Dependence on immediate smartphone availability
- Require manual operation, which is difficult under stress or during an attack
- Don't always guarantee precise and instant victim location

**Our Solution**: A discrete, autonomous, and efficient IoT device that triggers instant alerts connected to an operational management center, enabling real-time coordination with local security forces.

## 🎯 Project Objectives

The primary goal is to develop an **indoor safety IoT solution** that allows users in danger to trigger fast, reliable alerts enriched with contextual information about their movement inside a building.

### Specific Objectives:

- **IoT Device Development**: Design a prototype based on ESP32 WROOM, equipped with an SOS push button and sensors (BMP280, MPU9250)
- **Location Reference**: Pre-set GPS coordinates (latitude/longitude) of the building as an anchor point for map display
- **Dynamic Indoor Detection**:
  - Use barometric sensor (BMP280) to estimate floor changes based on atmospheric pressure
  - Exploit accelerometer and gyroscope (MPU9250) to count steps and determine direction
- **Alert Triggering**: Activate SOS mode by holding the button for more than 5 seconds
- **Successive Path Management**: Generate multiple consecutive alerts, each reflecting a new indoor position (floor, steps, direction) relative to the fixed GPS point
- **Transmission & Visualization**: Send data to a web interface with Leaflet integration displaying:
  - GPS reference point (building exterior)
  - Indoor information (floor, steps, direction) associated with each alert

## 🏗️ System Architecture

```
┌─────────────────┐
│   IoT Device    │
│   (ESP32)       │
│  - BMP280       │
│  - MPU9250      │
│  - SOS Button   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Web Interface  │
│   (Leaflet)     │
│  - GPS Point    │
│  - Floor Info   │
│  - Movement     │
└─────────────────┘
```

## 🔧 Hardware Components

| Component | Description | Purpose |
|-----------|-------------|---------|
| **ESP32 WROOM** | Main microcontroller | Data processing and transmission |
| **BMP280** | Barometric pressure sensor | Floor/elevation detection |
| **MPU9250** | 9-axis motion sensor | Step counting and direction tracking |
| **SOS Button** | Push button | Emergency alert trigger (5+ seconds) |

## ✨ Features

- ⚡ **Instant Alert**: Trigger emergency alerts by holding SOS button for 5+ seconds
- 🏢 **Floor Detection**: Automatic floor identification using barometric pressure changes
- 👣 **Step Counting**: Track movement inside buildings using accelerometer data
- 🧭 **Direction Tracking**: Determine user direction using gyroscope data
- 📍 **GPS Reference**: Fixed building coordinates as base reference point
- 🗺️ **Real-time Visualization**: Web-based map display with Leaflet integration
- 🔄 **Multiple Alerts**: Support for successive alert generation with updated positions
- 🔋 **Autonomous Operation**: Works independently without smartphone dependency

## 🔄 How It Works

1. **Initialization**: The system sets a GPS reference point for the building
2. **Monitoring**: Sensors continuously track pressure (floor level) and motion (steps/direction)
3. **Alert Trigger**: User holds SOS button for 5+ seconds to activate emergency mode
4. **Data Collection**: System captures current floor, step count, and direction
5. **Transmission**: Alert data is sent to the web interface
6. **Visualization**: Leaflet map displays the reference GPS point with indoor position data
7. **Multiple Paths**: System allows generation of additional alerts with updated positions

## 📦 Installation

### Prerequisites
- Arduino IDE or PlatformIO
- ESP32 board support
- Required libraries:
  - Adafruit BMP280
  - MPU9250 (or equivalent)
  - WiFi library for ESP32

### Setup Steps

1. Clone the repository:
```bash
git clone https://github.com/amani6666/Indoor-positioning-system-help-me.git
cd Indoor-positioning-system-help-me
```

2. Install required libraries through Arduino IDE Library Manager

3. Configure WiFi credentials in the code

4. Set the building's GPS reference coordinates

5. Upload the code to your ESP32 device

6. Open the web interface to view the map

## 🎮 Usage

1. **Initial Setup**: 
   - Power on the device
   - Ensure WiFi connection is established
   - Verify GPS reference point is set correctly

2. **Normal Operation**:
   - Carry the device with you
   - Sensors automatically track your movement

3. **Emergency Alert**:
   - Hold the SOS button for 5+ seconds
   - System sends alert with your indoor position
   - View your location on the web map

4. **Multiple Alerts**:
   - Generate additional alerts as you move
   - Each alert updates your position on the map

## 💻 Technology Stack

- **Hardware**: ESP32 WROOM, BMP280, MPU9250
- **Programming**: C/C++ (Arduino framework)
- **Sensors**: I2C communication protocol
- **Visualization**: Leaflet.js for web mapping
- **Connectivity**: WiFi (ESP32)

## 🚀 Future Improvements

- [ ] Battery optimization for longer operation
- [ ] Encrypted data transmission
- [ ] Mobile app integration
- [ ] Machine learning for improved direction accuracy
- [ ] Multi-building support
- [ ] Integration with CRM management center
- [ ] Real-time alerts to security forces

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is part of an internship project for Heelpmee platform development.

---

**⚠️ Note**: This is a prototype system developed for educational and demonstration purposes. For production deployment, additional security measures, testing, and certifications are required.

## 📧 Contact

For questions or collaboration inquiries, please open an issue in this repository.

---

**Made with ❤️ for personal safety and emergency response**
