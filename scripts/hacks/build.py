import json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import HACKS
import build_rw, build_math  # noqa
out = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'data', 'hacks.json')
with open(out, 'w', encoding='utf-8') as f:
    json.dump(HACKS, f, ensure_ascii=False, indent=2)
print(len(HACKS), 'written')
