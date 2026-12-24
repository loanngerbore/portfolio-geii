"""Rebuild PCB data maps from the two EQ21 fabrication dossiers.
Run with Python, pypdf, numpy and Pillow. No dependencies at site runtime.
"""
from pathlib import Path
import json

import numpy as np
from PIL import Image
from pypdf import PdfReader


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/kah/cartes'
DOCS = ROOT / 'public/kah/docs'


def regions(mask):
    """Group horizontal spans into connected regions, preserving drill holes."""
    parent = [0]

    def root(i):
        while i != parent[i]:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    ids = np.zeros(mask.shape, dtype=np.int32)
    for y, row in enumerate(mask):
        ends = np.flatnonzero(np.diff(row, prepend=False, append=False))
        for start, end in ends.reshape(-1, 2):
            overlaps = set(ids[y-1, start:end])
            overlaps.discard(0)
            if overlaps:
                label = root(overlaps.pop())
                for k in overlaps:
                    parent[root(k)] = label
            else:
                label = len(parent)
                parent.append(label)
            ids[y, start:end] = label
    return np.array([root(i) for i in range(len(parent))])[ids]


def export(name, width, crop, seeds):
    # DDF fig. 2 and 3. Top artwork is mirrored for fabrication.
    pdf = PdfReader(DOCS / f'kah-{name}.pdf')
    x_top, x_bottom, y, w, h = crop

    def layer(page, x):
        raw = np.asarray(pdf.pages[page-1].images[0].image)[:, :, 0]
        mask = raw[y:y+h, x:x+w] < 128
        assert mask.shape == (h, w)
        return np.fliplr(mask) if page == 6 else mask

    upper = layer(6, x_top)
    ppm = w / width
    layers = [regions(upper), regions(layer(7, x_bottom))]
    # A channel per side. 0 = substrate, 32 = unselected copper, then 64..192.
    # Seeds (face, x, y) in mm on the annular rings of specific signal nets.
    data = np.stack([np.where(a != 0, 32, 0) for a in layers], axis=2).astype('uint8')
    for index, group in enumerate(seeds, 2):
        for face, x, y in group:
            ids = layers[face]
            label = ids[round(y*ppm), round((x+.55)*ppm)]
            area = ids == label
            assert label and area.sum() < .09*w*h, (name, x, y)
            data[:, :, face][area] = index*32

    holes = regions(~upper)
    ys, xs = np.nonzero(holes)
    groups = holes[ys, xs]
    count = np.bincount(groups)
    cx = np.bincount(groups, weights=xs)/np.maximum(1, count)
    cy = np.bincount(groups, weights=ys)/np.maximum(1, count)
    pads = []
    for i in np.flatnonzero((count > .025*ppm**2) & (count < .7*ppm**2)):
        ix, iy = round(cx[i]), round(cy[i])
        dx = round(ppm*.55)
        # Exclude counters in text and marks on the two masks.
        if not layers[0][iy, ix+dx] or not layers[1][iy, ix+dx]:
            continue
        x, y = round(cx[i]/ppm, 2), round(cy[i]/ppm, 2)
        if name == 'emetteur' and 7 < x < 12 and 10 < y < 70:
            continue  # large slider mounting slots, modelled separately
        pads.append([x, y])

    # The blue channel is unused. Store unfiltered labels for both layers.
    packed = np.zeros((h, w, 3), dtype='uint8')
    packed[:, :, :2] = data
    Image.fromarray(packed).save(OUT / f'{name}.png', optimize=True)
    return pads


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True, parents=True)
    tx = export('emetteur', 120, (0, 0, 0, 2500, 1668), [
        [(0, 57.1, 33), (1, 32.7, 65.4)],                  # A0
        [(1, 54.6, 33)],                                    # A1
        [(0, 77.4, 33)],                                    # switch
        [(1, 64.7, 40.6), (1, 67.2, 40.6)],                # crystal
        [(1, 74.8, 33), (1, 79.2, 24.5), (1, 81.7, 24.5),
         (1, 86.2, 22.4), (0, 55, 5.2)],                   # driver and IR LEDs
    ])
    rx = export('recepteur', 100, (121, 71, 114, 1611, 1209), [
        [(1, 42.7, 16.6)],                                  # RCPTIR
        [(1, 54.9, 39.3), (1, 60, 39.3)],                   # crystal
        [(1, 53.5, 60.6)],                                  # ESC
        [(1, 74.8, 60.5)],                                  # servo
        [(0, 68.1, 25), (1, 89.7, 39)],                     # buzzer
    ])
    (ROOT / 'src/kah/pads.json').write_text(
        json.dumps(dict(emetteur=tx, recepteur=rx), separators=(',', ':')) + '\n')
