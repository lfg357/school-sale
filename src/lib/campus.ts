export const CAMPUSES = [
  { id: "all", name: "全部校区", description: "查看所有校区的商品" },
  { id: "main", name: "校本部", description: "主校区" },
  { id: "east", name: "东校区", description: "东校区" },
  { id: "west", name: "西校区", description: "西校区" },
  { id: "south", name: "南校区", description: "南校区" },
  { id: "north", name: "北校区", description: "北校区" },
  { id: "new", name: "新校区", description: "新校区" },
  { id: "international", name: "国际校区", description: "国际校区" },
] as const

export type CampusId = (typeof CAMPUSES)[number]["id"]

export const CAMPUS_IDS = CAMPUSES.filter((c) => c.id !== "all").map((c) => c.id)

export function getCampusName(id: string): string {
  return CAMPUSES.find((c) => c.id === id)?.name ?? "未知校区"
}