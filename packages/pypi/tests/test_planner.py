import json
import subprocess
import sys
import pytest
from water_extraction_planner import ExtractionInput, plan_multi_room_extraction, plan_water_extraction


def test_carpet_room_plan():
    plan = plan_water_extraction(20, 15, 2, surface="carpet", category=2)
    assert plan.area_sq_ft == 300.0
    assert plan.room_volume_cu_ft == 2400.0
    assert 370 < plan.standing_water_gallons < 378
    assert plan.surface_retention_gallons == 105.0
    assert plan.equipment.air_movers >= 6
    assert plan.equipment.dehumidifier_pints_per_day >= 55
    assert len(plan.safety_warnings) >= 2


def test_deep_flood_truck_mount_and_warnings():
    plan = plan_water_extraction(40, 30, 4, surface="concrete", category=3)
    assert plan.total_extractable_gallons > 2500
    assert "Truck-mounted" in plan.equipment.pump_tier
    assert any("Category 3" in w for w in plan.safety_warnings)


def test_multi_room_aggregation():
    res = plan_multi_room_extraction([
        ExtractionInput(12, 12, 1.5, "carpet", 1),
        ExtractionInput(10, 8, 2.0, "hardwood", 2),
    ])
    assert res.total_area_sq_ft == 224.0
    assert res.max_category == 2
    assert res.total_air_movers >= 5


def test_validation_errors():
    with pytest.raises(ValueError):
        plan_water_extraction(0, 10, 1)
    with pytest.raises(ValueError):
        plan_water_extraction(10, 10, -1)
    with pytest.raises(ValueError):
        plan_water_extraction(10, 10, 1, surface="mud")
    with pytest.raises(ValueError):
        plan_water_extraction(10, 10, 1, category=4)
    with pytest.raises(ValueError):
        plan_multi_room_extraction([])


def test_cli_help_and_json():
    help_proc = subprocess.run([sys.executable, "-m", "water_extraction_planner.cli", "--help"], capture_output=True, text=True, check=True)
    assert "usage:" in help_proc.stdout.lower()
    json_proc = subprocess.run(
        [sys.executable, "-m", "water_extraction_planner.cli", "--length", "16", "--width", "12", "--depth", "2", "--surface", "hardwood", "--json"],
        capture_output=True, text=True, check=True
    )
    data = json.loads(json_proc.stdout)
    assert data["area_sq_ft"] == 192.0
    assert data["surface"] == "hardwood"
