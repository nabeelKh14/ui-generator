'use client';

import React from 'react';
import type { ChangeDiff } from '../../types/scene-editor';

interface DiffModalProps {
  diff: ChangeDiff;
  onAccept: () => void;
  onReject: () => void;
}

export const DiffModal: React.FC<DiffModalProps> = ({
  diff,
  onAccept,
  onReject,
}) => {
  const formatValue = (value: unknown): string => {
    if (value === null || value === undefined) return '—';
    if (typeof value === 'object') {
      if (Array.isArray(value)) {
        return `${value.length} items`;
      }
      return JSON.stringify(value, null, 2).slice(0, 100) + (JSON.stringify(value).length > 100 ? '...' : '');
    }
    return String(value);
  };

  const formatFieldName = (field: string): string => {
    return field
      .replace(/_/g, ' ')
      .replace(/([A-Z])/g, ' $1')
      .replace(/\./g, ' > ')
      .trim()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  return (
    <div className="diff-modal-overlay">
      <div className="diff-modal">
        <div className="modal-header">
          <div className="header-icon">✨</div>
          <div className="header-text">
            <h3>AI Suggestion Preview</h3>
            <p>Review the changes before applying</p>
          </div>
          <button className="close-btn" onClick={onReject}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="modal-content">
          {diff.fields.length === 0 ? (
            <div className="no-changes">
              <p>No significant changes detected</p>
            </div>
          ) : (
            <div className="diff-list">
              {diff.fields.map((field, index) => (
                <div key={index} className="diff-item">
                  <div className="diff-label">
                    {formatFieldName(field.label || field.field)}
                  </div>
                  <div className="diff-values">
                    <div className="old-value">
                      <span className="value-label">Before</span>
                      <code>{formatValue(field.oldValue)}</code>
                    </div>
                    <div className="arrow">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12,5 19,12 12,19" />
                      </svg>
                    </div>
                    <div className="new-value">
                      <span className="value-label">After</span>
                      <code>{formatValue(field.newValue)}</code>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="reject-btn" onClick={onReject}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
            Reject Changes
          </button>
          <button className="accept-btn" onClick={onAccept}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="20,6 9,17 4,12" />
            </svg>
            Accept Changes
          </button>
        </div>
      </div>

      <style jsx>{`
        .diff-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(4px);
        }

        .diff-modal {
          width: 600px;
          max-height: 80vh;
          background: #141418;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        }

        .modal-header {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 20px 24px;
          background: rgba(59, 130, 246, 0.05);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .header-icon {
          font-size: 32px;
        }

        .header-text {
          flex: 1;
        }

        .header-text h3 {
          margin: 0 0 4px 0;
          font-size: 18px;
          font-weight: 600;
        }

        .header-text p {
          margin: 0;
          font-size: 13px;
          color: #8e8e93;
        }

        .close-btn {
          background: none;
          border: none;
          color: #8e8e93;
          cursor: pointer;
          padding: 8px;
          border-radius: 8px;
        }

        .close-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #fafafa;
        }

        .modal-content {
          padding: 24px;
          max-height: 400px;
          overflow-y: auto;
        }

        .no-changes {
          text-align: center;
          padding: 40px;
          color: #8e8e93;
        }

        .diff-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .diff-item {
          background: rgba(0, 0, 0, 0.2);
          border-radius: 12px;
          padding: 16px;
        }

        .diff-label {
          font-size: 12px;
          font-weight: 600;
          color: #a1a1aa;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 12px;
        }

        .diff-values {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .old-value,
        .new-value {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .value-label {
          font-size: 10px;
          color: #8e8e93;
          text-transform: uppercase;
        }

        .old-value code {
          padding: 10px 12px;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: 6px;
          font-size: 12px;
          color: #f87171;
          font-family: 'Monaco', 'Menlo', monospace;
          word-break: break-all;
        }

        .new-value code {
          padding: 10px 12px;
          background: rgba(34, 197, 94, 0.1);
          border: 1px solid rgba(34, 197, 94, 0.2);
          border-radius: 6px;
          font-size: 12px;
          color: #4ade80;
          font-family: 'Monaco', 'Menlo', monospace;
          word-break: break-all;
        }

        .arrow {
          color: #8e8e93;
          flex-shrink: 0;
        }

        .modal-footer {
          display: flex;
          gap: 12px;
          padding: 16px 24px;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
        }

        .reject-btn,
        .accept-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px 20px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .reject-btn {
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: #fafafa;
        }

        .reject-btn:hover {
          background: rgba(239, 68, 68, 0.1);
          border-color: rgba(239, 68, 68, 0.3);
        }

        .accept-btn {
          background: #22c55e;
          border: none;
          color: #fff;
        }

        .accept-btn:hover {
          background: #16a34a;
        }
      `}</style>
    </div>
  );
};
