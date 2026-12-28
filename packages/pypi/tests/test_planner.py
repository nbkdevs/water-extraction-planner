import unittest
from water_extraction_planner import plan_water_extraction

class TestPlanner(unittest.TestCase):
    def test_standard_room(self):
        res = plan_water_extraction(20, 15, 2, "carpet", 1)
        self.assertEqual(res.area_sq_ft, 300)
        self.assertGreater(res.total_gallons, 450)
        self.assertEqual(res.baseline_air_movers, 5)

    def test_category_three(self):
        res = plan_water_extraction(12, 10, 1, "tile", 3)
        self.assertIn("truck-mount", res.equipment_tier.lower())

    def test_validation(self):
        with self.assertRaises(ValueError):
            plan_water_extraction(-5, 10, 1)

if __name__ == "__main__":
    unittest.main()
