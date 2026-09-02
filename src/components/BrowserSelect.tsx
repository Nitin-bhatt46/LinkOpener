import React, { useState, useRef, useEffect } from "react";
import { Compass, Check, ChevronDown, Globe } from "lucide-react";

export interface Browser {
  id: string;
  name: string;
  executable_path: string;
}

interface BrowserSelectProps {
  browsers: Browser[];
  selectedBrowser: string;
  onChange: (browser: string) => void;
  isLoading?: boolean;
}

// Brand-colored fallback SVGs using Lucide for safety, styled with appropriate colors
const getBrowserIcon = (id: string) => {
  switch (id.toLowerCase()) {
    case "chrome":
      return <Globe color="#4285F4" size={18} />;
    case "edge":
      return <Compass color="#0078D7" size={18} />;
    case "brave":
      return <Globe color="#FF4F00" size={18} />;
    case "firefox":
      return <Globe color="#FF7139" size={18} />;
    case "opera":
      return <Globe color="#FF1B2D" size={18} />;
    default:
      return <Globe color="#94a3b8" size={18} />;
  }
};

export const BrowserSelect: React.FC<BrowserSelectProps> = ({
  browsers,
  selectedBrowser,
  onChange,
  isLoading = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const isDisabled = isLoading || browsers.length === 0;

  const selectedBrowserObj = browsers.find((b) => b.id === selectedBrowser);

  // Close on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen]);

  return (
    <div className="browser-select-section">
      <label className="section-label" id="browser-label">
        Browser
      </label>
      
      <div 
        className="custom-dropdown-container" 
        ref={dropdownRef}
      >
        <button
          type="button"
          className={`custom-dropdown-trigger ${isDisabled ? 'disabled' : ''}`}
          onClick={() => !isDisabled && setIsOpen(!isOpen)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-labelledby="browser-label"
          disabled={isDisabled}
        >
          {isLoading ? (
            <span className="dropdown-trigger-text">Detecting installed browsers...</span>
          ) : isDisabled ? (
            <span className="dropdown-trigger-text">No Supported Browsers Detected</span>
          ) : (
            <div className="dropdown-selected-content">
              <span className="browser-icon" aria-hidden="true">
                {getBrowserIcon(selectedBrowserObj?.id || "")}
              </span>
              <span className="browser-name-text">
                {selectedBrowserObj?.name || "Select Browser"}
                <span className="browser-ready-state">— Installed · Ready</span>
              </span>
            </div>
          )}
          <ChevronDown className="dropdown-arrow-icon" size={16} />
        </button>

        {isOpen && !isDisabled && (
          <ul 
            className="custom-dropdown-list" 
            role="listbox" 
            aria-labelledby="browser-label"
          >
            {browsers.map((b) => (
              <li
                key={b.id}
                role="option"
                aria-selected={b.id === selectedBrowser}
                className={`custom-dropdown-item ${b.id === selectedBrowser ? 'selected' : ''}`}
                onClick={() => {
                  onChange(b.id);
                  setIsOpen(false);
                }}
              >
                <span className="browser-icon" aria-hidden="true">
                  {getBrowserIcon(b.id)}
                </span>
                <div className="browser-item-text">
                  <span className="browser-name">{b.name}</span>
                  <span className="browser-status">Installed · Ready</span>
                </div>
                {b.id === selectedBrowser && (
                  <Check className="browser-check-icon" size={16} color="var(--accent-color)" />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
