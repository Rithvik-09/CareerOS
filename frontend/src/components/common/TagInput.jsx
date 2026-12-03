import { useState } from 'react';
import { Plus, X } from 'lucide-react';

/**
 * Reusable tag editor supporting custom entry and one-click suggested chips.
 */
export function TagInput({
  id,
  label,
  values,
  onChange,
  suggestions = [],
  placeholder = 'Type and press Enter',
  error,
  helperText,
}) {
  const [draft, setDraft] = useState('');

  const addTag = (rawValue) => {
    const trimmed = rawValue.trim();
    if (!trimmed) return;
    const exists = values.some((item) => item.toLowerCase() === trimmed.toLowerCase());
    if (!exists) {
      onChange([...values, trimmed]);
    }
    setDraft('');
  };

  const removeTag = (tagToRemove) => {
    onChange(values.filter((item) => item !== tagToRemove));
  };

  const toggleSuggestion = (suggestion) => {
    const exists = values.some((item) => item.toLowerCase() === suggestion.toLowerCase());
    if (exists) {
      onChange(values.filter((item) => item.toLowerCase() !== suggestion.toLowerCase()));
    } else {
      onChange([...values, suggestion]);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addTag(draft);
    }
  };

  return (
    <div className="form-field">
      <label className="form-label" htmlFor={id}>
        {label}
      </label>

      <div className="tag-input-row">
        <input
          id={id}
          type="text"
          className={`form-input ${error ? 'input-error' : ''}`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
        />
        <button
          type="button"
          className="btn"
          onClick={() => addTag(draft)}
          disabled={!draft.trim()}
        >
          <Plus size={14} />
          <span>Add</span>
        </button>
      </div>

      {values.length > 0 && (
        <div className="tag-list" aria-label={`Selected ${label}`}>
          {values.map((item) => (
            <span key={item} className="tag-chip tag-chip-selected">
              <span>{item}</span>
              <button
                type="button"
                className="tag-remove-btn"
                onClick={() => removeTag(item)}
                aria-label={`Remove ${item}`}
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="suggestion-block">
          <span className="suggestion-label">Quick add:</span>
          <div className="tag-list">
            {suggestions.map((suggestion) => {
              const active = values.some(
                (item) => item.toLowerCase() === suggestion.toLowerCase()
              );
              return (
                <button
                  key={suggestion}
                  type="button"
                  className={`tag-chip tag-chip-suggestion ${active ? 'active' : ''}`}
                  onClick={() => toggleSuggestion(suggestion)}
                >
                  {active ? `✓ ${suggestion}` : `+ ${suggestion}`}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {helperText && !error && <p className="field-helper">{helperText}</p>}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
