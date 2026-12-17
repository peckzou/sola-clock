from PIL import Image

width, height = 1000, 700
scale = width / 860
x0 = width * .633 - 544 * scale
y0 = height * .485 - 235 * scale
corners = [(310, 114.5), (310, 298.5), (769, 326), (769, 131.942)]
quad = tuple(c for x, y in corners for c in (2*(x0+x*scale), 2*(y0+y*scale)))
for index in range(4):
    with Image.open(f'phase-{index}.png') as image:
        dial = image.transform((906, 370), Image.Transform.QUAD, quad, Image.Resampling.BICUBIC)
        dial.convert('RGB').save(f'dial{index}.png')
