"""Build with Python 3.8+, Pillow >= 9.1, NASM on PATH (or set NASM)."""
import os, random, subprocess, tempfile, zipfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageColor

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[2] / 'public/retro/games'
OUT.mkdir(parents=True, exist_ok=True)
CONF = b'''[sdl]
autolock=false
[dosbox]
machine=svga_s3
memsize=16
[render]
frameskip=0
aspect=false
[cpu]
core=normal
cputype=auto
cycles=fixed 12000
[mixer]
rate=44100
[speaker]
pcspeaker=true
[autoexec]
@echo off
mount c .
c:
GAME.COM
'''
# Each row of a glyph is encoded in five bits, leftmost pixel first.
FONT = dict(zip('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-', [
'0e11111f111111','1e11111e11111e','0f10101010100f','1e11111111111e','1f10101e10101f','1f10101e101010','0f10101711110f','1111111f111111','0e04040404040e','0702020212120c','11121418141211','1010101010101f','111b1515111111','11191513111111','0e11111111110e','1e11111e101010','0e11111115120d','1e11111e141211','0f10100e01011e','1f040404040404','1111111111110e','11111111110a04','11111115151b11','11110a040a1111','11110a04040404','1f01020408101f',
'0e11131519110e','040c040404040e','0e11010204081f','1e01010e01011e','02060a121f0202','1f10101e01011e','0e10101e11110e','1f010204080808','0e11110e11110e','0e11110f01010e','0000001f000000']))

def color(code):
    rgb = ImageColor.getrgb('#'+code)
    if rgb not in palette: palette.append(rgb)
    return palette.index(rgb)

def canvas(w,h):
    global im, d
    im = Image.new('P',(w,h))
    d = ImageDraw.Draw(im)

def box(x,y,r,b,c): d.rectangle((x,y,r,b),color(c))
def line(points,c): d.line(points,color(c))
def poly(points,c): d.polygon(points,color(c))
def disc(x,y,r,c): d.ellipse((x-r,y-r,x+r,y+r),color(c))
def text(x,y,s,c,k=1):
    for char in s:
        for row,bits in enumerate(bytes.fromhex(FONT.get(char,''))):
            for col in range(5):
                if bits & (16 >> col):
                    a,b=x+col*k,y+row*k
                    box(a,b,a+k-1,b+k-1,c)
        x+=6*k

