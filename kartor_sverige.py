#!/usr/bin/env python3
"""kartor_sverige.py – makes the Sweden map in public/kartor.js from Natural Earth 10m.

Natural Earth is public domain. Download the three files (naturalearthdata.com, 10m):
  ne_10m_admin_0_countries.geojson, ne_10m_lakes.geojson, ne_10m_rivers_lake_centerlines.geojson
and run:  python3 kartor_sverige.py <folder with the files>   (needs: pip install shapely)

Projection: sinusoidal around 17° E (x = (lon-17)·cos(lat), y = -lat), so Sweden keeps its
shape. Coordinates are 0–1 over Sweden plus a margin; neighbours reach outside 0–1 and are
cut by the canvas. `aspekt` (width/height) lets app.js draw the map without stretching it.
It also prints the markers' x/y for public/data.js.
"""
import json
import math
import os
import re
import sys

from shapely.geometry import box, mapping, shape
from shapely.ops import unary_union

HERE = os.path.dirname(os.path.abspath(__file__))
LON0 = 17.0
NEIGHBOURS = ['Norway', 'Finland', 'Denmark', 'Estonia', 'Latvia', 'Lithuania', 'Germany',
              'Poland', 'Russia', 'Aland']
PLACES = {  # marker id -> (lat, lon)
    'vanern': (59.10, 13.60), 'kebnekaise': (67.90, 18.53), 'gotland': (57.47, 18.50),
    'siljan': (60.90, 14.78), 'gotaalv': (57.80, 11.95), 'stockholm': (59.33, 18.07),
}
# Göta älv by hand – the river file has it, but this line is surer: Vänersborg, Trollhättan,
# Lilla Edet, Kungälv, Göteborg.
GOTA_ALV = [(58.38, 12.32), (58.28, 12.29), (58.13, 12.12), (57.87, 11.98), (57.70, 11.90)]


def proj(lon, lat):
    return ((lon - LON0) * math.cos(math.radians(lat)), -lat)


def load(folder, name):
    with open(os.path.join(folder, name), encoding='utf-8') as f:
        return json.load(f)['features']


def rings(geom):
    polys = [geom] if geom.geom_type == 'Polygon' else list(getattr(geom, 'geoms', []))
    return [list(p.exterior.coords) for p in polys if p.geom_type == 'Polygon' and not p.is_empty]


def main(folder):
    countries = {f['properties']['ADMIN']: shape(f['geometry'])
                 for f in load(folder, 'ne_10m_admin_0_countries.geojson')}
    sweden = countries['Sweden']
    lo, la, hi, ha = sweden.bounds
    # a frame around Sweden: 0–1 in both directions after projection
    xs, ys = zip(*[proj(lon, lat) for lon in (lo, hi, LON0) for lat in (la, ha)])
    margin = 0.4
    x0, x1 = min(xs) - margin, max(xs) + margin
    y0, y1 = min(ys) - margin, max(ys) + margin
    sx, sy = x1 - x0, y1 - y0

    def norm(lon, lat):
        x, y = proj(lon, lat)
        return [round((x - x0) / sx, 4), round((y - y0) / sy, 4)]

    def out(geom, tol, min_area):
        res = []
        for ring in rings(geom):
            poly = shape({'type': 'Polygon', 'coordinates': [ring]})
            if poly.area < min_area:
                continue
            simple = poly.simplify(tol, preserve_topology=True)
            pts = [norm(lon, lat) for lon, lat in simple.exterior.coords]
            if len(pts) >= 4:
                res.append(pts)
        return res

    land = out(sweden, 0.012, 0.004)
    area = box(lo - 14, la - 4, hi + 16, ha + 3)
    grann = unary_union([countries[n].intersection(area) for n in NEIGHBOURS if n in countries])
    grann_rings = out(grann, 0.07, 0.05)

    lakes = []
    for f in load(folder, 'ne_10m_lakes.geojson'):
        g = shape(f['geometry'])
        if g.intersects(sweden) and g.area > 0.035:
            lakes += out(g, 0.02, 0.0)

    floder = [[norm(lon, lat) for lat, lon in GOTA_ALV]]

    data = {'aspekt': round(sx / sy, 4), 'land': land, 'grann': grann_rings,
            'granser': [], 'sjoar': lakes, 'floder': floder}

    path = os.path.join(HERE, 'public', 'kartor.js')
    with open(path, encoding='utf-8') as f:
        src = f.read()
    head, body = src.split('window.KARTOR = ', 1)
    kartor = json.loads(body.strip().rstrip(';'))
    kartor['sverige'] = data
    with open(path, 'w', encoding='utf-8') as f:
        f.write(head + 'window.KARTOR = ' + json.dumps(kartor, separators=(',', ':')) + ';\n')

    print('sverige: %d land, %d grann, %d sjöar, aspekt %.3f'
          % (len(land), len(grann_rings), len(lakes), data['aspekt']))
    for k, (lat, lon) in PLACES.items():
        x, y = norm(lon, lat)
        print("  %-11s x: %.4f, y: %.4f" % (k, x, y))


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
