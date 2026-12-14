; Single-bank NROM. Keep the interrupt short and do PPU writes at frame start.
nmi:
    inc ready
irq:
    rti
reset:
    sei
    cld
    ldx #$ff
    txs
    inx
    stx $2000
    stx $2001
    stx $4010
    lda #$40
    sta $4017
    bit $2002
warm:
    bit $2002
    bpl warm
clear:
    lda #0
    sta $0000,x
    lda #255
    sta oam,x
    inx
    bne clear
    ; A held restart must be released before it counts as pause.
    lda #16
    sta keys
    lda #1
    sta $4015
    lda #$53
    sta rng
waitPPU:
    bit $2002
    bpl waitPPU
    lda #$3f
    sta $2006
    stx $2006
colors:
    lda palette,x
    sta $2007
    inx
    cpx #32
    bne colors
    lda #$20
    sta $2006
    ldx #0
    stx $2006
    ; Four pages of name and attribute data.
page0:
    lda screen,x
    sta $2007
    inx
    bne page0
page1:
    lda screen+256,x
    sta $2007
    inx
    bne page1
page2:
    lda screen+512,x
    sta $2007
    inx
    bne page2
page3:
    lda screen+768,x
    sta $2007
    inx
    bne page3
    jsr init
    jsr render
    bit $2002
    lda #$80
    sta $2000
frame:
    lda #0
    sta ready
wait:
    lda ready
    beq wait
    bit $2002
    lda #0
    sta $2003
    lda #2
    sta $4014
    jsr paint
    ; Status area between the name and the score.
    lda #$20
    sta $2006
    lda #$6d
    sta $2006
    lda state
    asl
    asl
    asl
    tax
    ldy #8
status:
    lda messages,x
    sta $2007
    inx
    dey
    bne status
    lda #$23
    sta $2006
    lda #$6b
    sta $2006
    ldx #0
prompt:
    lda state
    beq blank
    lda messages+32,x
blank:
    sta $2007
    inx
    cpx #11
    bne prompt
    lda #0
    sta $2005
    sta $2005
    lda #$1e
    sta $2001
    lda sound
    beq input
    dec sound
    bne input
    lda #$30
    sta $4000
input:
    lda keys
    sta last
    lda #1
    sta $4016
    lda #0
    sta $4016
    ldx #8
readPad:
    lda $4016
    lsr
    rol keys
    dex
    bne readPad
    lda last
    eor #255
    and keys
    and #16
    beq play
    lda state
    cmp #2
    bcc toggle
    jmp reset
toggle:
    eor #1
    sta state
play:
    lda state
    bne skip
    inc tick
    jsr update
skip:
    jsr render
    jmp frame

render:
    ldx #0
    lda #255
hide:
    sta oam,x
    inx
    inx
    inx
    inx
    bne hide
    stx attr
    lda #191
    sta sx
    lda #23
    sta sy
    lda hundreds
    jsr digit
    lda tens
    jsr digit
    lda ones
    jsr digit
    jmp draw
digit:
    clc
    adc #48
    sta tile
    jsr sprite
    lda sx
    clc
    adc #8
    sta sx
    rts
sprite:
    lda sy
    sta oam,x
    lda tile
    sta oam+1,x
    lda attr
    sta oam+2,x
    lda sx
    sta oam+3,x
    inx
    inx
    inx
    inx
    rts

random:
    lda rng
    asl
    bcc noTap
    eor #$1d
noTap:
    sta rng
    rts
score:
    inc ones
    lda ones
    cmp #10
    bcc ping
    lda #0
    sta ones
    inc tens
    lda tens
    cmp #10
    bcc ping
    lda #0
    sta tens
    inc hundreds
    lda hundreds
    cmp #10
    bcc ping
    lda #0
    sta hundreds
ping:
    lda #6
    sta sound
    lda #$bb
    sta $4000
    lda #$66
    sta $4002
    lda #$08
    sta $4003
    rts
lose:
    lda #2
    sta state
buzz:
    lda #18
    sta sound
    lda #$79
    sta $4000
    lda #$ef
    sta $4002
    lda #$09
    sta $4003
    rts
