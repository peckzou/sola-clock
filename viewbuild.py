import base64
import json
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parent
bundle = subprocess.run(
    ['node_modules/.bin/esbuild', 'viewer.js', '--bundle', '--minify', '--supported:template-literal=false'],
    cwd=root, check=True, capture_output=True, text=True,
).stdout

def encode(name):
    return base64.b64encode((root / name).read_bytes()).decode()

faces = [encode(f'dial{i}.png') for i in (1, 2, 3)]
bundle = bundle.replace('EXTRAFACES', json.dumps(faces)).replace('"MODEL"', json.dumps(encode('Sola.glb')))
assert 'EXTRAFACES' not in bundle and '"MODEL"' not in bundle
page = (root / 'viewer.html').read_text()
(root / 'docs/model.html').write_text(page.replace('VIEWJS', bundle.replace('</script', '<\\/script')))
