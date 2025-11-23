import { useState, useEffect, useRef } from "react";
import { Activity, RefreshCw } from "lucide-react";
import { api } from "./services/api";
import type { ScanResponse } from "./services/api";
import { ScannerTable } from "./components/ScannerTable";
import { ChartView } from "./components/ChartView";

function App() {
  const [scanData, setScanData] = useState<ScanResponse | null>(null);
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [isServerOnline, setIsServerOnline] = useState(false);

  const pollTimerRef = useRef<number | null>(null);

  // --- 1. Data Polling ---
  const fetchScanData = async () => {
    try {
      const data = await api.fetchScanResults();
      setScanData(data);
      setIsServerOnline(true);
      setLastUpdated(new Date());

      // 自动选中第一个币种（如果当前没有选中）
      // 移除这里的逻辑，改用独立的 useEffect
    } catch (err) {
      console.error("Poll failed", err);
      setIsServerOnline(false);
    }
  };

  // 2. 监听数据变化，自动处理默认选中（仅在当前未选中时）
  useEffect(() => {
    if (
      !selectedSymbol &&
      scanData?.results.length &&
      scanData.results.length > 0
    ) {
      setSelectedSymbol(scanData.results[0].symbol);
    }
  }, [scanData, selectedSymbol]);

  useEffect(() => {
    fetchScanData();
    pollTimerRef.current = window.setInterval(fetchScanData, 5000);
    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, []);

  // --- 2. Render ---
  return (
    <div className="flex h-screen w-screen flex-col bg-[#0b0e11] text-gray-300 font-sans overflow-hidden">
      {/* Header */}
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-gray-800 bg-[#15191e] px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-blue-600 text-white">
            <Activity size={18} />
          </div>
          <h1 className="text-sm font-bold tracking-wide text-gray-100">
            CRYPTO<span className="text-blue-500">QUANT</span> HUNTER
          </h1>
          <span className="rounded bg-gray-800 px-2 py-0.5 text-[10px] text-gray-400">
            v2.0
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs">
          {/* System Status */}
          <div
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 border ${
              isServerOnline
                ? "bg-gray-900 border-gray-800"
                : "bg-red-900/20 border-red-800"
            }`}
          >
            <div
              className={`h-2 w-2 rounded-full ${
                isServerOnline
                  ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse"
                  : "bg-red-500"
              }`}
            />
            <span
              className={
                isServerOnline
                  ? "text-green-500 font-medium"
                  : "text-red-500 font-medium"
              }
            >
              {isServerOnline ? "System Online" : "Connection Lost"}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-gray-500">
            <RefreshCw size={12} />
            <span>Last update: {lastUpdated.toLocaleTimeString()}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top: Chart View (65%) */}
        <div className="h-[65%] border-b border-gray-800 flex flex-col">
          <ChartView
            selectedSymbol={selectedSymbol}
            coinData={scanData?.results.find(
              (c) => c.symbol === selectedSymbol
            )}
          />
        </div>

        {/* Bottom: Scanner Table (35%) */}
        <div className="flex-1 min-h-0 overflow-hidden bg-[#0b0e11]">
          <ScannerTable
            data={scanData?.results || []}
            onSelectCoin={setSelectedSymbol}
            selectedSymbol={selectedSymbol}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
