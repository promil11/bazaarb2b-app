#!/usr/bin/env python3
"""
Patch ELF shared libraries for Android 16KB page size compatibility.

For each LOAD segment where p_offset % 16384 != p_vaddr % 16384,
inserts zero padding before the segment to satisfy the invariant, then
updates all ELF header offsets (program headers, section headers, ELF header).
"""
import sys
import os
import struct

TARGET_PAGE = 0x4000  # 16 KB

def u16(b, o): return struct.unpack_from('<H', b, o)[0]
def u32(b, o): return struct.unpack_from('<I', b, o)[0]
def u64(b, o): return struct.unpack_from('<Q', b, o)[0]
def pu16(b, o, v): struct.pack_into('<H', b, o, v)
def pu32(b, o, v): struct.pack_into('<I', b, o, v)
def pu64(b, o, v): struct.pack_into('<Q', b, o, v)

def shift_for(offset, insertions):
    return sum(s for (p, s) in insertions if p <= offset)

def patch_elf_16kb(path):
    with open(path, 'rb') as f:
        orig = bytearray(f.read())

    # Must be 64-bit little-endian ELF
    if orig[:4] != b'\x7fELF' or orig[4] != 2 or orig[5] != 1:
        return False

    e_phoff     = u64(orig, 32)
    e_shoff     = u64(orig, 40)
    e_phentsize = u16(orig, 54)
    e_phnum     = u16(orig, 56)
    e_shentsize = u16(orig, 58)
    e_shnum     = u16(orig, 60)

    if e_phentsize == 0 or e_phnum == 0:
        return False

    # Parse all program headers
    phdrs = []
    for i in range(e_phnum):
        base = e_phoff + i * e_phentsize
        phdrs.append({
            'idx':      i,
            'file_off': base,
            'p_type':   u32(orig, base),
            'p_offset': u64(orig, base + 8),
            'p_vaddr':  u64(orig, base + 16),
            'p_filesz': u64(orig, base + 32),
            'p_align':  u64(orig, base + 48),
        })

    # Collect LOAD segments sorted by file offset
    loads = sorted(
        [p for p in phdrs if p['p_type'] == 1],
        key=lambda p: p['p_offset']
    )

    # Determine insertions needed so each LOAD satisfies:
    #   (p_offset + cumulative_shift) % TARGET_PAGE == p_vaddr % TARGET_PAGE
    insertions = []
    cumulative = 0

    for phdr in loads:
        raw_off = phdr['p_offset']
        vaddr   = phdr['p_vaddr']
        cur_off = raw_off + cumulative
        rem_cur = cur_off % TARGET_PAGE
        rem_vad = vaddr   % TARGET_PAGE

        if rem_cur != rem_vad:
            pad = (rem_vad - rem_cur) % TARGET_PAGE
            insertions.append((raw_off, pad))
            cumulative += pad

    if not insertions:
        return False

    # Build new file by inserting padding at each position
    sorted_ins = sorted(insertions, key=lambda x: x[0])
    new_data = bytearray()
    prev = 0
    for (pos, size) in sorted_ins:
        new_data += orig[prev:pos]
        new_data += b'\x00' * size
        prev = pos
    new_data += orig[prev:]
    data = new_data

    def upd(old_off):
        return old_off + shift_for(old_off, sorted_ins)

    # Update ELF header
    new_phoff = upd(e_phoff)
    pu64(data, 32, new_phoff)
    if e_shoff:
        pu64(data, 40, upd(e_shoff))

    # Update all program headers
    for phdr in phdrs:
        base = new_phoff + phdr['idx'] * e_phentsize

        # Update p_offset for segments that have file content
        if phdr['p_filesz'] > 0 or phdr['p_type'] == 6:  # PT_PHDR = 6
            pu64(data, base + 8, upd(phdr['p_offset']))

        # Set p_align = 16KB for all LOAD segments
        if phdr['p_type'] == 1:
            pu64(data, base + 48, TARGET_PAGE)

    # Update section header offsets
    if e_shoff and e_shnum and e_shentsize:
        new_shoff = upd(e_shoff)
        SHT_NULL   = 0
        SHT_NOBITS = 8
        for i in range(e_shnum):
            sh_base   = new_shoff + i * e_shentsize
            sh_type   = u32(data, sh_base + 4)
            sh_offset = u64(data, sh_base + 24)
            if sh_type not in (SHT_NULL, SHT_NOBITS) and sh_offset > 0:
                pu64(data, sh_base + 24, upd(sh_offset))

    with open(path, 'wb') as f:
        f.write(data)

    total = sum(s for _, s in sorted_ins)
    print(f"  16KB patch: {os.path.basename(path)} (+{total} bytes padding)")
    return True

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print(f"Usage: {sys.argv[0]} <lib.so> [lib2.so ...]")
        sys.exit(1)
    any_patched = False
    for path in sys.argv[1:]:
        if not os.path.isfile(path):
            continue
        try:
            if patch_elf_16kb(path):
                any_patched = True
        except Exception as e:
            print(f"  ERROR patching {path}: {e}", file=sys.stderr)
    sys.exit(0)
