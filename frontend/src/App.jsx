import { useState, useRef, useCallback } from 'react'

const STYLES = [
  {
    id: 'professional',
    label: 'Professional',
    desc: 'Sharp, corporate, LinkedIn-ready',
    icon: '💼',
  },
  {
    id: 'creative',
    label: 'Creative',
    desc: 'Warm, editorial, bold personality',
    icon: '🎨',
  },
  {
    id: 'minimal',
    label: 'Minimal',
    desc: 'Clean, understated, timeless',
    icon: '◻',
  },
]

const API_URL = 'http://127.0.0.1:8000'

export default function App() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [style, setStyle] = useState('professional')
  const [resultUrl, setResultUrl] = useState(null)
  const [status, setStatus] = useState('idle') // idle | loading | done | error
  const [errorMsg, setErrorMsg] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)

  const handleFile = (file) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Only image files are accepted.')
      return
    }
    setErrorMsg('')
    setSelectedFile(file)
    setResultUrl(null)
    setStatus('idle')
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
  }

  const onFileChange = (e) => handleFile(e.target.files[0])

  const onDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
    handleFile(e.dataTransfer.files[0])
  }, [])

  const onDragOver = (e) => { e.preventDefault(); setIsDragging(true) }
  const onDragLeave = () => setIsDragging(false)

  const generate = async () => {
    if (!selectedFile) return
    setStatus('loading')
    setErrorMsg('')
    setResultUrl(null)

    const formData = new FormData()
    formData.append('image', selectedFile)
    formData.append('style', style)

    try {
      const res = await fetch(`${API_URL}/generate`, {
        method: 'POST',
        body: formData,
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Generation failed.')
      }
      const data = await res.json()
      setResultUrl(data.url)
      setStatus('done')
    } catch (err) {
      setErrorMsg(err.message || 'Something went wrong. Check backend is running.')
      setStatus('error')
    }
  }

  const downloadResult = async () => {
    if (!resultUrl) return
    try {
      const res = await fetch(resultUrl)
      const blob = await res.blob()
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `avatar-${style}.webp`
      a.click()
    } catch {
      window.open(resultUrl, '_blank')
    }
  }

  const reset = () => {
    setSelectedFile(null)
    setPreviewUrl(null)
    setResultUrl(null)
    setStatus('idle')
    setErrorMsg('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="min-h-[100dvh] bg-cream flex flex-col">
      {/* Header */}
      <header className="border-b border-cream-dark px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-ink rounded-sm flex items-center justify-center">
            <span className="text-cream text-xs font-bold font-display">AS</span>
          </div>
          <span className="font-display font-semibold text-ink text-lg tracking-tight">Avatar Studio</span>
        </div>
        <span className="text-xs text-ink/40 font-body">Powered by FLUX</span>
      </header>

      {/* Main */}
      <main className="flex-1 flex flex-col items-center px-4 py-12 gap-10">

        {/* Hero text */}
        <div className="text-center max-w-md">
          <h1 className="font-display font-bold text-4xl text-ink leading-[1.15] mb-3" style={{textWrap: 'balance'}}>
            Your face. <span className="text-amber">Better.</span>
          </h1>
          <p className="text-ink/60 font-body text-base leading-relaxed">
            Upload a photo, pick a style, get a headshot worth having on LinkedIn.
          </p>
        </div>

        <div className="w-full max-w-2xl flex flex-col gap-8">

          {/* Upload zone */}
          <section>
            <label className="block text-xs font-display font-semibold text-ink/50 uppercase tracking-widest mb-3">
              1 — Upload photo
            </label>
            <div
              className={`
                relative border-2 border-dashed rounded-xl transition-colors duration-200 cursor-pointer
                ${isDragging ? 'border-amber bg-amber/5' : 'border-ink/20 hover:border-ink/40 bg-cream-dark/40'}
                ${selectedFile ? 'border-ink/30' : ''}
              `}
              style={{transition: 'border-color 150ms var(--ease-out), background-color 150ms var(--ease-out)'}}
              onClick={() => fileInputRef.current?.click()}
              onDrop={onDrop}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              role="button"
              tabIndex={0}
              aria-label="Upload photo"
              onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={onFileChange}
                aria-label="Choose photo file"
              />

              {previewUrl ? (
                <div className="flex items-center gap-4 p-4">
                  <img
                    src={previewUrl}
                    alt="Uploaded photo preview"
                    className="w-20 h-20 object-cover rounded-lg shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-body font-medium text-ink text-sm truncate">{selectedFile?.name}</p>
                    <p className="text-ink/40 text-xs mt-0.5">Click to replace</p>
                  </div>
                  <button
                    className="ml-auto shrink-0 text-ink/30 hover:text-ink/60 transition-colors p-2 rounded-lg"
                    onClick={(e) => { e.stopPropagation(); reset() }}
                    aria-label="Remove photo"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                  <div className="w-12 h-12 bg-ink/8 rounded-xl flex items-center justify-center mb-4 text-2xl">
                    📷
                  </div>
                  <p className="font-body font-medium text-ink/70 text-sm">
                    Drop a photo here, or click to browse
                  </p>
                  <p className="text-ink/35 text-xs mt-1">JPG, PNG, WEBP</p>
                </div>
              )}
            </div>
          </section>

          {/* Style picker */}
          <section>
            <label className="block text-xs font-display font-semibold text-ink/50 uppercase tracking-widest mb-3">
              2 — Choose style
            </label>
            <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Choose avatar style">
              {STYLES.map((s) => (
                <button
                  key={s.id}
                  role="radio"
                  aria-checked={style === s.id}
                  onClick={() => setStyle(s.id)}
                  className={`
                    relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 text-center
                    transition-all duration-150 focus-visible:ring-2 focus-visible:ring-amber focus-visible:outline-none
                    active:scale-[0.98]
                    ${style === s.id
                      ? 'border-ink bg-ink text-cream'
                      : 'border-ink/15 bg-cream-dark/40 hover:border-ink/30 text-ink'
                    }
                  `}
                  style={{transition: 'all 150ms var(--ease-out)'}}
                >
                  <span className="text-xl" aria-hidden="true">{s.icon}</span>
                  <span className="font-display font-semibold text-sm">{s.label}</span>
                  <span className={`text-xs leading-snug ${style === s.id ? 'text-cream/60' : 'text-ink/45'}`}>
                    {s.desc}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Generate button */}
          <section>
            <label className="block text-xs font-display font-semibold text-ink/50 uppercase tracking-widest mb-3">
              3 — Generate
            </label>
            <button
              onClick={generate}
              disabled={!selectedFile || status === 'loading'}
              className={`
                w-full py-4 rounded-xl font-display font-semibold text-base
                transition-all duration-150 focus-visible:ring-2 focus-visible:ring-amber focus-visible:outline-none
                active:scale-[0.99]
                ${!selectedFile || status === 'loading'
                  ? 'bg-ink/20 text-ink/30 cursor-not-allowed'
                  : 'bg-ink text-cream hover:bg-ink-soft active:bg-ink'
                }
              `}
              style={{transition: 'all 150ms var(--ease-out)'}}
            >
              {status === 'loading' ? (
                <span className="flex items-center justify-center gap-2">
                  <LoadingSpinner />
                  Generating headshot…
                </span>
              ) : 'Generate headshot'}
            </button>

            {errorMsg && (
              <p className="mt-3 text-sm text-red-600 font-body" role="alert">
                {errorMsg}
              </p>
            )}
          </section>

          {/* Result */}
          {status === 'done' && resultUrl && (
            <section aria-live="polite">
              <label className="block text-xs font-display font-semibold text-ink/50 uppercase tracking-widest mb-3">
                Result
              </label>
              <div className="rounded-xl overflow-hidden border border-ink/10 bg-cream-dark/40">
                <img
                  src={resultUrl}
                  alt="Generated LinkedIn avatar"
                  className="w-full aspect-square object-cover"
                />
                <div className="p-4 flex gap-3">
                  <button
                    onClick={downloadResult}
                    className="flex-1 py-3 bg-amber text-ink font-display font-semibold text-sm rounded-lg
                      hover:bg-amber-light transition-colors duration-150 active:scale-[0.98]
                      focus-visible:ring-2 focus-visible:ring-amber focus-visible:outline-none"
                    style={{transition: 'all 150ms var(--ease-out)'}}
                  >
                    Download
                  </button>
                  <button
                    onClick={reset}
                    className="px-4 py-3 border border-ink/15 text-ink/60 font-display font-medium text-sm rounded-lg
                      hover:border-ink/30 hover:text-ink transition-colors duration-150 active:scale-[0.98]
                      focus-visible:ring-2 focus-visible:ring-amber focus-visible:outline-none"
                    style={{transition: 'all 150ms var(--ease-out)'}}
                  >
                    Start over
                  </button>
                </div>
              </div>
            </section>
          )}

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-cream-dark px-6 py-4 text-center">
        <p className="text-xs text-ink/30 font-body">Personal project — not affiliated with LinkedIn</p>
      </footer>
    </div>
  )
}

function LoadingSpinner() {
  return (
    <svg
      className="w-4 h-4 animate-spin"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  )
}
