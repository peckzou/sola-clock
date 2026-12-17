from pathlib import Path

root = Path(__file__).resolve().parent
shader = (root / 'scene.glsl').read_text()
script = (root / 'clock.js').read_text()
page = (root / 'template.html').read_text()
(root / 'docs').mkdir(exist_ok=True)
(root / 'docs/index.html').write_text(page.replace('FRAGMENT', shader).replace('JSCODE', script))
