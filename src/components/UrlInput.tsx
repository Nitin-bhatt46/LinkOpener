import React, { useEffect, useRef } from "react";
import { Link2, X } from "lucide-react";

interface UrlInputProps {
  index: number;
  value: string;
  onChange: (val: string) => void;
  onRemove: () => void;
  shouldFocus: boolean;
  error: string | null;
  onBlur: () => void;
}

export const UrlInput: React.FC<UrlInputProps> = ({
  index,
  value,
  onChange,
  onRemove,
  shouldFocus,
  error,
  onBlur,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (shouldFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [shouldFocus]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      onBlur();
    }
  };

  return (
    <div className="url-input-wrapper">
      <div className={`url-input-row ${error ? "has-error" : ""}`}>
        <div className="url-number" aria-hidden="true">
          {(index + 1).toString().padStart(2, '0')}
        </div>
        
        <div className="url-icon" aria-hidden="true">
          <Link2 size={16} color="var(--accent-color)" />
        </div>
        
        <div className="url-input-container">
          <input
            ref={inputRef}
            type="text"
            className="url-text-input"
            placeholder="https://"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={onBlur}
            onKeyDown={handleKeyDown}
            aria-label={`URL Input ${index + 1}`}
            aria-invalid={!!error}
            aria-errormessage={error ? `error-${index}` : undefined}
          />
        </div>
        
        <button
          type="button"
          className="url-remove-btn"
          onClick={onRemove}
          aria-label={`Remove link ${index + 1}`}
          title="Remove link"
        >
          <X size={18} />
        </button>
      </div>
      
      {error && (
        <div id={`error-${index}`} className="error-message" role="alert">
          <span className="error-icon" aria-hidden="true">⚠</span> {error}
        </div>
      )}
    </div>
  );
};
