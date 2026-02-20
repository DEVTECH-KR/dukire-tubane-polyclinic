import { useState, useRef, useCallback, useEffect } from 'react';
import { sanitizeHtml, sanitizeUrl } from '../../../utils/sanitize';
import { validateUrl } from '../../../utils/validation';

/**
 * RichTextEditor Component
 * Professional WYSIWYG editor for rich content editing
 * Uses contentEditable with execCommand for formatting
 * XSS-safe: All HTML content is sanitized using DOMPurify
 * Backend-ready: outputs clean, sanitized HTML
 */

interface RichTextEditorProps {
  value?: string;
  onChange?: (html: string) => void;
  placeholder?: string;
  minHeight?: string;
  className?: string;
  disabled?: boolean;
  error?: string;
}

type FormatCommand = 
  | 'bold' | 'italic' | 'underline' | 'strikeThrough'
  | 'justifyLeft' | 'justifyCenter' | 'justifyRight'
  | 'insertUnorderedList' | 'insertOrderedList'
  | 'formatBlock' | 'createLink' | 'unlink' | 'removeFormat';

const RichTextEditor = ({
  value = '',
  onChange,
  placeholder = 'Commencez à écrire...',
  minHeight = '300px',
  className = '',
  disabled = false,
  error,
}: RichTextEditorProps) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<'edit' | 'preview' | 'html'>('edit');
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');
  const [linkError, setLinkError] = useState('');
  
  // Track if the editor is currently focused to prevent external updates from overwriting user input
  const isFocusedRef = useRef(false);
  // Track the last value we set internally (from user input)
  const lastInternalValueRef = useRef<string | null>(null);
  // Track if the change came from internal input
  const isInternalChangeRef = useRef(false);
  // Track the previous view mode to detect when switching back to edit
  const prevViewModeRef = useRef(viewMode);

  // Initialize/update content with sanitized HTML
  // Also re-initialize when switching back to edit mode from preview/html
  useEffect(() => {
    // Only run when in edit mode and editor ref is available
    if (viewMode !== 'edit' || !editorRef.current) {
      prevViewModeRef.current = viewMode;
      return;
    }

    // Check if we just switched back to edit mode from another mode
    const justSwitchedToEdit = prevViewModeRef.current !== 'edit';
    prevViewModeRef.current = viewMode;

    // If we just switched to edit mode, always re-populate the editor
    // because the contentEditable div was destroyed and recreated
    if (justSwitchedToEdit) {
      const sanitizedValue = sanitizeHtml(value);
      editorRef.current.innerHTML = sanitizedValue;
      updateCounts();
      return;
    }

    // Skip update if editor is focused (user is actively typing)
    if (isFocusedRef.current) {
      return;
    }

    // Skip update if this change came from internal input (user just typed)
    if (isInternalChangeRef.current) {
      isInternalChangeRef.current = false;
      return;
    }
    
    // Skip if the value matches what we last set internally
    if (value === lastInternalValueRef.current) {
      return;
    }

    // Update the editor content
    const sanitizedValue = sanitizeHtml(value);
    editorRef.current.innerHTML = sanitizedValue;
    updateCounts();
  }, [value, viewMode]);

  const updateCounts = () => {
    if (editorRef.current) {
      const text = editorRef.current.innerText || '';
      setWordCount(text.split(/\s+/).filter(w => w.length > 0).length);
      setCharCount(text.length);
    }
  };

  const handleInput = () => {
    if (editorRef.current && onChange) {
      // Sanitize output before sending to parent
      const sanitizedContent = sanitizeHtml(editorRef.current.innerHTML);
      // Mark this as an internal change to prevent the useEffect from resetting content
      isInternalChangeRef.current = true;
      lastInternalValueRef.current = sanitizedContent;
      onChange(sanitizedContent);
      updateCounts();
    }
  };

  const execCommand = useCallback((command: FormatCommand, commandValue?: string) => {
    document.execCommand(command, false, commandValue);
    editorRef.current?.focus();
    handleInput();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFormat = (command: FormatCommand, commandValue?: string) => {
    if (disabled) return;
    execCommand(command, commandValue);
  };

  const handleHeading = (level: string) => {
    if (disabled) return;
    execCommand('formatBlock', level);
  };

  const handleLink = () => {
    if (disabled) return;
    const selection = window.getSelection();
    if (selection && selection.toString()) {
      setLinkText(selection.toString());
    }
    setLinkError('');
    setShowLinkModal(true);
  };

  const insertLink = () => {
    // Validate URL
    const validation = validateUrl(linkUrl, true);
    if (!validation.isValid) {
      setLinkError(validation.message || 'URL invalide');
      return;
    }

    // Sanitize URL to prevent XSS
    const safeUrl = sanitizeUrl(linkUrl);
    if (!safeUrl) {
      setLinkError('URL non autorisée pour des raisons de sécurité');
      return;
    }

    if (linkText) {
      // Sanitize link text to prevent XSS
      const safeText = linkText.replace(/[<>]/g, '');
      document.execCommand('insertHTML', false, 
        `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="text-secondary hover:underline">${safeText}</a>`
      );
    } else {
      execCommand('createLink', safeUrl);
    }
    
    handleInput();
    setShowLinkModal(false);
    setLinkUrl('');
    setLinkText('');
    setLinkError('');
  };

  const isActive = (command: string): boolean => {
    try {
      return document.queryCommandState(command);
    } catch {
      return false;
    }
  };

  const toolbarButtons = [
    // Text style
    { icon: 'bi-type-bold', command: 'bold' as FormatCommand, title: 'Gras (Ctrl+B)' },
    { icon: 'bi-type-italic', command: 'italic' as FormatCommand, title: 'Italique (Ctrl+I)' },
    { icon: 'bi-type-underline', command: 'underline' as FormatCommand, title: 'Souligné (Ctrl+U)' },
    { icon: 'bi-type-strikethrough', command: 'strikeThrough' as FormatCommand, title: 'Barré' },
    { type: 'separator' },
    // Alignment
    { icon: 'bi-text-left', command: 'justifyLeft' as FormatCommand, title: 'Aligner à gauche' },
    { icon: 'bi-text-center', command: 'justifyCenter' as FormatCommand, title: 'Centrer' },
    { icon: 'bi-text-right', command: 'justifyRight' as FormatCommand, title: 'Aligner à droite' },
    { type: 'separator' },
    // Lists
    { icon: 'bi-list-ul', command: 'insertUnorderedList' as FormatCommand, title: 'Liste à puces' },
    { icon: 'bi-list-ol', command: 'insertOrderedList' as FormatCommand, title: 'Liste numérotée' },
    { type: 'separator' },
    // Link
    { icon: 'bi-link-45deg', action: handleLink, title: 'Insérer un lien' },
    { icon: 'bi-link', command: 'unlink' as FormatCommand, title: 'Supprimer le lien' },
    { type: 'separator' },
    // Clear
    { icon: 'bi-eraser', command: 'removeFormat' as FormatCommand, title: 'Effacer le formatage' },
  ];

  return (
    <div className={`border border-gray-300 dark:border-gray-600 rounded-xl overflow-hidden bg-white dark:bg-gray-900 ${className} ${error ? 'border-red-500' : ''}`}>
      {/* Toolbar */}
      <div className="border-b border-gray-200 dark:border-gray-700 p-2 bg-gray-50 dark:bg-gray-800 flex flex-wrap items-center gap-1">
        {/* Headings Dropdown */}
        <select
          onChange={(e) => handleHeading(e.target.value)}
          disabled={disabled}
          className="px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-secondary/50"
          defaultValue=""
          aria-label="Format de texte"
        >
          <option value="" disabled>Format</option>
          <option value="p">Paragraphe</option>
          <option value="h1">Titre 1</option>
          <option value="h2">Titre 2</option>
          <option value="h3">Titre 3</option>
          <option value="h4">Titre 4</option>
          <option value="blockquote">Citation</option>
        </select>

        <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1" aria-hidden="true"></div>

        {/* Format Buttons */}
        {toolbarButtons.map((btn, index) => {
          if (btn.type === 'separator') {
            return <div key={index} className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1" aria-hidden="true"></div>;
          }
          
          return (
            <button
              key={index}
              type="button"
              onClick={() => btn.action ? btn.action() : btn.command && handleFormat(btn.command)}
              disabled={disabled}
              title={btn.title}
              aria-label={btn.title}
              aria-pressed={btn.command ? isActive(btn.command) : undefined}
              className={`p-2 rounded-lg transition-colors ${
                btn.command && isActive(btn.command)
                  ? 'bg-secondary text-white'
                  : 'hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <i className={`bi ${btn.icon}`} aria-hidden="true"></i>
            </button>
          );
        })}

        {/* View Mode Tabs */}
        <div className="ml-auto flex items-center gap-1 border-l border-gray-300 dark:border-gray-600 pl-2" role="tablist">
          <button
            type="button"
            onClick={() => setViewMode('edit')}
            role="tab"
            aria-selected={viewMode === 'edit'}
            aria-controls="editor-content"
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              viewMode === 'edit'
                ? 'bg-secondary text-white'
                : 'hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            <i className="bi bi-pencil mr-1" aria-hidden="true"></i>
            Édition
          </button>
          <button
            type="button"
            onClick={() => setViewMode('preview')}
            role="tab"
            aria-selected={viewMode === 'preview'}
            aria-controls="editor-content"
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              viewMode === 'preview'
                ? 'bg-secondary text-white'
                : 'hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            <i className="bi bi-eye mr-1" aria-hidden="true"></i>
            Aperçu
          </button>
          <button
            type="button"
            onClick={() => setViewMode('html')}
            role="tab"
            aria-selected={viewMode === 'html'}
            aria-controls="editor-content"
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              viewMode === 'html'
                ? 'bg-secondary text-white'
                : 'hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            <i className="bi bi-code-slash mr-1" aria-hidden="true"></i>
            HTML
          </button>
        </div>
      </div>

      {/* Editor Content */}
      <div id="editor-content" role="tabpanel">
        {viewMode === 'edit' && (
          <div
            ref={editorRef}
            contentEditable={!disabled}
            onInput={handleInput}
            onPaste={handleInput}
            onFocus={() => { isFocusedRef.current = true; }}
            onBlur={() => { isFocusedRef.current = false; }}
            data-placeholder={placeholder}
            role="textbox"
            aria-multiline="true"
            aria-label="Éditeur de contenu"
            aria-placeholder={placeholder}
            className={`p-4 focus:outline-none overflow-y-auto prose prose-sm max-w-none dark:prose-invert
              [&:empty]:before:content-[attr(data-placeholder)] [&:empty]:before:text-gray-400 [&:empty]:before:pointer-events-none
              ${disabled ? 'bg-gray-50 dark:bg-gray-800/50 cursor-not-allowed' : ''}`}
            style={{ minHeight }}
          />
        )}

        {viewMode === 'preview' && (
          <div
            className="p-4 prose prose-sm max-w-none dark:prose-invert overflow-y-auto"
            style={{ minHeight }}
            // Safe to use dangerouslySetInnerHTML because content is sanitized
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(value) }}
          />
        )}

        {viewMode === 'html' && (
          <pre
            className="p-4 bg-gray-50 dark:bg-gray-800/50 overflow-auto text-xs font-mono text-gray-700 dark:text-gray-300"
            style={{ minHeight }}
          >
            <code>{value}</code>
          </pre>
        )}
      </div>

      {/* Footer with stats */}
      <div className="border-t border-gray-200 dark:border-gray-700 px-4 py-2 bg-gray-50 dark:bg-gray-800 flex justify-between items-center text-xs text-gray-500">
        <span>{wordCount} mots • {charCount} caractères</span>
        <span>Mode: {viewMode === 'edit' ? 'Édition' : viewMode === 'preview' ? 'Aperçu' : 'HTML'}</span>
      </div>

      {/* Link Modal */}
      {showLinkModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="link-modal-title"
        >
          <div className="bg-white dark:bg-gray-900 rounded-xl shadow-xl p-6 w-full max-w-md">
            <h3 id="link-modal-title" className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
              Insérer un lien
            </h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="link-url" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  URL *
                </label>
                <input
                  id="link-url"
                  type="url"
                  value={linkUrl}
                  onChange={(e) => {
                    setLinkUrl(e.target.value);
                    setLinkError('');
                  }}
                  placeholder="https://..."
                  className={`w-full px-4 py-2 border rounded-lg bg-white dark:bg-gray-800 ${
                    linkError ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                  }`}
                  autoFocus
                  aria-invalid={!!linkError}
                  aria-describedby={linkError ? 'link-error' : undefined}
                />
                {linkError && (
                  <p id="link-error" className="mt-1 text-sm text-red-500">
                    <i className="bi bi-exclamation-circle mr-1" aria-hidden="true"></i>
                    {linkError}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="link-text" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Texte (optionnel)
                </label>
                <input
                  id="link-text"
                  type="text"
                  value={linkText}
                  onChange={(e) => setLinkText(e.target.value)}
                  placeholder="Texte du lien"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
                  maxLength={200}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={() => {
                  setShowLinkModal(false);
                  setLinkUrl('');
                  setLinkText('');
                  setLinkError('');
                }}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={insertLink}
                className="px-4 py-2 bg-secondary text-white rounded-lg hover:bg-secondary/90"
              >
                Insérer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <p className="px-4 py-2 text-sm text-red-500 bg-red-50 dark:bg-red-900/20" role="alert">
          <i className="bi bi-exclamation-circle mr-1" aria-hidden="true"></i>
          {error}
        </p>
      )}
    </div>
  );
};

export default RichTextEditor;
