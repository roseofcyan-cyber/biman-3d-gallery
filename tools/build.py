"""Build self-contained scene viewers with Python 3 and its standard library."""

import html
import json
import re
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'src'
VIEW = ROOT / 'view'


@lru_cache(maxsize=None)
def read(name):
    source = (SRC / name).resolve()
    source.relative_to(SRC.resolve())
    return source.read_text(encoding='utf-8')


def exports(match):
    # Convert the single Three.js ES module export list into an object return.
    pairs = []
    for spec in match.group(1).split(','):
        if spec.strip():
            names = re.split(r'\s+as\s+', spec.strip())
            pairs.append(names[-1] + ':' + names[0])
    return 'return {' + ','.join(pairs) + '};'


def runtime():
    license_text = read('vendor/THREE-LICENSE.txt').rstrip()
    js, count = re.subn(r'export\s*\{([^{}]+)\}\s*;?', exports, read('vendor/three.module.js'))
    if count != 1:
        raise ValueError('Expected one named Three.js export list')
    return '/*\n' + license_text + '\n*/\nconst T=(()=>{\n' + js + '\n})();\n'


def render(label, entry, three):
    page = read(entry['template'])
    parts = []
    # The first four scenes have their own templates and timelines.
    if 'meta' in entry:
        data = dict(entry['meta'], key=label)
        meta = json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(',', ':'))
        parts.append('const META=' + meta.replace('<', r'\u003c') + ';\n')
        page = (page.replace('@KEY@', label)
                    .replace('@FIRST@', 'F%04d' % data['first'])
                    .replace('@LAST@', str(data['n'] - 1))
                    .replace('@TITLE@', html.escape(data['title'])))
    parts.append(three)
    for module in entry['code']:
        parts.append(read(module) + '\n')
    if page.count('/*CODE*/') != 1:
        raise ValueError('Invalid template for ' + label)
    return page.replace('/*CODE*/', ''.join(parts))


def main():
    scenes = json.loads(read('scenes.json'))
    three = runtime()
    VIEW.mkdir(parents=True, exist_ok=True)
    for label, entry in scenes.items():
        if not re.fullmatch(r'S[0-9]{2}[AB]?', label):
            raise ValueError('Invalid scene ID')
        page = render(label, entry, three)
        (VIEW / (label + '.html')).write_bytes(page.encode('utf-8'))
    print('Built %d offline viewers in view/' % len(scenes))


if __name__ == '__main__':
    main()
