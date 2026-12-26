# Installation Guide

Windows 11 PowerShell:

```powershell
py -3.12 -m venv .venv312
.\.venv312\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Set only local values in `.env`. Start the Flask UI:

```powershell
python -m roadguard
```

Start the FastAPI backend in a second terminal:

```powershell
$env:ROADGUARD_API_PORT="8001"
$env:ROADGUARD_MOCK_HARDWARE_ENABLED="true"
$env:ROADGUARD_SERIAL_BRIDGE_ENABLED="false"
python -m backend.main
```

Open `http://127.0.0.1:5000`, `http://127.0.0.1:8001/docs`, and `http://127.0.0.1:8001/health`.
The mock-hardware environment setting is for demonstration only; the dashboard labels these readings as simulated and does not mark them as physical ESP32 telemetry. Omit it and enable the serial bridge when testing real hardware.

## ESP32 connection preparation

The ESP32 and laptop must be on the same trusted Wi-Fi network. Find the laptop's LAN address with `ipconfig`, create `roadguard_config.py` on the ESP32 from `esp32_firmware/roadguard_config.example.py`, and set the board's SSID, password, and `SERVER_URL` using that LAN address. Keep the example's `roadguard_config.py` out of source control.

To allow LAN access, start FastAPI in PowerShell with:

```powershell
$env:ROADGUARD_API_HOST="0.0.0.0"
$env:ROADGUARD_API_PORT="8001"
python -m backend.main
```

Allow port 8001 only on a trusted private network. Verify `http://127.0.0.1:8001/health` on the laptop before starting the ESP32. The board requires working NTP to send timestamps accepted by the backend. Hardware readings and wiring must be checked on the actual device; laptop simulation is not a hardware test.

## Live GPS and driving alerts

The dashboard's **Start GPS** button uses browser geolocation while the page is open. It requires location permission and HTTPS (localhost is allowed), and the browser position stays in that page; it is not uploaded to a remote service. For vehicle telemetry, a GNSS receiver must be connected to the ESP32 and its firmware must emit valid GPS fields in the serial `@NEXUS` JSON packet, for example:

```json
{"gps":{"latitude":15.5,"longitude":80.05,"speed_kmh":48.5,"accuracy_m":4.0}}
```

The serial bridge validates and forwards those fields to the local API. The existing `Road_Safety.ino` firmware does not read a GPS module; GNSS wiring, baud rate, and firmware support must be implemented and tested for the chosen receiver before deployment.

Live zone warnings ignore the seeded `NEXUS DEMO - LOCATION ONLY` points. Add verified accident locations using `POST /api/accident-spots`; set `speed_limit_kmh` from a verified posted limit to enable overspeed warnings within that spot's configured radius. Without a known limit, no overspeed alert is inferred. The app currently has no road-condition or one-way-road data, so it makes no such alerts. Browser audio must be enabled by a user gesture. These are advisory UI alerts, not a certified vehicle safety system; the local API and sample data are not production-ready for public vehicle deployment.
