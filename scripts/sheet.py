# junta quadros em uma folha de contato: python3 scripts/sheet.py saida.jpg f1.jpg f2.jpg ...
import sys
from PIL import Image, ImageDraw
out, files = sys.argv[1], sys.argv[2:]
ims = [Image.open(f) for f in files]
w, h = ims[0].size
cols = 2
rows = (len(ims) + 1) // 2
s = Image.new('RGB', (w * cols, h * rows), 'black')
for i, im in enumerate(ims):
    s.paste(im, ((i % cols) * w, (i // cols) * h))
    d = ImageDraw.Draw(s)
    d.text(((i % cols) * w + 8, (i // cols) * h + 8), files[i].split('/')[-1], fill='yellow')
s.save(out, quality=85)
