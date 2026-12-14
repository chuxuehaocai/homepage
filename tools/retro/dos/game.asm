; NASM 386 real mode. COM owns the first 192 KiB of its DOS allocation.
bits 16
org 100h
start:
    cld
    mov ax,cs
    add ax,3000h
    cmp ax,[2]
    ja fail
    sub ax,1000h
    mov [scene],ax
    sub ax,1000h
    mov [frame],ax
    mov ax,3d00h
    mov dx,filename
    int 21h
    jc fail
    mov bx,ax
    push ds
    mov ds,[scene]
    xor dx,dx
    mov cx,64000
    mov ah,3fh
    int 21h
    pop ds
    jc fail
    cmp ax,cx
    jne fail
    mov ah,3eh
    int 21h
    mov ax,13h
    int 10h
    mov dx,3c8h
    xor al,al
    out dx,al
    inc dx
    mov si,palette
    mov cx,768
    rep outsb
    mov ax,2509h
    mov dx,keyboard
    int 21h
    call reset
    jmp render
fail:
    mov ax,4c01h
    int 21h

; Retain short taps as edges, plus held keys for continuous paddle motion.
keyboard:
    push ax
    push bx
    in al,60h
    movzx bx,al
    and bl,7fh
    test al,80h
    jnz .release
    cmp byte [cs:held+bx],0
    jne .done
    mov byte [cs:pressed+bx],1
    mov byte [cs:held+bx],1
    jmp .done
.release:
    mov byte [cs:held+bx],0
.done:
    mov al,20h
    out 20h,al
    pop bx
    pop ax
    iret

reset:
    mov word [score],0
    mov byte [lives],3
    mov byte [state],0
    mov byte [flash],0
%ifdef SOLAR
    mov word [lane],0
    mov word [depth],10
    mov word [depth+2],50
    mov word [depth+4],90
    mov word [track],0
    mov word [track+2],1
    mov word [track+4],-1
    mov word [kind],0
    mov word [kind+2],0
    mov word [kind+4],1
%else
    mov byte [remaining],32
    push ds
    pop es
    mov di,tiles
    mov cx,32
    mov al,1
    rep stosb
    call serve
%endif
    ret

; Synchronize to the BIOS 18.2 Hz timer. No CPU-dependent delay loops.
wait_tick:
    hlt
    xor ah,ah
    int 1ah
    cmp dx,[ticks]
    je wait_tick
    mov [ticks],dx
    call quiet
    xor ax,ax
    xchg al,[pressed+1]
    test al,al
    jz .space
    call reset
    jmp render
.space:
    xchg ah,[pressed+39h]
    test ah,ah
    jz .pause
    cmp byte [state],1
    je .pause
    cmp byte [state],2
    je .pause
    call reset
    mov byte [state],1
    mov ax,1800
    call beep
.pause:
    xor ax,ax
    xchg al,[pressed+19h]
    test al,al
    jz .move
    cmp byte [state],1
    jb .move
    cmp byte [state],2
    ja .move
    xor byte [state],3
.move:
    xor ax,ax
    xchg al,[pressed+4bh]
    xchg ah,[pressed+4dh]
    cmp byte [state],1
    jne render
    cmp byte [flash],0
    je .step
    dec byte [flash]
.step:
    call update
render:
    mov es,[frame]
    push ds
    mov ds,[scene]
    xor si,si
    xor di,di
    mov cx,16000
    rep movsd
    pop ds
    call draw_game
    mov bx,68
    mov dx,5
    mov ax,[score]
    mov cx,5
.digits:
    push dx
    xor dx,dx
    mov di,10
    div di
    imul si,dx,44
    add si,num0
    pop dx
    call sprite
    sub bx,6
    loop .digits
    mov bx,277
    movzx cx,byte [lives]
    jcxz .overlay
    mov si,heart
.hearts:
    call sprite
    add bx,12
    loop .hearts
.overlay:
    movzx bx,byte [state]
    cmp bl,1
    je .flip
    shl bx,1
    mov si,[panels+bx]
    mov bx,63
