import { useState } from 'react'
import { Toaster } from 'sonner'
import { QuilltipWriteLayout } from './QuilltipWriteLayout'

export default function App() {
  const [tab, setTab] = useState<'before' | 'after'>('before')

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border bg-card px-4 py-4 shadow-sm">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-semibold text-foreground">
              Quilltip write UI + Pretext
            </h1>
            <p className="text-sm text-muted-foreground">
              Components from{' '}
              <code className="rounded bg-muted px-1">projects/quilltip</code>.{' '}
              <a
                className="text-primary underline"
                href="https://github.com/chenglou/pretext"
              >
                Pretext
              </a>{' '}
              tells you how tall wrapped text is so you can size fields tightly; you
              still choose <code className="rounded bg-muted px-1">max-height</code>{' '}
              and scroll — it does not mean “let the page grow forever.”
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('before')}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                tab === 'before'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              Before (fixed min-height)
            </button>
            <button
              type="button"
              onClick={() => setTab('after')}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                tab === 'after'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              After (Pretext + same max cap)
            </button>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        <QuilltipWriteLayout key={tab} mode={tab} />
      </main>
      <Toaster richColors position="top-center" />
    </div>
  )
}
