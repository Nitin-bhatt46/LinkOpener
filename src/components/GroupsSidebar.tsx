import React, { useState } from "react";
import { UrlGroup } from "../types";

interface GroupsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  groups: UrlGroup[];
  activeGroupId: string | null;
  onLoadGroup: (group: UrlGroup) => void;
  onLaunchGroup: (group: UrlGroup) => void;
  onDeleteGroup: (groupId: string) => void;
  onRenameGroup: (groupId: string, newName: string) => void;
}

export const GroupsSidebar: React.FC<GroupsSidebarProps> = ({
  isOpen,
  onClose,
  groups,
  activeGroupId,
  onLoadGroup,
  onLaunchGroup,
  onDeleteGroup,
  onRenameGroup,
}) => {
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState<string>("");

  if (!isOpen) return null;

  const handleRenameStart = (group: UrlGroup) => {
    setEditingGroupId(group.id);
    setEditingName(group.name);
  };

  const handleRenameSave = () => {
    if (editingGroupId && editingName.trim()) {
      onRenameGroup(editingGroupId, editingName.trim());
    }
    setEditingGroupId(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleRenameSave();
    } else if (e.key === "Escape") {
      setEditingGroupId(null);
    }
  };

  return (
    <div className="groups-sidebar-overlay" onClick={onClose}>
      <div className="groups-sidebar" onClick={(e) => e.stopPropagation()}>
        <div className="sidebar-header">
          <h2>Saved Groups</h2>
          <button className="sidebar-close-btn" onClick={onClose} aria-label="Close Sidebar">×</button>
        </div>
        
        <div className="sidebar-content">
          {groups.length === 0 ? (
            <div className="empty-groups-message">
              <p>No saved groups yet.</p>
              <p>Add URLs to the main launcher and click "Save as Group".</p>
            </div>
          ) : (
            <ul className="groups-list">
              {groups.map(group => (
                <li key={group.id} className={`group-item ${activeGroupId === group.id ? 'active' : ''}`}>
                  <div className="group-item-header">
                    {editingGroupId === group.id ? (
                      <input 
                        type="text"
                        className="group-name-input"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onBlur={handleRenameSave}
                        onKeyDown={handleKeyDown}
                        autoFocus
                      />
                    ) : (
                      <h3 className="group-name" onClick={() => handleRenameStart(group)}>
                        {group.name} <span className="edit-icon">✎</span>
                      </h3>
                    )}
                    <span className="group-count">{group.urls.length} URLs</span>
                  </div>
                  
                  <div className="group-item-actions">
                    <button className="btn-secondary group-action-btn" onClick={() => onLoadGroup(group)}>
                      Load
                    </button>
                    <button className="btn-secondary group-action-btn" onClick={() => onLaunchGroup(group)}>
                      Launch
                    </button>
                    <button className="btn-secondary group-action-btn danger" onClick={() => onDeleteGroup(group.id)}>
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
