
import { useRef, useState, type ChangeEvent } from 'react'
import { examples } from '../content/examples' 
import './SourceEditor.css'

interface SourceEditorProps {
  source: string
  onSourceChange: (source: string) => void
}

export function SourceEditor({
  source,
  onSourceChange,
}: SourceEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  function handleSelection(event: ChangeEvent<HTMLSelectElement>) {
    const selection = event.currentTarget.value

    // Reset so the same option can be selected again.
    event.currentTarget.value = ''

    if (selection === 'file') {
      fileInputRef.current?.click()
      return
    }

    const example = examples.find(item => item.id === selection)

    if (example) {
      onSourceChange(example.source)
      setFileName(null)
      setError(null)
    }
  }

  async function handleFileSelected(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.currentTarget.files?.[0]

    // Allow selecting the same file again.
    event.currentTarget.value = ''

    if (!file) {
      return
    }

    try {
      const content = await file.text()

      onSourceChange(content)
      setFileName(file.name)
      setError(null)
    } catch {
      setError('Could not read the selected file.')
    }
  }

  return (
    <div className="source-editor">
      <div className="source-editor__toolbar">
        <span className="source-editor__filename">
          {fileName ?? 'Untitled program'}
        </span>

        <select
          aria-label="Load source code or example"
          value=""
          onChange={handleSelection}
        >
          <option value="">Load / Examples</option>
          <option value="file">Load file…</option>

          {examples.map(example => (
            <option key={example.id} value={example.id}>
              {example.name}
            </option>
          ))}
        </select>

        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.hs,.lazy"
          hidden
          onChange={handleFileSelected}
          aria-label="Select source file"
        />
      </div>

      <label htmlFor="source-code" className="source-editor__label">
        Source code
      </label>

      <textarea
        id="source-code"
        className="source-editor__textarea"
        value={source}
        onChange={event => {
          onSourceChange(event.target.value)
          setFileName(null)
        }}
        spellCheck={false}
        rows={12}
        placeholder="Write your program here..."
      />

      {error && (
        <p className="source-editor__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
