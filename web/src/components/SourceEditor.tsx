
import { useRef, useState, type ChangeEvent } from 'react'
import { examples } from '../content/examples' 
import './SourceEditor.css'
import { useI18n } from '../i18n'

interface SourceEditorProps {
  source: string
  onSourceChange: (source: string) => void
}

export function SourceEditor({
  source,
  onSourceChange,
}: SourceEditorProps) {
  const { messages } = useI18n()
  const labels = messages.editor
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
      setError(labels.fileError)
    }
  }

  return (
    <div className="source-editor">
      <div className="source-editor__toolbar">
        <span className="source-editor__filename">
          {fileName ?? labels.untitled}
        </span>

        <select
          aria-label={labels.select}
          value=""
          onChange={handleSelection}
        >
          <option value="">{labels.loadMenu}</option>
          <option value="file">{labels.loadFile}</option>

          {examples.map(example => (
            <option key={example.id} value={example.id}>
              {messages.examples[example.id]}
            </option>
          ))}
        </select>

        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.hs,.lazy"
          hidden
          onChange={handleFileSelected}
          aria-label={labels.selectFile}
        />
      </div>

      <label htmlFor="source-code" className="source-editor__label">
        {labels.sourceCode}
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
        placeholder={labels.placeholder}
      />

      {error && (
        <p className="source-editor__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
