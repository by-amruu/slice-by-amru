// Type definitions untuk aplikasi Instagram Grid Layout Planner

export interface GridSlice {
  id: string
  dataUrl: string
  row: number
  col: number
  index: number
}

export type DpiOption = 72 | 100 | 150

export type ImageFormat = 'jpg' | 'png'

export type SlicerMode = 'split' | 'slide'

export type CropRatio = '1:1' | '4:5'

export type PreviewTab = 'feed' | 'reels'

export type PublishStatus = 'idle' | 'loading' | 'success' | 'error'

export interface PublishPayload {
  slices: GridSlice[]
  cropRatio: CropRatio
  caption: string
  publishedAt: string
}

export interface User {
  id: string
  username: string
  avatar: string
}
