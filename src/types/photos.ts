export interface DriveFile {
  id: string
  name: string
  mimeType: string
  description: string | null
  createdTime: string
  thumbnailLink: string | null
  originalUrl: string | null
  size: string
  imageMediaMetadata?: {width: number; height: number}
  videoMediaMetadata?: {width: number; height: number; durationMillis: string}
}

export interface MatchFolder {
  id: string
  folderId: string
  label: string
  opponent: string
  competition: string
  date: string
  teamColor: string
  result: string
  score: string | null
  isHome: boolean | null
  coverThumbnail: string | null
  files: DriveFile[]
}

export interface PhotosData {
  matches: MatchFolder[]
  stats: {
    totalFiles: number
    totalMatches: number
    contributors: number
    lastSync: string
  }
  sharedFolderLink: string
}

export type AlbumOption = Pick<MatchFolder, 'id' | 'label' | 'date'> & {count: number}

export interface PhotoItem extends DriveFile {
  preferDrive: boolean
  matchLabel: string
  aspect: number
}
