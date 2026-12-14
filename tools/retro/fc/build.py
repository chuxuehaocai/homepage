"""Run python tools/retro/fc/build.py with Python 3.8+. No external dependencies.

Tiny two-pass NES assembler. Operands use decimal, $hex or names from
SYMBOLS. Labels are absolute, except branches. One statement per line.
"""
from pathlib import Path
import re
from art import assets

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[2] / 'public/retro/games'
SYMBOLS = {}
for i, key in enumerate('ready keys last state tick rng ones tens hundreds sx sy tile attr sound count tmp index px hp shield speed dir turn delay length fruitX fruitY nx ny tailX tailY grow started lo hi'.split()):
    SYMBOLS[key] = i
SYMBOLS.update(oam=0x200, xs=0x300, ys=0x400, kinds=0x500,
               palette=0xd000, screen=0xd100, messages=0xd500)

# Each row follows the addressing modes in MODES. Missing entries are illegal.
MODES = ['impl','imm','zp','abs','absx','absy','zpx']
OPS = {
    'lda':'-- a9 a5 ad bd b9 b5', 'sta':'-- -- 85 8d 9d 99 95',
    'ldx':'-- a2 a6 ae', 'ldy':'-- a0 a4 ac', 'stx':'-- -- 86 8e',
    'sty':'-- -- 84 8c', 'and':'-- 29 25 2d', 'ora':'-- 09 05 0d',
    'eor':'-- 49 45 4d', 'adc':'-- 69 65 6d', 'sbc':'-- e9 e5 ed',
    'cmp':'-- c9 c5 cd dd d9', 'cpx':'-- e0 e4 ec', 'cpy':'-- c0 c4 cc',
    'inc':'-- -- e6 ee fe', 'dec':'-- -- c6 ce de', 'rol':'2a -- 26 2e',
    'asl':'0a -- 06 0e', 'lsr':'4a -- 46 4e', 'bit':'-- -- 24 2c',
    'jmp':'-- -- -- 4c', 'jsr':'-- -- -- 20',
}
OPS.update(dict(zip('sei cld txs rts rti tax tay txa tya inx dex iny dey sec clc pha pla'.split(),
                    '78 d8 9a 60 40 aa a8 8a 98 e8 ca c8 88 38 18 48 68'.split())))
BRANCH = dict(beq=0xf0,bne=0xd0,bpl=0x10,bmi=0x30,bcc=0x90,bcs=0xb0)


def assemble(source):
    names = SYMBOLS.copy()
    for final in (False, True):
        code = bytearray()
        for line in source.splitlines():
            text = line.partition(';')[0].strip()
            if not text:
                continue
            pc = 0xc000 + len(code)
            if text.endswith(':'):
                if not final:
                    assert text[:-1] not in names, line
                    names[text[:-1]] = pc
                continue
            op, _, arg = text.partition(' ')
            arg = arg.strip()
            match = re.fullmatch(r'(#?)([\w$]*)(?:\+(\d+))?(?:,([xy]))?', arg)
            assert match, line
            imm, base, offset, register = match.groups()
            if not base or base.isdigit() or base.startswith('$'):
                n = int(base[1:],16) if base.startswith('$') else int(base or 0)
            else:
                n = names[base] if final else names.get(base,0xc000)
            n += int(offset or 0)
            if op in BRANCH:
                delta = n - pc - 2
                assert not final or -128 <= delta < 128, line
                code.extend([BRANCH[op],delta & 255])
                continue
            mode = 'impl' if not arg else 'imm' if imm else 'zp' if n < 256 else 'abs'
            mode += register or ''
            code.append(int(OPS[op].split()[MODES.index(mode)],16))
            if arg:
                code.extend(n.to_bytes(2 if mode.startswith('abs') else 1,'little'))
    return code, names


def build(game):
    source = '\n'.join((HERE / (s+'.asm')).read_text(encoding='utf8') for s in ('common',game))
    code, labels = assemble(source)
    pal, screen, chr_rom = assets(game)
    assert len(code) <= 4096 and len(pal)==32 and len(screen)==1024 and len(chr_rom)==8192
    prg = bytearray(16384)
    prg[:len(code)] = code
    prg[0x1000:0x1020] = pal
    prg[0x1100:0x1500] = screen
    prg[0x1500:0x1520] = b'        PAUSED  GAMEOVERWIN     '
    prg[0x1520:0x152b] = b'PRESS START'
    prg[-6:] = b''.join(labels[v].to_bytes(2,'little') for v in ('nmi','reset','irq'))
    OUT.mkdir(parents=True,exist_ok=True)
    (OUT / (game+'.nes')).write_bytes(b'NES\x1a\x01\x01' + bytes(10) + prg + chr_rom)
    print(game, len(code), 'bytes of 6502 code')

if __name__ == '__main__':
    for game in ('orchard','starfall'):
        build(game)
