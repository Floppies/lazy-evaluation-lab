import { useRef, useState, type ChangeEvent } from 'react'
import { examples, type ExampleId } from '../content/examples'
import { useI18n } from '../i18n'
import './SourceEditor.css'

export type SourceName =
  | { kind: 'untitled' }
  | { kind: 'example'; id: ExampleId }
  | { kind: 'custom'; value: string }

interface SourceEditorProps {
  source: string
  onSourceChange: (source: string) => void
  name: SourceName
  onNameChange: (name: SourceName) => void
}

export function SourceEditor({
  source,
  onSourceChange,
  name,
  onNameChange,
}: SourceEditorProps) {
  const { messages } = useI18n()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [fileError, setFileError] = useState(false)

  const displayName =
    name.kind === 'untitled'
      ? messages.editor.untitled
      : name.kind === 'example'
        ? messages.examples[name.id]
        : name.value

  function handleSelection(event: ChangeEvent<HTMLSelectElement>) {
    const selection = event.currentTarget.value
    event.currentTarget.value = ''

    if (selection === 'file') {
      fileInputRef.current?.click()
      return
    }

    const example = examples.find(item => item.id === selection)

    if (example) {
      onSourceChange(example.source)
      onNameChange({ kind: 'example', id: example.id })
      setFileError(false)
    }
  }

  async function handleFileSelected(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''

    if (!file) return

    try {
      const content = await file.text()

      onSourceChange(content)
      onNameChange({ kind: 'custom', value: file.name })
      setFileError(false)
    } catch {
      setFileError(true)
    }
  }

  return (
    <div className="source-editor">
      <div className="source-editor__toolbar">
        <input
          type="text"
          className="source-editor__filename"
          aria-label={messages.editor.programName}
          value={displayName}
          onChange={event =>
            onNameChange({
              kind: 'custom',
              value: event.target.value,
            })
          }
          onBlur={() => {
            if (name.kind === 'custom' && !name.value.trim()) {
              onNameChange({ kind: 'untitled' })
            }
          }}
        />

        <select
          aria-label={messages.editor.loadMenu}
          value=""
          onChange={handleSelection}
        >
          <option value="">{messages.editor.loadMenu}</option>
          <option value="file">{messages.editor.loadFile}</option>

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
          aria-label={messages.editor.loadFile}
        />
      </div>

      <label htmlFor="source-code" className="source-editor__label">
        {messages.editor.sourceCode}
      </label>

      <textarea
        id="source-code"
        className="source-editor__textarea"
        value={source}
        onChange={event => onSourceChange(event.target.value)}
        spellCheck={false}
        rows={12}
        placeholder={messages.editor.placeholder}
      />

      {fileError && (
        <p className="source-editor__error" role="alert">
          {messages.editor.fileError}
        </p>
      )}
    </div>
  )
}
