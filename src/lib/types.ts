export type Bin = {
  id: string
  code: string
  name: string
  type: string
  location: string
  color: string
  notes: string
  createdAt: number
  updatedAt: number
}

export type Item = {
  id: string
  binId: string
  name: string
  qty: number
  note: string
  createdAt: number
  updatedAt: number
}

export const TYPES = ['Bin', 'Tote', 'Box', 'Shelf', 'Drawer', 'Cabinet', 'Closet', 'Other']
export const COLORS = ['#C9A24A', '#C0805F', '#6A86A8', '#6F9A82', '#9A7AA0', '#8A857C']
