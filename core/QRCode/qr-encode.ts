// QR Code model 2 encoder for text, in byte mode (UTF-8), as ISO/IEC 18004
// describes it. Returns the modules, true for dark, without the quiet zone.

export type QRLevel = 'L' | 'M' | 'Q' | 'H'

const LEVELS: Record<QRLevel, { index: number; bits: number }> = {
  L: { index: 0, bits: 1 },
  M: { index: 1, bits: 0 },
  Q: { index: 2, bits: 3 },
  H: { index: 3, bits: 2 }
}

// by level and then version, from 1 to 40
const ECC_PER_BLOCK = [
  [
    7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28,
    28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
    30, 30
  ],
  [
    10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26,
    26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28,
    28, 28
  ],
  [
    13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26,
    30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
    30, 30
  ],
  [
    17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26,
    28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
    30, 30
  ]
]
const BLOCKS = [
  [
    1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12,
    12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25
  ],
  [
    1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17,
    18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49
  ],
  [
    1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23,
    25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68
  ],
  [
    1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25,
    34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81
  ]
]

// the UTF-8 bytes of the text, without TextEncoder, which test environments
// such as jsdom do not have
const utf8 = (text: string) => {
  const bytes: number[] = []
  for (const char of text) {
    const code = char.codePointAt(0) as number
    if (code < 0x80) bytes.push(code)
    else if (code < 0x800) bytes.push(0xc0 | (code >> 6), 0x80 | (code & 63))
    else if (code < 0x10000)
      bytes.push(
        0xe0 | (code >> 12),
        0x80 | ((code >> 6) & 63),
        0x80 | (code & 63)
      )
    else
      bytes.push(
        0xf0 | (code >> 18),
        0x80 | ((code >> 12) & 63),
        0x80 | ((code >> 6) & 63),
        0x80 | (code & 63)
      )
  }
  return bytes
}

const bit = (value: number, index: number) => ((value >>> index) & 1) !== 0

const rawModules = (version: number) => {
  let result = (16 * version + 128) * version + 64
  if (version >= 2) {
    const align = Math.floor(version / 7) + 2
    result -= (25 * align - 10) * align - 55
    if (version >= 7) result -= 36
  }
  return result
}

const dataCodewords = (version: number, level: number) =>
  Math.floor(rawModules(version) / 8) -
  ECC_PER_BLOCK[level][version - 1] * BLOCKS[level][version - 1]

// multiplication in GF(2^8) with the polynomial 0x11d
const multiply = (x: number, y: number) => {
  let z = 0
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d)
    z ^= ((y >>> i) & 1) * x
  }
  return z
}

const divisor = (degree: number) => {
  const result = new Array<number>(degree - 1).fill(0).concat(1)
  let root = 1
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < result.length; j++) {
      result[j] = multiply(result[j], root)
      if (j + 1 < result.length) result[j] ^= result[j + 1]
    }
    root = multiply(root, 0x02)
  }
  return result
}

const remainder = (data: number[], by: number[]) => {
  const result = new Array<number>(by.length).fill(0)
  for (const byte of data) {
    const factor = byte ^ (result.shift() as number)
    result.push(0)
    by.forEach((coefficient, i) => {
      result[i] ^= multiply(coefficient, factor)
    })
  }
  return result
}

const alignmentPositions = (version: number) => {
  if (version === 1) return []
  const count = Math.floor(version / 7) + 2
  const step =
    version === 32 ? 26 : Math.ceil((version * 4 + 4) / (count * 2 - 2)) * 2
  const result = [6]
  for (let pos = version * 4 + 10; result.length < count; pos -= step)
    result.splice(1, 0, pos)
  return result
}

const MASKS: Array<(x: number, y: number) => boolean> = [
  (x, y) => (x + y) % 2 === 0,
  (_x, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0
]

// the penalty of a symbol, lower is easier to read
const penalty = (grid: boolean[][]) => {
  const size = grid.length
  let score = 0
  let dark = 0
  const lines = (vertical: boolean) => {
    for (let a = 0; a < size; a++) {
      let run = 0
      let previous: boolean | null = null
      let pattern = 0
      for (let b = 0; b < size; b++) {
        const module = vertical ? grid[b][a] : grid[a][b]
        if (module === previous) run++
        else {
          if (run >= 5) score += 3 + (run - 5)
          previous = module
          run = 1
        }
        pattern = ((pattern << 1) & 0x7ff) | (module ? 1 : 0)
        if (b >= 10 && (pattern === 0x5d0 || pattern === 0x05d)) score += 40
      }
      if (run >= 5) score += 3 + (run - 5)
    }
  }
  lines(false)
  lines(true)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      if (grid[y][x]) dark++
      if (
        y < size - 1 &&
        x < size - 1 &&
        grid[y][x] === grid[y][x + 1] &&
        grid[y][x] === grid[y + 1][x] &&
        grid[y][x] === grid[y + 1][x + 1]
      )
        score += 3
    }
  score += Math.abs(Math.ceil((dark * 100) / (size * size) / 5) - 10) * 10
  return score
}

