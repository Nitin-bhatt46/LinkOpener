import React from "react";

interface ActionButtonsProps {
  onLaunch: () => void;
  disabled?: boolean;
  validUrlCount?: number;
  launchStatus?: { count: number, browserName: string } | null;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({ 
  onLaunch, 
  disabled = false,
  validUrlCount = 0,
  launchStatus = null
}) => {
  return (
    <div className="action-buttons-section" style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end' }}>
      <button
        type="button"
        className="btn-primary btn-launch"
        onClick={onLaunch}
        disabled={disabled}
      >
        Launch URLs
      </button>

      {launchStatus ? (
        <span className="status-line success" style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
          ✓ {launchStatus.count} tab{launchStatus.count !== 1 ? 's' : ''} opened in {launchStatus.browserName}
        </span>
      ) : (
        <span className="status-line" style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
          {validUrlCount} link{validUrlCount !== 1 ? 's' : ''} ready
        </span>
      )}
    </div>
  );
};

