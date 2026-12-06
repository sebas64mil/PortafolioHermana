import { createContext } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type { PortfolioContent } from '../types/content'

export interface PortfolioContentContextValue {
  content: PortfolioContent
  setContent: Dispatch<SetStateAction<PortfolioContent>>
  storageWarning: string
  setStorageWarning: Dispatch<SetStateAction<string>>
}

export const PortfolioContentContext =
  createContext<PortfolioContentContextValue | null>(null)
