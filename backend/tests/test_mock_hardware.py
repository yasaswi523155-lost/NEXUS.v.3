import queue

from backend.hardware.mock_hardware import MockHardwareService


def test_mock_hardware_emits_bounded_sensor_values_without_fake_gps():
    readings = queue.Queue()
    service = MockHardwareService(readings.put, interval_seconds=0.25)
    service.start()
    try:
        reading = readings.get(timeout=2)
    finally:
        service.stop()

    assert reading["device_id"] == "MOCK-HARDWARE-DEMO"
    assert reading["sensor_validity"]["ultrasonic"] is True
    assert reading["sensor_validity"]["ldr"] is True
    assert reading["sensor_validity"]["mpu6050_accel"] is True
    assert reading["sensor_validity"]["mpu6050_gyro"] is True
    assert reading["sensor_validity"]["gps"] is False
    assert "gps" not in reading
    assert 2 <= reading["ultrasonic"]["distance_cm"] <= 400
    assert reading["acceleration"]["z_g"] == 1.0