%ifdef SOLAR
    mov dx,104
%else
    mov dx,131
%endif
    call sprite
.flip:
    push ds
    mov ds,[frame]
    push word 0a000h
    pop es
    xor si,si
    xor di,di
    mov cx,16000
    rep movsd
    pop ds
    jmp wait_tick

; Transparent indexed sprite at BX,DX. SI points to width,height,pixels.
sprite:
    pusha
    imul di,dx,320
    add di,bx
    lodsw
    movzx bx,al
    movzx dx,ah
.row:
    mov cx,bx
.pixel:
    lodsb
    test al,al
    jz .skip
    mov [es:di],al
.skip:
    inc di
    loop .pixel
    add di,320
    sub di,bx
    dec dx
    jnz .row
    popa
    ret
quiet:
    in al,61h
    and al,0fch
    out 61h,al
    ret
beep:
    push ax
    mov al,0b6h
    out 43h,al
    pop ax
    out 42h,al
    mov al,ah
    out 42h,al
    in al,61h
    or al,3
    out 61h,al
    ret
miss:
    mov ax,8000
    call beep
    mov byte [flash],9
    dec byte [lives]
    jnz .ok
    mov byte [flash],0
    mov byte [state],3
.ok:
    ret

%ifdef SOLAR
update:
    sub ah,al
    movsx ax,ah
    add ax,[lane]
    cmp ax,-1
    jl .objects
    cmp ax,1
    jg .objects
    mov [lane],ax
.objects:
    xor di,di
.next:
    mov ax,[depth+di]
    mov bx,ax
    add ax,2
    cmp word [score],300
    jb .speed
    inc ax
.speed:
    mov [depth+di],ax
    cmp bx,103
    jae .recycle
    cmp ax,103
    jb .advance
    mov ax,[lane]
    cmp ax,[track+di]
    jne .passed
    cmp word [kind+di],0
    je .hit
    add word [score],50
    mov ax,1100
    call beep
    jmp .advance
.hit:
    call miss
    jmp .advance
.passed:
    add word [score],10
    jmp .advance
.recycle:
    cmp ax,120
    jb .advance
    sub word [depth+di],120
    imul ax,[seed],25173
    add ax,13849
    mov [seed],ax
    mov bx,ax
    shr bx,14
    cmp bx,1
    jbe .kind
    xor bx,bx
.kind:
    mov [kind+di],bx
    xor dx,dx
    mov bx,3
    div bx
    dec dx
    mov [track+di],dx
.advance:
    add di,2
    cmp di,6
    jb .next
    ret

draw_game:
    xor di,di
.obj:
    mov ax,[depth+di]
    imul ax,ax
    shr ax,7
    mov dx,ax
    cmp ax,102
    ja .next
    ; Project each object onto the road, expanding towards the viewer.
    imul bx,ax,5
    sar bx,3
    add bx,18
    imul bx,[track+di]
    add bx,160
    add dx,94
    mov si,[kind+di]
    imul si,si,6
    cmp ax,16
    jb .small
    add si,2
    cmp ax,53
    jb .small
    add si,2
.small:
    mov si,[objects+si]
    movzx ax,byte [si]
    shr ax,1
    sub bx,ax
    sub dl,[si+1]
    call sprite
.next:
    add di,2
    cmp di,6
    jb .obj
    ; Animated lane dashes at increasing intervals.
    mov cx,5
    mov ax,[depth]
    xor dx,dx
    mov bx,24
    div bx
    mov bp,dx
.mark:
    mov ax,bp
    imul ax,ax
    shr ax,7
    mov dx,0
    mov si,5
    div si
    imul bx,ax,2
    add bx,8
    imul di,ax,1600
    add di,88*320+160
    mov dx,ax
    shr dx,2
    inc dx
