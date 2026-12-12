import { TPost } from "src/types"

export type Tile = { columns: number; rows: number }

// 글 순서로 묶음을 순환하므로 필터 결과가 같으면 배치도 같다.
const patterns: Tile[][] = [
  [
    { columns: 2, rows: 2 },
    { columns: 2, rows: 1 },
    { columns: 1, rows: 2 },
    { columns: 1, rows: 1 },
  ],
  [
    { columns: 4, rows: 1 },
    { columns: 1, rows: 2 },
    { columns: 2, rows: 2 },
    { columns: 1, rows: 1 },
  ],
  [
    { columns: 1, rows: 1 },
    { columns: 2, rows: 1 },
    { columns: 1, rows: 2 },
    { columns: 2, rows: 2 },
  ],
  [
    { columns: 2, rows: 1 },
    { columns: 2, rows: 2 },
    { columns: 1, rows: 1 },
    { columns: 4, rows: 1 },
  ],
  [
    { columns: 1, rows: 2 },
    { columns: 1, rows: 1 },
    { columns: 2, rows: 2 },
    { columns: 2, rows: 1 },
  ],
  [
    { columns: 2, rows: 2 },
    { columns: 1, rows: 2 },
    { columns: 1, rows: 1 },
    { columns: 4, rows: 1 },
  ],
  [
    { columns: 2, rows: 1 },
    { columns: 1, rows: 1 },
    { columns: 4, rows: 1 },
    { columns: 1, rows: 2 },
  ],
]

export function getBentoTiles(posts: TPost[], columns: number): Tile[] {
  const occupied: boolean[][] = []
  const free = (x: number, y: number) => !occupied[y]?.[x]
  return posts.map((post, index) => {
    const pattern = patterns[Math.floor(index / 4) % patterns.length]
    let tile = { ...pattern[index % pattern.length] }
    tile.columns = Math.min(tile.columns, columns)
    if (!post.thumbnail && tile.rows === 2)
      tile = { columns: index % 2 ? columns : 1, rows: 1 }
    let x = 0
    let y = 0
    // 마지막 네 글은 첫 빈칸부터 가로로 채워 긴 타일 옆과 마지막 줄을 닫는다.
    if (index >= posts.length - 4) {
      while (!free(x, y)) {
        if (++x === columns) {
          x = 0
          y++
        }
      }
      let width = 1
      while (x + width < columns && free(x + width, y)) width++
      tile = { columns: width, rows: 1 }
    } else {
      while (!free(x, y)) {
        if (++x === columns) {
          x = 0
          y++
        }
      }
      let width = 1
      while (x + width < columns && free(x + width, y)) width++
      tile.columns = Math.min(tile.columns, width)
      if (
        tile.rows === 2 &&
        !Array.from({ length: tile.columns }, (_, dx) =>
          free(x + dx, y + 1)
        ).every(Boolean)
      ) {
        tile.rows = 1
      }
    }
    for (let dy = 0; dy < tile.rows; dy++) {
      occupied[y + dy] ||= []
      for (let dx = 0; dx < tile.columns; dx++) occupied[y + dy][x + dx] = true
    }
    return tile
  })
}