def center(y,s,c,k=1): text((im.width-(6*len(s)-1)*k)//2,y,s,c,k)

def save(name,scale=1):
    img = im if scale==1 else im.resize(tuple(round(v*scale) for v in im.size),Image.Resampling.NEAREST)
    data = bytes(img.size)+img.tobytes()
    (tmp/name).write_bytes(data)
    labels.append(f'{name}: incbin "{name}"')

def grad(top,bottom,a,b,n=16):
    a,b = [ImageColor.getrgb('#'+v) for v in (a,b)]
    for y in range(top,bottom+1):
        k = round((y-top)*n/(bottom-top))
        box(0,y,319,y,''.join(f'{round(i+(j-i)*k/n):02x}' for i,j in zip(a,b)))

def star(x,y,c):
    line((x-1,y,x+1,y),c); line((x,y-2,x,y+2),c)

def scenery():
    canvas(320,200)
    grad(0,85 if solar else 154,'1e103e' if solar else '100f35','ff7267' if solar else '7174bf',30)
    for i in range(145):
        x,y=rand(0,319),rand(2,65 if solar else 144)
        if i%12: d.point((x,y),color(rng.choice(['e9d7ff','908bd7','ffaab7'])))
        else: star(x,y,'fff5be')
    if solar:
        for y in range(-34,35):
            if y>0 and y%7 < 1+y//13: continue
            w=int((34**2-y*y)**.5)
            box(160-w,54+y,160+w,54+y,['fff8a0','ffda78','ffae59','ff7e59','ff3568'][(y+34)//14])
        for i in range(44):
            x=rand(0,319); h=rand(5,15)+abs(x-160)//5
            poly([(x-50,88),(x,88-h),(x+45,88)],'663073')
            poly([(x-50,88),(x,88-h),(x-15,88)],'af4588')
        for x in range(0,320,8):
            h=rand(4,11)+rand(0,abs(x-160)//4)
            box(x,88-h,x+8,88,'25154a'); box(x+2,86-h,x+6,88-h,'25154a')
            for y in range(91-h,85,4):
                if rand(0,2): box(x+2,y,x+3,y,rng.choice(['fe6994','8848bb','ffaf5f']))
        grad(88,199,'261049','45094d')
        for a in range(-10,11): line((160+a*16,88,160+a*73,199),'922180')
        for y in (89,92,97,105,117,134,159,194): line((0,y,319,y),'b73193')
        for w,c in [(9,'fa3488'),(6,'ffcb9c'),(4,'792680'),(0,'1e143c')]:
            poly([(136-w,88),(184+w,88),(316+w,199),(4-w,199)],c)
        for a in (-1,1):
            line((160+a*8,88,160+a*52,199),'573566')
            line((160+a*22,88,160+a*147,199),'a63990')
    else:
        for x,y in [(90,114),(236,120),(55,40),(271,87)]:
            for j in range(10):
                xx=x+rand(-38,36); yy=y+rand(-3,3)
                box(xx,yy,xx+rand(6,28),yy,'737ad2')
        for r,c in [(25,'585ba8'),(22,'8188dc'),(19,'c5dcff'),(17,'ffefc6')]: disc(160,116,r,c)
        for x,y,r in [(151,108,3),(166,124,4),(156,112,2)]:disc(x,y,r,'ffdfac')
        for base,c in [(151,'454890'),(162,'283468'),(181,'151a41')]:
            for x in range(0,320,6):
                h=rand(8,23)+abs(160-x)//6
                poly([(x-15,base),(x,base-h),(x+15,base)],c)
        grad(154,199,'5066a2','161438')
        for i in range(160):
            x,y=rand(0,319),rand(154,198)
            line((x,y,x+rand(2,11),y),'f5cabc' if abs(x-155)<rand(3,27) else '8186c4')
        for a in (0,319):
            for j in range(140):
                x=abs(a-rand(0,29)); y=rand(12,199)
                disc(x,y,rand(4,13),rng.choice(['10132e','1d204b','303462']))
            for j in range(50):
                x=abs(a-rand(2,35)); y=rand(16,197)
                for xx,yy in [(0,-2),(0,2),(2,0),(-2,0)]: disc(x+xx,y+yy,1,'c469ac')
                d.point((x,y),color('ffe289'))
        for x in (44,275):
            line((x,17,x,199),'ad99d5'); line((x+1,17,x+1,199),'463b79')
    box(0,0,319,15,'100e2b'); box(0,16,319,16,accent)
    text(8,5,'SCORE',accent); text(246,5,'LIFE',accent)
    center(5,'SOLAR DRIFT' if solar else 'MOON BLOOM','fff1dc')
    return im.tobytes()

def art():
    for i in range(10):
        canvas(6,7); text(0,0,str(i),'fff1dc'); save('num'+str(i))
    canvas(9,8); poly([(0,1),(2,0),(4,2),(6,0),(8,1),(8,3),(4,7),(0,3)],'ff588f'); box(1,1,2,2,'ffbfa8'); save('heart')
    for name,title,sub in [('intro','SOLAR DRIFT' if solar else 'MOON BLOOM','SPACE TO START' if solar else 'SPACE TO LAUNCH'),('pause','PAUSED','P TO RESUME'),('lost','GAME OVER','SPACE TO RETRY'),('win','ALL CLEAR','SPACE TO REPLAY')]:
        canvas(194,43)
        for i,c in [(0,'130d2a'),(2,accent),(3,'1a1436')]:
            d.rounded_rectangle((i,i,193-i,42-i),radius=7-i,fill=color(c))
        for x in (13,180): star(x,21,accent)
        center(10,title,'a53471',2); center(8,title,'fff1dc',2); center(28,sub,accent); save(name)
    if solar:
        canvas(51,26)
        box(3,19,47,24,'080a22'); box(6,22,44,22,'ac1a7d'); box(11,23,39,23,'592063')
        for x in [4,38]: box(x,16,x+8,25,'09091e')
        poly([(1,18),(2,10),(10,8),(15,1),(35,1),(40,8),(48,10),(49,18),(44,21),(6,21)],'fe3880')
        poly([(11,9),(16,2),(34,2),(39,9)],'281453'); box(16,2,34,2,'89ffff')
        for y in (4,6,8): box(18-y,y,32+y,y,'7550ae')
        box(2,12,48,19,'3b1237'); box(1,10,49,11,'ffbf92'); box(3,19,47,19,'c82165')
        for x in (4,32):
            box(x,13,x+14,16,'ff2c57'); box(x+1,14,x+13,15,'ffda8b'); box(x+6,13,x+7,16,'e52b55'); box(x+3,20,x+9,21,'77fcfa')
        box(22,15,28,17,'eebdce');save('car')
        canvas(24,18)
        for x in (3,17):box(x,5,x+3,17,'080923');box(x-2,16,x+5,17,'fb5837')
        box(0,2,23,12,'fc3e48')
        for x in (0,8,16):poly([(x,11),(x+4,3),(x+7,3),(x+3,11)],'fff1be')
        for i,k in enumerate((.42,.7,1)):save('gate'+str(i),k)
        canvas(24,18); disc(12,8,8,'21eade');disc(12,8,6,'175885')
        poly([(14,2),(7,9),(11,9),(10,15),(17,7),(13,7)],'fffcbf')
        for i,k in enumerate((.42,.7,1)):save('gem'+str(i),k)
    else:
        for i,(edge,fill,shine) in enumerate([('c34974','ff85a1','ffe0bf'),('d67254','ffc583','fff9af'),('328a99','74e5c3','dcffe1'),('7452b8','b69af9','ffe2ff')]):
            canvas(26,11);d.rounded_rectangle((0,0,25,10),3,color(edge));box(1,1,24,8,fill);box(2,1,23,1,shine)
            for x in (3,19):box(x,6,x+3,6,edge)
            for x,y in [(10,5),(14,5),(12,3),(12,7)]:disc(x,y,1,shine)
            disc(12,5,1,edge); save('brick'+str(i))
        canvas(48,9);d.rounded_rectangle((0,0,47,8),4,color('34254e'));d.rounded_rectangle((0,0,47,6),3,color('f77396'));box(6,0,41,6,'67bdc2');box(7,1,40,3,'c9ffe0');star(24,3,'fff7ae');save('paddle')
        canvas(7,7);disc(3,3,3,'ff9a6e');disc(3,2,2,'fff9b6');save('ball')

for game in ('solar','bloom'):
    solar=game=='solar'
    rng=random.Random(41); rand=rng.randint
    palette=[(0,0,0)]; labels=[]; accent='67fbe9' if solar else 'ffc394'
    color(accent)
    with tempfile.TemporaryDirectory() as folder:
        tmp=Path(folder)
        bg=scenery();art()
        assert len(palette)<=256
        (tmp/'palette').write_bytes(bytes(v//4 for rgb in palette for v in rgb).ljust(768,b'\0'))
        (tmp/'assets.inc').write_text('\n'.join(labels)+'\n',encoding='ascii')
        subprocess.run([os.environ.get('NASM','nasm'),'-f','bin','-D'+game.upper(),str(HERE/'game.asm'),'-o','GAME.COM'],cwd=tmp,check=True)
        com=(tmp/'GAME.COM').read_bytes()
        assert len(com)<61000
        with zipfile.ZipFile(OUT/(game+'.jsdos'),'w') as z:
            for key,data in [('GAME.COM',com),('SCENE.RAW',bg),('.jsdos/dosbox.conf',CONF)]:
                z.writestr(zipfile.ZipInfo(key),data,compress_type=zipfile.ZIP_DEFLATED)
        print(game,len(com),'bytes,',len(palette),'colors')