.stroke:
    mov byte [es:di+bx],1
    sub di,bx
    mov byte [es:di],1
    add di,bx
    add di,320
    dec dx
    jnz .stroke
    add bp,24
    loop .mark
    test byte [flash],1
    jnz .done
    imul bx,word [lane],71
    add bx,135
    mov dx,164
    mov si,car
    call sprite
.done:
    ret
lane dw 0
seed dw 7541
depth times 3 dw 0
track times 3 dw 0
kind times 3 dw 0
objects dw gate0,gate1,gate2,gem0,gem1,gem2
%else
serve:
    mov byte [phase],0
    mov word [pad],160
    mov word [x],160
    mov word [y],172
    mov word [vx],1
    mov word [vy],-1
    mov byte [speed],2
    ret
update:
    or al,[held+4bh]
    or ah,[held+4dh]
    sub ah,al
    movsx ax,ah
    imul ax,ax,7
    add ax,[pad]
    cmp ax,70
    jl .step
    cmp ax,250
    jg .step
    mov [pad],ax
.step:
    mov bp,4
.substep:
    ; Spread horizontal steps across four vertical substeps.
    mov al,[speed]
    add [phase],al
    cmp byte [phase],4
    jb .vertical
    sub byte [phase],4
    mov ax,[vx]
    add [x],ax
    cmp word [x],49
    jle .wall
    cmp word [x],271
    jl .vertical
.wall:
    neg word [vx]
.vertical:
    mov ax,[vy]
    add [y],ax
    cmp word [y],21
    jg .paddle
    neg word [vy]
.paddle:
    cmp word [y],176
    jne .bottom
    cmp word [vy],1
    jne .bottom
    mov ax,[x]
    sub ax,[pad]
    cmp ax,-26
    jl .bottom
    cmp ax,26
    jg .bottom
    mov word [vy],-1
    cmp ax,0
    je .tone
    mov word [vx],1
    jg .angle
    neg word [vx]
    neg ax
.angle:
    shr ax,3
    inc ax
    mov [speed],al
.tone:
    mov ax,2700
    call beep
.bottom:
    cmp word [y],195
    jb .bricks
    call miss
    jmp serve
.bricks:
    mov ax,[y]
    sub ax,29
    cmp ax,56
    jae .continue
    xor dx,dx
    mov cx,14
    div cx
    imul di,ax,8
    mov ax,[x]
    sub ax,48
    xor dx,dx
    mov cx,28
    div cx
    add di,ax
    cmp byte [tiles+di],0
    je .continue
    mov byte [tiles+di],0
    cmp dx,0
    je .side
    cmp dx,27
    jne .bounce
.side:
    neg word [vx]
    jmp .award
.bounce:
    neg word [vy]
.award:
    add word [score],25
    imul ax,di,26
    add ax,900
    call beep
    dec byte [remaining]
    jnz .continue
    mov byte [state],4
    ret
.continue:
    dec bp
    jnz .substep
    ret

draw_game:
    xor di,di
    mov dx,30
.row:
    mov bx,49
.col:
    cmp byte [tiles+di],0
    je .skip
    mov si,di
    shr si,3
    shl si,1
    mov si,[bricks+si]
    call sprite
.skip:
    inc di
    add bx,28
    cmp bx,273
    jb .col
    add dx,14
    cmp di,32
    jb .row
    mov bx,[pad]
    sub bx,24
    mov dx,180
    mov si,paddle
    call sprite
    mov bx,[x]
    sub bx,3
    mov dx,[y]
    sub dx,3
    mov si,ball
    call sprite
    ret
bricks dw brick0,brick1,brick2,brick3
tiles times 32 db 0
remaining db 32
pad dw 160
x dw 160
y dw 172
vx dw 1
vy dw -1
phase db 0
speed db 2
%endif

filename db 'SCENE.RAW',0
frame dw 0
scene dw 0
ticks dw 0
pressed times 128 db 0
held times 128 db 0
score dw 0
lives db 3
state db 0
flash db 0
panels dw intro,0,pause,lost,win
palette: incbin "palette"
%include "assets.inc"
