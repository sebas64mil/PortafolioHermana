import { useContext } from 'react'
import { PortfolioContentContext } from '../context/portfolioContentContext'

export function usePortfolioContent() {
  const value = useContext(PortfolioContentContext)
  if (!value) {
    throw new Error(
      'usePortfolioContent debe usarse dentro de PortfolioContentProvider.',
    )
  }
  return value
}
