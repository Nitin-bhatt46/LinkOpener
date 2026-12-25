import React from "react";
import { UrlInput } from "./UrlInput";

interface UrlListProps {
  urls: string[];
  errors: (string | null)[];
  addedRowIndex: number;
  onUrlChange: (index: number, val: string) => void;
  onRemoveUrl: (index: number) => void;
  onAddUrl: () => void;
  onPasteLinks: () => void;
  onUrlBlur: (index: number) => void;
  onSaveGroup: () => void;
  onUpdateGroup: () => void;
  onClearAll: () => void;
  activeGroupName: string | null;
}

export const UrlList: React.FC<UrlListProps> = ({
  urls,
  errors,
  addedRowIndex,
  onUrlChange,
  onRemoveUrl,
  onAddUrl,
  onPasteLinks,
  onUrlBlur,
  onSaveGroup,
  onUpdateGroup,
  onClearAll,
  activeGroupName,
}) => {
  return (
    <div className="url-list-section">
      <div className="section-header">
        <label className="section-label">Links</label>
        <span className="section-subtitle">Add the pages you want to open.</span>
      </div>
      <div className="url-controls-row" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <button type="button" className="btn-secondary" onClick={onAddUrl}>
          + Add Link
        </button>
        <button type="button" className="btn-secondary" onClick={onPasteLinks}>
          Paste Multiple Links
        </button>
        {activeGroupName ? (
          <button type="button" className="btn-secondary group-highlight" onClick={onUpdateGroup}>
            Update '{activeGroupName}'
          </button>
        ) : (
          <button type="button" className="btn-secondary" onClick={onSaveGroup}>
            Save as Group
          </button>
        )}
        <button type="button" className="btn-secondary" onClick={onClearAll}>
          Clear All
        </button>
      </div>

      <div className="url-inputs-container">
        {urls.map((url, index) => (
          <UrlInput
            key={index}
            index={index}
            value={url}
            onChange={(val) => onUrlChange(index, val)}
            onRemove={() => onRemoveUrl(index)}
            shouldFocus={index === addedRowIndex}
            error={errors[index] || null}
            onBlur={() => onUrlBlur(index)}
          />
        ))}
      </div>
    </div>
  );
};
