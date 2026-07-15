import React from 'react';
import './ResultsPanel.css';

interface ResultsPanelProps {
  result: any;
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({ result }) => {
  if (!result) {
    return (
      <div className="results-panel glass-panel">
        <div className="empty-state">
          <div className="empty-icon">💉</div>
          <h3>Ready to Test</h3>
          <p>Configure and start a SQLMap scan to detect SQL injection vulnerabilities</p>
        </div>
      </div>
    );
  }

  return (
    <div className="results-panel glass-panel">
      <div className="results-header">
          <h2 className="panel-title">WFuzz Results</h2>
        <div className="scan-info">
          <span className="info-item">
            <span className="info-label">Target:</span>
            <span className="info-value">{result.target}</span>
          </span>
          <span className="info-item">
            <span className="info-label">Requests:</span>
            <span className="info-value">{result.requests?.length || 0}</span>
          </span>
          {result.completedRequests && result.totalRequests && (
            <span className="info-item">
              <span className="info-label">Progress:</span>
              <span className="info-value">{result.completedRequests}/{result.totalRequests}</span>
            </span>
          )}
        </div>
      </div>

      <div className="results-content">
        {result.requests && result.requests.length > 0 ? (
          <div className="findings-list">
            {result.requests.map((request: any, index: number) => (
              <div key={index} className={`finding-card glass-card status-${request.statusCode}`}>
                <div className="finding-header">
                  <div className="finding-title">
                    <span className="finding-name">{request.word}</span>
                    <span className={`status-badge status-${request.statusCode}`}>{request.statusCode}</span>
                  </div>
                </div>
                <div className="finding-details">
                  <div className="detail-row">
                    <span className="detail-label">URL:</span>
                    <span className="detail-value">{request.url}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Method:</span>
                    <span className="detail-value">{request.method}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Response Size:</span>
                    <span className="detail-value">{request.responseSize} bytes</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Response Time:</span>
                    <span className="detail-value">{request.responseTime}ms</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">✅</div>
            <h3>No Requests Completed</h3>
            <p>The fuzzing process completed but no requests were made</p>
          </div>
        )}
      </div>
    </div>
  );
};

