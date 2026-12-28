; Generated from sample_input.txt - open this file in EduMIPS64
        .data
v_x:  .word64 0
v_b:  .word64 0
v_c:  .word64 0
v_price:  .word64 0
v_n:  .word64 0
prt1:  .space 8
prt2:  .space 24
prt3:  .space 64
emptystr:  .space 8
chb3_1:  .space 8
prt4:  .space 8
prt5:  .space 8
fmt1:  .asciiz "Hello! Welcome to the Tarsier Language\n"
fmt2:  .asciiz "x = %d b = %d\n"
fmt3:  .asciiz "price x 3 = %s%d.%d%d%d%d letra: %s\n"
minusstr:  .asciiz "-"
fmt4:  .asciiz "tinuod\n"
fmt5:  .asciiz "dili tinuod\n"

        .code
        daddiu r8, r0, 0
        sd r8, v_x(r0)
        daddiu r8, r0, 10
        sd r8, v_b(r0)
        daddiu r8, r0, 2
        daddiu r9, r0, 3
        daddu r8, r8, r9
        sd r8, v_c(r0)
        lui r8, 3
        ori r8, r8, 3292
        sd r8, v_price(r0)
        daddiu r8, r0, 84
        sd r8, v_n(r0)
        daddiu r8, r0, fmt1
        sd r8, prt1(r0)
        daddiu r14, r0, prt1
        syscall 5
        daddiu r8, r0, 13
        daddiu r9, r0, 4
        daddu r8, r8, r9
        daddiu r9, r0, 12
        dmult r8, r9
        mflo r8
        sd r8, v_x(r0)
        ld r8, v_c(r0)
        sd r8, v_b(r0)
        ld r8, v_x(r0)
        sd r8, prt2+8(r0)
        ld r8, v_b(r0)
        sd r8, prt2+16(r0)
        daddiu r8, r0, fmt2
        sd r8, prt2(r0)
        daddiu r14, r0, prt2
        syscall 5
        ld r8, v_price(r0)
        daddiu r9, r0, 3
        daddiu r10, r0, 10000
        dmult r9, r10
        mflo r9
        dmult r8, r9
        mflo r8
        daddiu r10, r0, 10000
        ddiv r8, r10
        mflo r8
        daddiu r9, r0, emptystr
        slt r10, r8, r0
        beq r10, r0, Lpos1
        dsubu r8, r0, r8
        daddiu r9, r0, minusstr
Lpos1:
        sd r9, prt3+8(r0)
        daddiu r11, r0, 10000
        ddiv r8, r11
        mflo r10
        sd r10, prt3+16(r0)
        mfhi r8
        daddiu r11, r0, 1000
        ddiv r8, r11
        mflo r10
        sd r10, prt3+24(r0)
        mfhi r8
        daddiu r11, r0, 100
        ddiv r8, r11
        mflo r10
        sd r10, prt3+32(r0)
        mfhi r8
        daddiu r11, r0, 10
        ddiv r8, r11
        mflo r10
        sd r10, prt3+40(r0)
        mfhi r8
        sd r8, prt3+48(r0)
        ld r8, v_n(r0)
        sb r8, chb3_1(r0)
        daddiu r8, r0, chb3_1
        sd r8, prt3+56(r0)
        daddiu r8, r0, fmt3
        sd r8, prt3(r0)
        daddiu r14, r0, prt3
        syscall 5
        ld r8, v_x(r0)
        daddiu r9, r0, 100
        slt r8, r9, r8
        beq r8, r0, Lelse2
        ld r8, v_b(r0)
        daddiu r9, r0, 10
        slt r8, r8, r9
        beq r8, r0, Lelse2
        daddiu r8, r0, fmt4
        sd r8, prt4(r0)
        daddiu r14, r0, prt4
        syscall 5
        j Lend3
Lelse2:
        daddiu r8, r0, fmt5
        sd r8, prt5(r0)
        daddiu r14, r0, prt5
        syscall 5
Lend3:
        syscall 0
