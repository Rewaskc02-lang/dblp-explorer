import { useEffect, useState } from 'react'
import { csvFilename, csvText, type CsvColumn } from '../lib/csv'
import { BOARD_EVENT, isBoardItem, toggleBoardItem, type BoardItem } from '../lib/researchBoard'

export function BoardButton({ item }: { item: Omit<BoardItem, 'addedAt'> }) {
  const [saved, setSaved] = useState(() => isBoardItem(item.key))

  useEffect(() => {
    const refresh = () => setSaved(isBoardItem(item.key))
    window.addEventListener(BOARD_EVENT, refresh)
    return () => window.removeEventListener(BOARD_EVENT, refresh)
  }, [item.key])

  return <button className={saved ? '' : 'primary'} type="button" onClick={() => toggleBoardItem(item)}>{saved ? 'Remove from board' : 'Save to board'}</button>
}

export function CopyLinkButton() {
  const [status, setStatus] = useState('')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.href)
      setStatus('Link copied')
    } catch {
      setStatus('Copy the address bar instead')
    }
    window.setTimeout(() => setStatus(''), 2000)
  }
  return <button type="button" onClick={copy}><span aria-live="polite">{status || 'Copy link'}</span></button>
}

export const PrintButton = () => <button type="button" onClick={() => window.print()}>Print</button>

export function CsvButton<T>({ name, rows, columns, label = 'Export CSV' }: { name: string; rows: T[]; columns: CsvColumn<T>[]; label?: string }) {
  const download = () => {
    const url = URL.createObjectURL(new Blob([csvText(rows, columns)], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = csvFilename(name)
    link.click()
    URL.revokeObjectURL(url)
  }
  return <button type="button" onClick={download} disabled={!rows.length}>{label}</button>
}
