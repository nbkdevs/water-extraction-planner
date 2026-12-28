import argparse, json
from .planner import plan_water_extraction

def main():
    p = argparse.ArgumentParser(description="Emergency Water Extraction Planner")
    p.add_argument("--length", type=float, default=20.0)
    p.add_argument("--width", type=float, default=15.0)
    p.add_argument("--depth", type=float, default=2.0)
    p.add_argument("--surface", default="carpet", choices=["concrete", "tile", "hardwood", "carpet"])
    p.add_argument("--category", type=int, default=1, choices=[1, 2, 3])
    a = p.parse_args()
    print(json.dumps(plan_water_extraction(a.length, a.width, a.depth, a.surface, a.category).to_dict(), indent=2))

if __name__ == "__main__":
    main()