// the modules of `text`; `mask` picks a pattern, otherwise the one with the
// lowest penalty. Throws when the text does not fit in version 40.
export const encodeQR = (
  text: string,
  levelName: QRLevel = 'M',
  mask?: number
): boolean[][] => {
  const { index: level, bits: levelBits } = LEVELS[levelName]
  const bytes = utf8(text)

  let version = 1
  for (; ; version++) {
    if (version > 40) throw new RangeError('The text is too long for a QR code')
    const countBits = version <= 9 ? 8 : 16
    if (4 + countBits + bytes.length * 8 <= dataCodewords(version, level) * 8)
      break
  }

  // the data bits: mode, count, bytes, terminator and padding
  const capacity = dataCodewords(version, level) * 8
  const stream: number[] = []
  const push = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i--) stream.push((value >>> i) & 1)
  }
  push(0b0100, 4)
  push(bytes.length, version <= 9 ? 8 : 16)
  bytes.forEach((byte) => push(byte, 8))
  push(0, Math.min(4, capacity - stream.length))
  push(0, (8 - (stream.length % 8)) % 8)
  for (let pad = 0xec; stream.length < capacity; pad ^= 0xec ^ 0x11)
    push(pad, 8)
  const data: number[] = []
  for (let i = 0; i < stream.length; i += 8)
    data.push(parseInt(stream.slice(i, i + 8).join(''), 2))

  // error correction, split in blocks and interleaved
  const blockCount = BLOCKS[level][version - 1]
  const eccLength = ECC_PER_BLOCK[level][version - 1]
  const raw = Math.floor(rawModules(version) / 8)
  const shortBlocks = blockCount - (raw % blockCount)
  const shortLength = Math.floor(raw / blockCount)
  const by = divisor(eccLength)
  const blocks: number[][] = []
  for (let i = 0, k = 0; i < blockCount; i++) {
    const part = data.slice(
      k,
      k + shortLength - eccLength + (i < shortBlocks ? 0 : 1)
    )
    k += part.length
    const ecc = remainder(part, by)
    if (i < shortBlocks) part.push(0)
    blocks.push(part.concat(ecc))
  }
  const codewords: number[] = []
  for (let i = 0; i < blocks[0].length; i++)
    blocks.forEach((block, j) => {
      if (i !== shortLength - eccLength || j >= shortBlocks)
        codewords.push(block[i])
    })

  // the function patterns
  const size = version * 4 + 17
  const grid = Array.from({ length: size }, () =>
    new Array<boolean>(size).fill(false)
  )
  const reserved = Array.from({ length: size }, () =>
    new Array<boolean>(size).fill(false)
  )
  const set = (x: number, y: number, dark: boolean) => {
    grid[y][x] = dark
    reserved[y][x] = true
  }
  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0)
    set(i, 6, i % 2 === 0)
  }
  ;[
    [3, 3],
    [size - 4, 3],
    [3, size - 4]
  ].forEach(([x, y]) => {
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const distance = Math.max(Math.abs(dx), Math.abs(dy))
        if (x + dx >= 0 && x + dx < size && y + dy >= 0 && y + dy < size)
          set(x + dx, y + dy, distance !== 2 && distance !== 4)
      }
  })
  const positions = alignmentPositions(version)
  positions.forEach((y, i) =>
    positions.forEach((x, j) => {
      const last = positions.length - 1
      if (
        (i === 0 && j === 0) ||
        (i === 0 && j === last) ||
        (i === last && j === 0)
      )
        return
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++)
          set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
    })
  )
  const drawFormat = (maskIndex: number) => {
    const value = (levelBits << 3) | maskIndex
    let rem = value
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
    const bits = ((value << 10) | rem) ^ 0x5412
    for (let i = 0; i <= 5; i++) set(8, i, bit(bits, i))
    set(8, 7, bit(bits, 6))
    set(8, 8, bit(bits, 7))
    set(7, 8, bit(bits, 8))
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(bits, i))
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(bits, i))
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(bits, i))
    set(8, size - 8, true)
  }
  drawFormat(0)
  if (version >= 7) {
    let rem = version
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25)
    const bits = (version << 12) | rem
    for (let i = 0; i < 18; i++) {
      const a = size - 11 + (i % 3)
      const b = Math.floor(i / 3)
      set(a, b, bit(bits, i))
      set(b, a, bit(bits, i))
    }
  }

  // the codewords, in the zigzag of two columns from the bottom right
  let index = 0
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let vertical = 0; vertical < size; vertical++)
      for (let j = 0; j < 2; j++) {
        const x = right - j
        const upward = ((right + 1) & 2) === 0
        const y = upward ? size - 1 - vertical : vertical
        if (!reserved[y][x] && index < codewords.length * 8) {
          grid[y][x] = bit(codewords[index >>> 3], 7 - (index & 7))
          index++
        }
      }
  }

  const withMask = (maskIndex: number) => {
    drawFormat(maskIndex)
    return grid.map((row, y) =>
      row.map((dark, x) =>
        reserved[y][x] ? dark : dark !== MASKS[maskIndex](x, y)
      )
    )
  }
  if (mask !== undefined) return withMask(mask)
  let best = withMask(0)
  let bestScore = penalty(best)
  for (let i = 1; i < 8; i++) {
    const candidate = withMask(i)
    const score = penalty(candidate)
    if (score < bestScore) {
      best = candidate
      bestScore = score
    }
  }
  return best
}
