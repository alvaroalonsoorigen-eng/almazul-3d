"""Emblema propio de Almazul 3D: la torre de la iglesia. No es el escudo oficial del municipio."""
import site, sys, os; sys.path.append(site.getusersitepackages())
from PIL import Image, ImageDraw
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public') + '/'
N = 1024; F, C, T = '#9c4f33', '#f6ead6', '#d99a4e'
def dibuja(redondo):
    W = Image.new('RGBA', (N, N), (0, 0, 0, 0)); d = ImageDraw.Draw(W)
    d.rounded_rectangle((0, 0, N - 1, N - 1), 210 if redondo else 0, fill=F)
    d.polygon([(330, 262), (512, 170), (694, 262)], fill=T)                       # tejadillo
    d.rectangle((352, 270, 672, 440), fill=C); d.rectangle((318, 440, 706, 476), fill=T)  # campanario y cornisa
    d.rectangle((336, 476, 688, 820), fill=C)
    for x in (432, 592): d.pieslice((x - 44, 300, x + 44, 388), 180, 360, fill=F); d.rectangle((x - 44, 343, x + 44, 440), fill=F)
    d.pieslice((432, 600, 592, 760), 180, 360, fill=F); d.rectangle((432, 679, 592, 820), fill=F)
    d.rectangle((160, 820, 864, 862), fill=T)
    return W
a, b = dibuja(True), dibuja(False)
en = lambda e, n: e.resize((n, n), Image.LANCZOS)
en(a, 48).save(R + 'favicon-48.png'); en(a, 192).save(R + 'icono-192.png'); en(b, 512).save(R + 'icono-512.png'); en(b, 180).convert('RGB').save(R + 'apple-touch-icon.png')
en(a, 48).save(R + 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)]); en(a, 186).save(R + 'escudo.webp', quality=92)
