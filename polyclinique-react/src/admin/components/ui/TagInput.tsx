import { useState, KeyboardEvent, useRef } from 'react';

/**
 * TagInput Component
 * Professional tag input with Enter key validation
 * Tags appear as chips above the input field
 */

interface TagInputProps {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  maxTags?: number;
  error?: string;
}

const TagInput = ({
  value = [],
  onChange,
  placeholder = 'Tapez un tag et appuyez sur Entrée...',
  className = '',
  disabled = false,
  maxTags = 20,
  error,
}: TagInputProps) => {
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    } else if (e.key === 'Backspace' && inputValue === '' && value.length > 0) {
      // Remove last tag when backspace is pressed on empty input
      removeTag(value.length - 1);
    }
  };

  const addTag = () => {
    const trimmedValue = inputValue.trim().toLowerCase();
    
    if (!trimmedValue) return;
    
    // Check if tag already exists
    if (value.includes(trimmedValue)) {
      setInputValue('');
      return;
    }
    
    // Check max tags limit
    if (value.length >= maxTags) {
      return;
    }

    onChange([...value, trimmedValue]);
    setInputValue('');
  };

  const removeTag = (indexToRemove: number) => {
    if (disabled) return;
    onChange(value.filter((_, index) => index !== indexToRemove));
  };

  const handleContainerClick = () => {
    inputRef.current?.focus();
  };

  return (
    <div className={className}>
      {/* Tags Display */}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {value.map((tag, index) => (
            <span
              key={index}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-secondary/10 text-secondary rounded-full text-sm font-medium group"
            >
              <span>#{tag}</span>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => removeTag(index)}
                  className="w-4 h-4 rounded-full flex items-center justify-center hover:bg-secondary/20 transition-colors"
                  aria-label={`Supprimer le tag ${tag}`}
                >
                  <i className="bi bi-x text-xs"></i>
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      {/* Input Field */}
      <div
        onClick={handleContainerClick}
        className={`flex items-center gap-2 px-4 py-3 border rounded-xl bg-white dark:bg-gray-800 cursor-text transition-colors ${
          error 
            ? 'border-red-500' 
            : 'border-gray-300 dark:border-gray-600 focus-within:border-secondary focus-within:ring-2 focus-within:ring-secondary/20'
        } ${disabled ? 'bg-gray-50 dark:bg-gray-800/50 cursor-not-allowed' : ''}`}
      >
        <i className="bi bi-tag text-gray-400"></i>
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={value.length >= maxTags ? `Maximum ${maxTags} tags atteint` : placeholder}
          disabled={disabled || value.length >= maxTags}
          className="flex-1 bg-transparent border-none outline-none text-gray-900 dark:text-white placeholder-gray-400 disabled:cursor-not-allowed"
        />
        {inputValue && (
          <span className="text-xs text-gray-400">
            Appuyez sur Entrée
          </span>
        )}
      </div>

      {/* Helper text */}
      <div className="flex justify-between mt-2">
        {error ? (
          <p className="text-sm text-red-500">
            <i className="bi bi-exclamation-circle mr-1"></i>
            {error}
          </p>
        ) : (
          <p className="text-xs text-gray-500">
            Tapez un tag et appuyez sur Entrée pour l'ajouter
          </p>
        )}
        <span className="text-xs text-gray-400">
          {value.length}/{maxTags} tags
        </span>
      </div>
    </div>
  );
};

export default TagInput;
