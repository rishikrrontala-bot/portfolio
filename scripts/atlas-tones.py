"""Run with Python and Pillow after replacing portfolio covers."""
from pathlib import Path
import json
from PIL import Image, ImageStat

src = Path(__file__).resolve().parents[1] / 'src'
tones = {}
for path in sorted((src / 'assets/work').glob('*.jpg')):
    with Image.open(path) as image:
        gray = image.convert('L')
        w, h = gray.size
        # Desktop filmstrip shows the central slice. Give the full map image
        # some weight too, so covers with dark borders stay in the right group.
        crop = gray.crop((w * .31, 0, w * .69, h))
        tones[path.stem] = round(.7 * ImageStat.Stat(crop).mean[0] +
                                 .3 * ImageStat.Stat(gray).mean[0], 2)
ordered = dict(sorted(tones.items(), key=lambda pair: pair[1]))
(src / 'data/atlas-tones.json').write_text(json.dumps(ordered, indent=2) + '\n')
