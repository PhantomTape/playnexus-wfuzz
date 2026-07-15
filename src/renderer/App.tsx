import React, { useState, useEffect } from 'react';
import { ScanPanel } from './components/ScanPanel';
import { ResultsPanel } from './components/ResultsPanel';
import { TitleBar } from './components/TitleBar';
import { StatusBar } from './components/StatusBar';
import './styles/App.css';

export const App: React.FC = () => {
  const [scanResult, setScanResult] = useState<any>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);

  const handleScanStart = async (options: any) => {
    setIsScanning(true);
    setScanProgress(0);
    setScanResult(null);

    try {
      const result = await window.electronAPI.scan.start(options);
      if (result.success) {
        setScanResult(result.data);
      } else {
        console.error('Scan failed:', result.error);
      }
    } catch (error) {
      console.error('Scan error:', error);
    } finally {
      setIsScanning(false);
      setScanProgress(100);
    }
  };

  const handleScanStop = async () => {
    await window.electronAPI.scan.stop();
    setIsScanning(false);
  };

  useEffect(() => {
    const interval = setInterval(async () => {
      if (isScanning) {
        const status = await window.electronAPI.scan.getStatus();
        if (status) {
          setScanProgress(status.progress || 0);
          if (status.status === 'completed' || status.status === 'stopped') {
            setIsScanning(false);
            setScanResult(status);
          }
        }
      }
    }, 500);

    return () => clearInterval(interval);
  }, [isScanning]);

  return (
    <div className="app">
      <div className="galaxy-background">
        <div className="stars"></div>
        <div className="nebula"></div>
      </div>
      <TitleBar />
      <div className="main-content">
        <ScanPanel
          onFuzzStart={handleScanStart}
          onFuzzStop={handleScanStop}
          isScanning={isScanning}
          progress={scanProgress}
        />
        <ResultsPanel
          result={scanResult}
        />
      </div>
      <StatusBar isScanning={isScanning} progress={scanProgress} />
    </div>
  );
};
