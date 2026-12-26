import pytest

from backend.hardware.serial_bridge import SerialBridge


def test_serial_bridge_forwards_valid_gps_telemetry():
    published = []
    bridge = SerialBridge(published.append)
    bridge._publish({
        "gps": {
            "latitude": 15.5,
            "longitude": 80.05,
            "speed_kmh": 48.5,
            "accuracy_m": 4.0,
        }
    })

    assert published[0]["sensor_validity"]["gps"] is True
    assert published[0]["gps"] == {
        "latitude": 15.5,
        "longitude": 80.05,
        "speed_kmh": 48.5,
        "accuracy_m": 4.0,
    }


def test_serial_bridge_rejects_invalid_gps_telemetry():
    bridge = SerialBridge(lambda payload: None)

    with pytest.raises(ValueError, match="GPS"):
        bridge._publish({"gps": {"latitude": 100, "longitude": 80.05}})
