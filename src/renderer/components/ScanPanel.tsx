import React, { useState } from 'react';
import './ScanPanel.css';

interface ScanPanelProps {
  onFuzzStart: (options: any) => void;
  onFuzzStop: () => void;
  isScanning: boolean;
  progress: number;
}

export const ScanPanel: React.FC<ScanPanelProps> = ({ onFuzzStart, onFuzzStop, isScanning, progress }) => {
  const [url, setUrl] = useState('http://example.com/FUZZ');
  const [wordlist, setWordlist] = useState('admin\nlogin\ntest\nindex\napi');
  const [method, setMethod] = useState('GET');
  const [threads, setThreads] = useState(10);
  const [delay, setDelay] = useState(0);
  const [timeout, setTimeout] = useState(5);
  const [followRedirects, setFollowRedirects] = useState(true);
  const [hideCodes, setHideCodes] = useState('');
  const [showCodes, setShowCodes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isScanning) {
      onFuzzStop();
    } else {
      onFuzzStart({
        url,
        wordlist,
        method,
        threads,
        delay,
        timeout,
        followRedirects,
        hideCodes: hideCodes || undefined,
        showCodes: showCodes || undefined
      });
    }
  };

  return (
    <div className="scan-panel glass-panel">
      <h2 className="panel-title">WFuzz Configuration</h2>
      <form onSubmit={handleSubmit} className="scan-form">
        <div className="form-group">
          <label className="form-label">Target URL (use FUZZ placeholder)</label>
          <input type="text" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="http://example.com/FUZZ" className="glass-input neon-input" disabled={isScanning} />
        </div>
        <div className="form-group">
          <label className="form-label">Wordlist (one per line)</label>
          <textarea value={wordlist} onChange={(e) => setWordlist(e.target.value)} placeholder="admin\nlogin\ntest" className="glass-input neon-input" rows={5} disabled={isScanning} />
        </div>
        <div className="form-group">
          <label className="form-label">Method</label>
          <select value={method} onChange={(e) => setMethod(e.target.value)} className="glass-input neon-input" disabled={isScanning}>
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
            <option value="HEAD">HEAD</option>
            <option value="OPTIONS">OPTIONS</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Threads: {threads}</label>
          <input type="range" min="1" max="50" value={threads} onChange={(e) => setThreads(parseInt(e.target.value))} className="neon-slider" disabled={isScanning} />
        </div>
        <div className="form-group">
          <label className="form-label">Delay: {delay}s</label>
          <input type="range" min="0" max="10" step="0.1" value={delay} onChange={(e) => setDelay(parseFloat(e.target.value))} className="neon-slider" disabled={isScanning} />
        </div>
        <div className="form-group">
          <label className="form-label">Timeout: {timeout}s</label>
          <input type="range" min="1" max="30" value={timeout} onChange={(e) => setTimeout(parseInt(e.target.value))} className="neon-slider" disabled={isScanning} />
        </div>
        <div className="form-group">
          <label className="form-label">Hide Status Codes</label>
          <input type="text" value={hideCodes} onChange={(e) => setHideCodes(e.target.value)} placeholder="404,403" className="glass-input neon-input" disabled={isScanning} />
        </div>
        <div className="form-group">
          <label className="form-label">Show Status Codes</label>
          <input type="text" value={showCodes} onChange={(e) => setShowCodes(e.target.value)} placeholder="200,301" className="glass-input neon-input" disabled={isScanning} />
        </div>
        <div className="form-group checkbox-group">
          <label className="checkbox-label">
            <input type="checkbox" checked={followRedirects} onChange={(e) => setFollowRedirects(e.target.checked)} disabled={isScanning} className="neon-checkbox" />
            <span>Follow Redirects</span>
          </label>
        </div>
        {isScanning && (
          <div className="progress-container">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="progress-text">{progress}%</span>
          </div>
        )}
        <button type="submit" className={`scan-button neon-button ${isScanning ? 'pulsing' : ''}`}>
          {isScanning ? 'Stop Fuzzing' : 'Start WFuzz'}
        </button>
      </form>
    </div>
  );
};
