; Five staggered lanes of falling objects. 8.8 fixed-point speed.
init:
    lda #120
    sta px
    lda #3
    sta hp
    lda #126
    sta speed
    lda #30
    sta xs
    lda #148
    sta xs+1
    lda #77
    sta xs+2
    lda #197
    sta xs+3
    lda #60
    sta xs+4
    ldx #4
    lda #174
startRows:
    sta ys,x
    pha
    txa
    and #1
    sta kinds,x
    pla
    sec
    sbc #32
    dex
    bpl startRows
paint:
    rts
update:
    lda shield
    beq steer
    dec shield
steer:
    lda #2
    sta tmp
    lda keys
    bpl slow
    asl tmp
slow:
    lda keys
    lsr
    bcc left
    lda px
    clc
    adc tmp
    cmp #221
    bcs falling
    sta px
    jmp falling
left:
    lsr
    bcc falling
    lda px
    sec
    sbc tmp
    cmp #20
    bcc falling
    sta px
falling:
    lda tick
    bne integrate
    lda speed
    cmp #240
    bcs integrate
    clc
    adc #12
    sta speed
integrate:
    lda delay
    clc
    adc speed
    sta delay
    lda #0
    adc #0
    sta tmp
    ldx #4
object:
    lda ys,x
    clc
    adc tmp
    sta ys,x
    cmp #204
    bcc checkHit
    lda #44
    sta ys,x
newColumn:
    jsr random
    cmp #20
    bcc newColumn
    cmp #221
    bcs newColumn
    sta xs,x
    jsr random
    jsr random
    and #1
    sta kinds,x
    jmp nextObject
checkHit:
    cmp #167
    bcc nextObject
    cmp #193
    bcs nextObject
    lda kinds,x
    cmp #2
    beq nextObject
    lda xs,x
    sec
    sbc px
    clc
    adc #13
    cmp #27
    bcs nextObject
    lda kinds,x
    bne rock
    jsr score
    jmp consumed
rock:
    lda shield
    bne nextObject
    lda #80
    sta shield
    dec hp
    bne damaged
    jmp lose
damaged:
    jsr buzz
consumed:
    lda #2
    sta kinds,x
nextObject:
    dex
    bpl object
    rts

draw:
    ldy hp
    beq ship
    lda #22
    sta sx
    lda #207
    sta sy
    lda #2
    sta attr
    lda #5
    sta tile
heart:
    jsr sprite
    lda sx
    clc
    adc #10
    sta sx
    dey
    bne heart
ship:
    lda shield
    and #4
    bne objects
    lda px
    sta sx
    lda #180
    sta sy
    lda #3
    sta attr
    lda #16
    sta tile
    jsr big
objects:
    ldy #4
show:
    lda kinds,y
    cmp #2
    beq hidden
    clc
    adc #1
    sta attr
    asl
    asl
    clc
    adc #16
    sta tile
    lda xs,y
    sta sx
    lda ys,y
    sta sy
    jsr big
hidden:
    dey
    bpl show
    rts
big:
    jsr sprite
    inc tile
    lda sx
    clc
    adc #8
    sta sx
    jsr sprite
    inc tile
    lda sy
    clc
    adc #8
    sta sy
    jsr sprite
    inc tile
    lda sx
    sec
    sbc #8
    sta sx
    jmp sprite
