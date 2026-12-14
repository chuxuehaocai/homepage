; 24 x 18 garden. The body lives in the nametable so long horizontal
; rows never hit the hardware's eight sprites per scanline limit.
init:
    lda #5
    sta length
    lda #9
    sta xs
    lda #8
    sta xs+1
    lda #7
    sta xs+2
    lda #6
    sta xs+3
    lda #5
    sta xs+4
    lda #15
    ldx #4
firstRow:
    sta ys,x
    dex
    bpl firstRow
    sta fruitY
    lda #20
    sta fruitX
    lda #1
    sta dir
    sta turn
    lda #12
    sta speed
    rts

; Queue exactly two tile changes per move. Address = $2000 + 32*y + x.
paint:
    lda count
    beq painted
    lda tailX
    sta lo
    lda tailY
    jsr locate
    lda #21
    sta $2007
    lda xs+1
    sta lo
    lda ys+1
    jsr locate
    lda #3
    sta $2007
    dec count
painted:
    rts
locate:
    pha
    lsr
    lsr
    lsr
    ora #$20
    sta $2006
    pla
    asl
    asl
    asl
    asl
    asl
    ora lo
    sta $2006
    rts

update:
    lda keys
    and #15
    beq clock
    ; Resolve diagonals to a single perpendicular direction.
    sta tmp
    lda dir
    and #3
    beq vertical
    lda tmp
    and #12
    beq straight
    and #4
    bne face
    lda #8
    bne face
vertical:
    lda tmp
    and #3
    beq straight
    and #1
    bne face
    lda #2
    bne face
straight:
    lda dir
face:
    sta turn
    sta started
clock:
    lda started
    beq hold
    inc delay
    lda keys
    bpl normal
    lda delay
    cmp #4
    bcs move
normal:
    lda delay
    cmp speed
    bcs move
hold:
    rts
move:
    lda #0
    sta delay
    sta grow
    lda xs
    sta nx
    lda ys
    sta ny
    lda turn
    sta dir
    lsr
    bcc west
    inc nx
    jmp bounds
west:
    lsr
    bcc south
    dec nx
    jmp bounds
south:
    lsr
    bcc north
    inc ny
    jmp bounds
north:
    dec ny
bounds:
    lda nx
    cmp #4
    bcc crash
    cmp #28
    bcs crash
    lda ny
    cmp #6
    bcc crash
    cmp #24
    bcs crash
    cmp fruitY
    bne check
    lda nx
    cmp fruitX
    bne check
    inc grow
check:
    ldx length
    dex
    lda xs,x
    sta tailX
    lda ys,x
    sta tailY
    lda grow
    bne collide
    dex
collide:
    lda xs,x
    cmp nx
    bne next
    lda ys,x
    cmp ny
    beq crash
next:
    dex
    bpl collide
    jmp advance
crash:
    jmp lose
advance:
    ldx length
    lda grow
    beq slide
    inc length
    ; Leave the old tail in place by erasing only the new head's cell.
    lda nx
    sta tailX
    lda ny
    sta tailY
slide:
    lda xs,x
    sta xs+1,x
    lda ys,x
    sta ys+1,x
    dex
    bpl slide
    lda nx
    sta xs
    lda ny
    sta ys
    inc count
    lda grow
    beq done
    jsr score
    lda length
    cmp #105
    bcc harder
    lda #3
    sta state
    rts
harder:
    and #3
    bne spawn
    lda speed
    cmp #6
    bcc spawn
    dec speed
spawn:
    jsr random
    and #31
    cmp #24
    bcs spawn
    clc
    adc #4
    sta fruitX
row:
    jsr random
    jsr random
    jsr random
    jsr random
    jsr random
    and #31
    cmp #18
    bcs row
    clc
    adc #6
    sta fruitY
    ; Linear probing guarantees a free cell even for a large snake.
probe:
    ldx length
    dex
occupied:
    lda fruitX
    cmp xs,x
    bne free
    lda fruitY
    cmp ys,x
    bne free
    inc fruitX
    lda fruitX
    cmp #28
    bcc probe
    lda #4
    sta fruitX
    inc fruitY
    lda fruitY
    cmp #24
    bcc probe
    lda #6
    sta fruitY
    jmp probe
free:
    dex
    bpl occupied
done:
    rts

draw:
    lda #1
    sta attr
    lda #4
    sta tile
    lda fruitX
    asl
    asl
    asl
    sta sx
    lda fruitY
    asl
    asl
    asl
    sta sy
    dec sy
    jsr sprite
    inc attr
    lda dir
    clc
    adc #5
    sta tile
    lda xs
    asl
    asl
    asl
    sta sx
    lda ys
    asl
    asl
    asl
    sta sy
    dec sy
    jmp sprite
