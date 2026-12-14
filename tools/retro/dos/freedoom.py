"""Rebuild the js-dos package from two unmodified official ZIP releases.

python tools/retro/dos/freedoom.py path/to/boom.zip path/to/freedoom-0.13.0.zip
https://www.ibiblio.org/pub/micro/pc-stuff/freedos/files/repositories/1.4/games/boom.zip
https://github.com/freedoom/freedoom/releases/download/v0.13.0/freedoom-0.13.0.zip
"""
import hashlib
from pathlib import Path
import sys
import zipfile

OUT = Path(__file__).resolve().parents[3] / 'public' / 'retro' / 'games'
CONF = b'''[dosbox]
memsize=32
machine=svga_s3
[render]
frameskip=0
[cpu]
core=normal
cycles=max
[mixer]
rate=44100
[sblaster]
sbtype=sb16
oplmode=auto
[autoexec]
@echo off
mount c .
c:
cls
boom.exe -iwad doom.wad -skill 3 -warp 1 1
exit
'''


def checked(path, algorithm, digest):
    if hashlib.new(algorithm, Path(path).read_bytes()).hexdigest() != digest:
        raise ValueError(f'Wrong release or checksum: {path}')
    return zipfile.ZipFile(path)


def write(archive, name, data):
    archive.writestr(zipfile.ZipInfo(name), data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)


def build(boom_path, freedoom_path):
    boom = checked(boom_path, 'sha1', '7991ae604286326ad866525910147050aec80787')
    freedoom = checked(freedoom_path, 'sha256', '3f9b264f3e3ce503b4fb7f6bdcb1f419d93c7b546f4df3e874dd878db9688f59')
    prefix = 'freedoom-0.13.0/'
    with boom, freedoom, zipfile.ZipFile(OUT / 'freedoom.jsdos', 'w') as game:
        write(game, '.jsdos/dosbox.conf', CONF)
        for name in ['BOOM.EXE', 'CWSDPMI.EXE', 'TRANMAP.DAT']:
            write(game, name, boom.read('GAMES/BOOM/' + name))
        write(game, 'DOOM.WAD', freedoom.read(prefix + 'freedoom1.wad'))
        write(game, 'COPYING', boom.read('SOURCE/BOOM/COPYING'))
        for name in ['COPYING.txt', 'CREDITS.txt', 'CREDITS-MUSIC.txt']:
            write(game, 'freedoom/' + name, freedoom.read(prefix + name))
        (OUT / 'freedoom-license.txt').write_bytes(freedoom.read(prefix + 'COPYING.txt'))
        # Offer the corresponding source separately so no player downloads it at startup.
        with zipfile.ZipFile(OUT / 'boom-source.zip', 'w') as source:
            for name in boom.namelist():
                if name.startswith('SOURCE/'):
                    write(source, name, boom.read(name))


if __name__ == '__main__':
    build(*sys.argv[1:])
