import glob,os
from PIL import Image, ImageDraw
src='/mnt/project-files/kiko/imagens/'; dst='/home/claude/kiko-prototipo/'
for f in glob.glob(src+'fundos-*.jpg'):
    im=Image.open(f).convert('RGB').resize((1600,900),Image.LANCZOS)
    im.save(dst+'img/fundos/'+os.path.basename(f)[7:-4]+'.webp','WEBP',quality=74,method=6)
for f in glob.glob(src+'kiko-kiko-*.png'):
    im=Image.open(f).convert('RGBA'); im.thumbnail((440,440),Image.LANCZOS)
    im.save(dst+'img/kiko/'+os.path.basename(f)[10:-4]+'.webp','WEBP',quality=82,method=6)
# icon C
im=Image.open(src+'app-kiko-icone-c.png').convert('RGB')
sq=im.crop((414,220,1014,820))
# fill corners outside rounded rect with nearby blue
mask=Image.new('L',sq.size,0);ImageDraw.Draw(mask).rounded_rectangle((0,0,599,599),radius=120,fill=255)
# sample blue from inside near corner
bg=Image.new('RGB',sq.size,sq.getpixel((60,300)))
# use a blurred gradient: take column/row edge colors via resize trick
inner=sq.crop((40,40,560,560)).resize((600,600))
out=Image.composite(sq,inner,mask)
for s in (1024,512,192,180):
    out.resize((s,s),Image.LANCZOS).save(dst+f'icons/icon-{s}.png')
# full-scene kiko on moon for splash
