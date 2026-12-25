---
title: Printable shellcode through a licence key box
description: How a crash in a WMV converter became code execution, using only characters that can be pasted into a text field. CVE-2019-25362.
date: 2026-12-24
tags: [Exploit development, Windows]
cve: CVE-2019-25362
motif: '-S*R%%JMNU%521*P '
---

Version 4.6.1217 of Alloksoft's WMV to AVI MPEG DVD WMV Convertor copies the licence name and code into a stack buffer without checking their length. In October 2019 another researcher published a [denial of service](https://www.exploit-db.com/exploits/47563) for it. I followed with a [working exploit](https://www.exploit-db.com/exploits/47568), tested on Windows XP SP3. The bug was assigned CVE-2019-25362 in 2026.

The overflow itself is ordinary. The interesting part is that the payload arrives through the clipboard, so the shellcode has to look like text.

## Layout of the input

The exploit writes about 6,000 bytes to a file, which is then pasted into the licence field. The overflow reaches a structured exception handler record after 780 bytes:

| Offset | Content | Purpose |
| --: | :-- | :-- |
| 0 | 780 × `A` | Fill the buffer |
| 780 | `90 90 EB 08` | Next-record pointer, used as a short jump |
| 784 | `0x10019A09` | Handler address: `pop pop ret` in `SkinMagic.dll` |
| 788 | 4 × `A` | Padding that the jump skips |
| 792 | 19 bytes | Stack adjustment |
| 811 | 2,332 bytes | Encoded shellcode |
| 3,143 | `E` to the end | Fill |

When the program faults, Windows calls the handler. The `pop pop ret` returns to the next-record pointer at offset 780, and the two NOPs and short jump found there land exactly on offset 792.

The handler address is dependable because Windows XP does not randomise where modules load.

## Building bytes out of subtraction

The shellcode may contain only printable characters, which rules out most x86 instructions. A few useful ones survive:

| Instruction | Opcode | Character |
| :-- | :-- | :-- |
| `and eax, imm32` | `25` | `%` |
| `sub eax, imm32` | `2D` | `-` |
| `push eax` | `50` | `P` |
| `push esp` | `54` | `T` |
| `pop esp` | `5C` | `\` |

They are enough to produce any four bytes. Two `and` instructions whose constants share no bits clear the register. Three subtractions wrap it round to the value wanted, and a push writes it to the stack:

```asm
and eax, 0x554E4D4A
and eax, 0x2A313235   ; eax = 0
sub eax, 0x25522A53
sub eax, 0x25522A53
sub eax, 0x25522A55   ; eax = 0x90098105
push eax
```

Every constant is itself printable. The first subtraction, for example, is the text `-S*R%`.

The stack grows downwards, so the shellcode is built backwards, last four bytes first. The final pushes write twelve NOPs, which end up in front.

## Decoding into the path of execution

The decoded bytes have to appear where the processor is about to arrive. Before decoding starts, the 19 bytes at offset 792 move the stack pointer forward, again with printable instructions only:

```asm
push esp
pop  eax
sub  eax, 0x54545454
sub  eax, 0x54546337
sub  eax, 0x57573125  ; in total, eax + 0x1750
push eax
pop  esp
```

The stack pointer now sits 5,968 bytes further on, past the decoder. Each push writes a little closer to the code that is running, and execution carries on into the NOPs.

## What it costs

Each group of four bytes takes 26 bytes of encoded text. The 368 bytes written to the stack become 2,332 bytes of input, a little over six times the size. With 6,000 bytes available there was room to spare. A tighter buffer would call for a small decoder or an egg hunter instead.

The exception record is the one part that is not printable. Its eight bytes have to survive the paste as they are.

## Severity and fixes

The CVE record scores this 9.8. In practice someone has to paste the text into the program on their own machine, so I would treat it as a local bug.

For developers the lesson has not aged. Check the length before copying, and build with the protections that break each step above:

- **Stack cookies** (`/GS`) detect the overwrite when the function returns.
- **SafeSEH** rejects a handler address that the module never registered.
- **ASLR** (`/DYNAMICBASE`) takes away the fixed address in the DLL.
- **DEP** (`/NXCOMPAT`) stops code on the stack from running at all.

They have to cover every module in the process. Here a third-party skinning library supplied the one address the exploit needed.
