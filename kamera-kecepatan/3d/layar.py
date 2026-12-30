"""Gambar layar LCD 16x2 (font 5x8 titik) -> tekstur layar.png"""
import sys
from PIL import Image, ImageDraw, ImageFilter
# font 5x7: tiap huruf 7 baris, 5 bit per baris
F = {' ':[0]*7,'0':[14,17,19,21,25,17,14],'1':[4,12,4,4,4,4,14],'2':[14,17,1,2,4,8,31],'3':[31,2,4,2,1,17,14],'4':[2,6,10,18,31,2,2],'5':[31,16,30,1,1,17,14],'6':[6,8,16,30,17,17,14],'7':[31,1,2,4,8,8,8],'8':[14,17,17,14,17,17,14],'9':[14,17,17,15,1,2,12],
'A':[14,17,17,17,31,17,17],'B':[30,17,17,30,17,17,30],'D':[28,18,17,17,17,18,28],'E':[31,16,16,30,16,16,31],'F':[31,16,16,30,16,16,16],'G':[14,17,16,23,17,17,15],'I':[14,4,4,4,4,4,14],'K':[17,18,20,24,20,18,17],'L':[16,16,16,16,16,16,31],'M':[17,27,21,21,17,17,17],'N':[17,17,25,21,19,17,17],'O':[14,17,17,17,17,17,14],'R':[30,17,17,30,20,18,17],'S':[15,16,16,14,1,1,30],'T':[31,4,4,4,4,4,4],'U':[17,17,17,17,17,17,14],
'a':[0,0,14,1,15,17,15],'b':[16,16,22,25,17,17,30],'d':[1,1,13,19,17,17,15],'i':[4,0,12,4,4,4,14],'j':[2,0,6,2,2,18,12],'k':[16,16,18,20,24,20,18],'l':[12,4,4,4,4,4,14],'m':[0,0,26,21,21,17,17],'o':[0,0,14,17,17,17,14],'s':[0,0,14,16,14,1,30],'t':[8,8,28,8,8,9,6],'u':[0,0,17,17,17,19,13],':':[0,12,12,0,12,12,0],'/':[0,1,2,4,8,16,0],'!':[4,4,4,4,0,0,4],'.':[0,0,0,0,0,12,12]}
def layar(baris, berkas, nyala=1.0):
    W, H = 1950, 462; im = Image.new('RGB', (W, H), (2, 26, 196)); d = ImageDraw.Draw(im); T = Image.new('RGB', (W, H), (0, 0, 0)); e = ImageDraw.Draw(T); tk = 15.4; jx, jy = 105, 198
    x0 = (W-16*jx)/2+6; y0 = (H-2*jy)/2+16
    for b in range(2):
        t = baris[b].ljust(16)[:16]
        for c, h in enumerate(t):
            for r in range(8):
                for q in range(5):
                    on = r < 7 and F[h][r] >> (4-q) & 1; x, y = x0+c*jx+q*(tk+1.8), y0+b*jy+r*(tk+5.2)
                    d.rectangle((x, y, x+tk, y+tk+3.4), fill=(226, 244, 255) if on else (1, 21, 176))
                    if on: e.rectangle((x, y, x+tk, y+tk+3.4), fill=(120, 170, 255))
    from PIL import ImageChops
    im = ImageChops.add(im, T.filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v*.55)))
    v = Image.new('L', (W, H), 255); g = ImageDraw.Draw(v); g.rectangle((0, 0, W, 30), fill=170); g.rectangle((0, 0, 26, H), fill=180); v = v.filter(ImageFilter.GaussianBlur(26)); im = ImageChops.multiply(im, Image.merge('RGB', (v, v, v)))
    im.save(berkas)
if __name__ == '__main__': layar(sys.argv[2:4], sys.argv[1])
