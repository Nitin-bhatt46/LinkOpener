import React from "react";

interface ActionButtonsProps {
  onLaunch: () => void;
  disabled?: boolean;
  validUrlCount?: number;
  selectedBrowserName?: string;
  launchStatus?: { count: number, browserName: string } | null;
}

export const ActionButtons: React.FC<ActionButtonsProps> = ({ 
  onLaunch, 
  disabled = false,
  validUrlCount = 0,
  selectedBrowserName = "",
  launchStatus = null
}) => {
  return (
    <div className="action-buttons-section">
      <button
        type="button"
        className="btn-primary btn-launch"
        onClick={onLaunch}
        disabled={disabled}
      >
        Open All in Tabs
      </button>
      
      {launchStatus ? (
        <span className="status-line success">
          ✓ {launchStatus.count} tab{launchStatus.count !== 1 ? 's' : ''} opened in {launchStatus.browserName}
        </span>
      ) : (
        <span className="status-line">
          {validUrlCount} link{validUrlCount !== 1 ? 's' : ''} ready · {selectedBrowserName || "No browser"} selected
        </span>
      )}
    </div>
  );
};

