import { useCallback, useEffect, useRef, useState } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight'
import TextAlign from '@tiptap/extension-text-align'
import { toast } from 'sonner'
import { ChevronDown } from 'lucide-react'

import { EditorToolbar } from '@/components/editor/EditorToolbar'
import { EditorActionBar } from '@/components/editor/EditorActionBar'
import { ImageUploadDialog } from '@/components/editor/ImageUploadDialog'
import { ResizableImage } from '@/components/editor/extensions/ResizableImage'
import { lowlight } from '@/lib/lowlight'
import { EDITOR_PROSE_CLASS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Textarea } from '@/components/ui/textarea'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

import { usePretextMinHeight } from './usePretextMinHeight'

const PUBLISH_EXCERPT_PREVIEW_MAX = 280
const EXCERPT_MAX_CHARS = 500

export type DemoMode = 'before' | 'after'

export function QuilltipWriteLayout({ mode }: { mode: DemoMode }) {
  const usePretext = mode === 'after'
  const [title, setTitle] = useState('Short title — try deleting this to one word')
  const [excerpt, setExcerpt] = useState(
    'Short excerpt. Both modes use the same max height; only the minimum changes.'
  )
  const [tags, setTags] = useState('quilltip, pretext, demo')
  const [coverImage, setCoverImage] = useState('')
  const [showCoverImageDialog, setShowCoverImageDialog] = useState(false)
  const [coverDropActive, setCoverDropActive] = useState(false)
  const [bodyImageDragging, setBodyImageDragging] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [excerptOpen, setExcerptOpen] = useState(true)
  const excerptTextareaRef = useRef<HTMLTextAreaElement>(null)
  const tagsInputRef = useRef<HTMLInputElement>(null)
  const titleTextareaRef = useRef<HTMLTextAreaElement>(null)
  const [publishStatus, setPublishStatus] = useState<{
    published: boolean
    publishedAt: Date | null
  }>({ published: false, publishedAt: null })
  const [publishConfirmOpen, setPublishConfirmOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null)

  const titlePretextStyle = usePretextMinHeight(
    usePretext,
    title,
    titleTextareaRef
  )
  const excerptPretextStyle = usePretextMinHeight(
    usePretext && excerptOpen,
    excerpt,
    excerptTextareaRef
  )

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        codeBlock: false,
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { class: 'underline cursor-pointer' },
      }),
      ResizableImage.configure({
        HTMLAttributes: { class: 'max-w-full h-auto rounded-lg my-4' },
      }),
      Placeholder.configure({ placeholder: 'Start writing your story...' }),
      CodeBlockLowlight.configure({
        lowlight,
        HTMLAttributes: {
          class:
            'rounded-lg bg-muted text-foreground border border-border p-4 my-4 overflow-x-auto',
        },
      }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
    ],
    content:
      '<p>This editor shell, toolbar, action bar, and metadata panel are taken from <strong>Quilltip</strong> (<code>WriteEditorWorkspace</code> + related components). Convex uploads are replaced with local object URLs so the demo runs standalone.</p>',
    editorProps: {
      attributes: {
        class: `${EDITOR_PROSE_CLASS} min-h-[400px] py-6 break-words`,
      },
    },
    onUpdate: () => {
      setHasUnsavedChanges(true)
    },
  })

  const saveNow = useCallback(async () => {
    setIsSaving(true)
    setSaveError(null)
    await new Promise((r) => setTimeout(r, 350))
    setIsSaving(false)
    setLastSavedAt(new Date())
    setHasUnsavedChanges(false)
  }, [])

  const requestPublish = useCallback(() => {
    if (!editor || editor.isEmpty) {
      toast.warning('Please add content before publishing')
      return
    }
    setPublishConfirmOpen(true)
  }, [editor])

  const handlePublish = useCallback(async () => {
    if (!editor || editor.isEmpty) {
      setPublishConfirmOpen(false)
      toast.warning('Please add content before publishing')
      return
    }
    setIsPublishing(true)
    try {
      await saveNow()
      setPublishStatus({ published: true, publishedAt: new Date() })
      toast.success('Article published (demo only).')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Publish failed')
    } finally {
      setIsPublishing(false)
    }
  }, [editor, saveNow])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault()
        void saveNow()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [saveNow])

  const tagsPreview =
    tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .join(', ') || 'No tags'
  const excerptTrimmed = excerpt.trim()
  const excerptPreview =
    excerptTrimmed.length === 0
      ? 'No excerpt'
      : excerptTrimmed.length <= PUBLISH_EXCERPT_PREVIEW_MAX
        ? excerptTrimmed
        : `${excerptTrimmed.slice(0, PUBLISH_EXCERPT_PREVIEW_MAX).trimEnd()}...`

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <EditorActionBar
        editor={editor}
        onBack={() => toast.message('Back (demo)')}
        onSave={() => void saveNow()}
        onPublish={requestPublish}
        isSaving={isSaving}
        error={saveError}
        isPublished={publishStatus.published}
        isPublishing={isPublishing}
        canPublish={!!editor}
        lastSavedAt={lastSavedAt ?? undefined}
        hasUnsavedChanges={hasUnsavedChanges}
      />

      <div className="mx-auto flex w-full max-w-6xl min-w-0 flex-1 flex-col gap-6 px-4 py-6 lg:flex-row lg:items-start">
        <div className="min-w-0 flex-1">
          <div className="sticky top-0 z-40 mb-6 w-full bg-background">
            <div className="w-full min-w-0">
              <EditorToolbar
                editor={editor}
                onFocusCoverImage={() => {
                  document
                    .getElementById('field-cover-image')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                  if (!coverImage) setShowCoverImageDialog(true)
                }}
                onFocusTitle={() => {
                  const el = document.getElementById(
                    'article-title'
                  ) as HTMLInputElement | null
                  document
                    .getElementById('field-article-title')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                  el?.focus()
                }}
                onFocusExcerpt={() => {
                  document
                    .getElementById('field-excerpt')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                  setExcerptOpen(true)
                  window.setTimeout(() => excerptTextareaRef.current?.focus(), 0)
                }}
                onFocusTags={() => {
                  document
                    .getElementById('field-tags')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                  window.setTimeout(() => tagsInputRef.current?.focus(), 0)
                }}
              />
            </div>
            <div
              className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] bg-primary"
              aria-hidden
            />
          </div>

          <div id="field-cover-image" className="mb-4">
            {coverImage ? (
              <div className="group relative h-56 w-full overflow-hidden rounded-xl sm:h-72">
                <img
                  src={coverImage}
                  alt="Article cover"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center gap-3 bg-black/0 opacity-0 transition-colors group-hover:bg-black/30 group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={() => setShowCoverImageDialog(true)}
                    className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground shadow hover:bg-muted"
                  >
                    Change
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCoverImage('')
                      setHasUnsavedChanges(true)
                    }}
                    className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-destructive shadow hover:bg-destructive/10"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <div
                role="button"
                tabIndex={0}
                onClick={() => setShowCoverImageDialog(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setShowCoverImageDialog(true)
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault()
                  setCoverDropActive(true)
                }}
                onDragLeave={(e) => {
                  e.preventDefault()
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    setCoverDropActive(false)
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  setCoverDropActive(false)
                  const file = e.dataTransfer.files?.[0]
                  if (file?.type.startsWith('image/')) {
                    setCoverImage(URL.createObjectURL(file))
                    setHasUnsavedChanges(true)
                  }
                }}
                className={cn(
                  'group flex h-28 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary',
                  coverDropActive &&
                    'border-primary bg-primary/15 text-primary'
                )}
              >
                <span className="text-sm font-medium">Add cover image</span>
              </div>
            )}
          </div>

          <div id="field-article-title" className="mb-2">
            <div
              className={cn(
                'rounded-r-md border-l-4 py-2 pl-3',
                usePretext ? 'border-emerald-600' : 'border-amber-500'
              )}
            >
              <div className="mb-1 text-[11px] font-medium text-muted-foreground">
                {usePretext
                  ? 'After — min-height from Pretext (capped at max-h-32)'
                  : 'Before — large fixed min-height (~6rem) + same max cap'}
              </div>
              <textarea
                ref={titleTextareaRef}
                id="article-title"
                value={title}
                style={usePretext ? titlePretextStyle : undefined}
                onChange={(e) => {
                  setTitle(e.target.value)
                  setHasUnsavedChanges(true)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    editor?.commands.focus()
                  }
                }}
                placeholder="Untitled"
                rows={1}
                className={cn(
                  'w-full resize-none bg-transparent py-2 text-3xl font-semibold leading-snug text-foreground placeholder:text-muted-foreground/50 focus:outline-none',
                  'max-h-32 overflow-y-auto overflow-x-hidden',
                  usePretext ? 'min-h-0' : 'min-h-[6rem]'
                )}
              />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              <kbd className="rounded border border-border px-1">Shift</kbd>+
              <kbd className="rounded border border-border px-1">Enter</kbd> for new
              lines. Paste a long title to see both modes scroll inside{' '}
              <code className="rounded bg-muted px-1">max-h-32</code>.
            </p>
          </div>

          {editor && (
            <div
              className={cn(
                'relative min-h-[400px] rounded-[var(--card-radius)] border border-transparent transition-colors',
                bodyImageDragging && 'border-primary bg-primary/10'
              )}
              onDragOver={(e) => {
                e.preventDefault()
                setBodyImageDragging(true)
              }}
              onDragLeave={(e) => {
                e.preventDefault()
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  setBodyImageDragging(false)
                }
              }}
              onDrop={(e) => {
                e.preventDefault()
                setBodyImageDragging(false)
              }}
            >
              <EditorContent
                editor={editor}
                className="editor-content min-h-[400px]"
              />
              {bodyImageDragging && (
                <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-[var(--card-radius)] border-2 border-dashed border-primary bg-primary/15">
                  <div className="text-center text-primary">
                    Drop image here (demo)
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <aside
          id="settings-pane"
          className="w-full shrink-0 border-border lg:w-80 lg:border-l lg:pl-6"
        >
          <div id="field-excerpt" className="mb-6">
            <Collapsible open={excerptOpen} onOpenChange={setExcerptOpen}>
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      Excerpt
                    </span>
                    <span className="text-[11px] tabular-nums text-muted-foreground">
                      {Math.min(excerpt.length, EXCERPT_MAX_CHARS)}/
                      {EXCERPT_MAX_CHARS}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Optional. Shown on article cards and in the publish preview.
                  </p>
                  {!excerptOpen && excerpt.trim().length > 0 && (
                    <p className="mt-2 line-clamp-2 whitespace-pre-wrap break-words text-sm text-foreground/80">
                      {excerpt.trim()}
                    </p>
                  )}
                </div>
                <CollapsibleTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                    onClick={() => {
                      if (!excerptOpen) {
                        window.setTimeout(
                          () => excerptTextareaRef.current?.focus(),
                          0
                        )
                      }
                    }}
                    aria-label={excerptOpen ? 'Hide excerpt' : 'Add excerpt'}
                  >
                    <span>{excerptOpen ? 'Hide' : 'Add excerpt'}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${excerptOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                </CollapsibleTrigger>
              </div>
              <CollapsibleContent className="mt-3">
                <div
                  className={cn(
                    'rounded-r-md border-l-4 py-1 pl-3',
                    usePretext ? 'border-emerald-600' : 'border-amber-500'
                  )}
                >
                  <div className="mb-1 text-[11px] font-medium text-muted-foreground">
                    {usePretext
                      ? 'After — excerpt min-height from Pretext'
                      : 'Before — fixed min-height (~7rem)'}
                  </div>
                  <Textarea
                    ref={excerptTextareaRef}
                    id="article-excerpt"
                    value={excerpt}
                    style={usePretext ? excerptPretextStyle : undefined}
                    onChange={(e) => {
                      setExcerpt(e.target.value)
                      setHasUnsavedChanges(true)
                    }}
                    placeholder="Brief description of your article (optional)"
                    rows={2}
                    maxLength={EXCERPT_MAX_CHARS}
                    className={cn(
                      'resize-none max-h-32 overflow-y-auto',
                      usePretext ? 'min-h-0' : 'min-h-28'
                    )}
                  />
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>

          <div id="field-tags" className="border-t border-border pt-4">
            <label
              htmlFor="article-tags"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              Tags
            </label>
            <input
              id="article-tags"
              ref={tagsInputRef}
              type="text"
              value={tags}
              onChange={(e) => {
                setTags(e.target.value)
                setHasUnsavedChanges(true)
              }}
              placeholder="Add tags separated by commas (e.g. rust, programming)"
              className="w-full bg-transparent py-1 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
        </aside>
      </div>

      <ImageUploadDialog
        isOpen={showCoverImageDialog}
        title="Add Cover Image"
        onImageSelect={(url) => {
          setCoverImage(url)
          setHasUnsavedChanges(true)
          setShowCoverImageDialog(false)
        }}
        onClose={() => setShowCoverImageDialog(false)}
      />

      <AlertDialog
        open={publishConfirmOpen}
        onOpenChange={setPublishConfirmOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Publish this article?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3 text-left text-sm text-muted-foreground">
                <p>
                  In the real Quilltip app this confirms Arweave publishing. Here
                  it is only UI from{' '}
                  <code className="rounded bg-muted px-1">WriteEditorWorkspace</code>
                  .
                </p>
                <div className="space-y-2 rounded-md border border-border bg-muted/40 p-3 text-foreground">
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Title
                    </div>
                    <p className="mt-0.5 font-medium">
                      {title.trim() || 'Untitled'}
                    </p>
                  </div>
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Tags
                    </div>
                    <p className="mt-0.5">{tagsPreview}</p>
                  </div>
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Excerpt
                    </div>
                    <p className="mt-0.5 whitespace-pre-wrap break-words">
                      {excerptPreview}
                    </p>
                  </div>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel type="button">Cancel</AlertDialogCancel>
            <AlertDialogAction
              type="button"
              onClick={() => {
                setPublishConfirmOpen(false)
                void handlePublish()
              }}
            >
              Publish
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </div>
  )
}
