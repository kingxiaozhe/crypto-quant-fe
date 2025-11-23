import { useEffect, useState } from "react";
import { TrendingUp, RefreshCw } from "lucide-react";
import { api } from "../services/api";
import type { Kline, CoinData } from "../services/api";
import { TVChart } from "./TVChart";

interface ChartViewProps {
  selectedSymbol: string | null;
  coinData?: CoinData; // 当前选中的币种概览数据
}

export const ChartView = ({ selectedSymbol, coinData }: ChartViewProps) => {
  const [klines, setKlines] = useState<Kline[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [timeframe, setTimeframe] = useState("15m");

  useEffect(() => {
    if (!selectedSymbol) return;

    const fetchKlines = async () => {
      setIsLoading(true);
      try {
        const data = await api.fetchKlines(selectedSymbol, timeframe);
        setKlines(data);
      } catch (err) {
        console.error("Failed to fetch klines", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchKlines();
  }, [selectedSymbol, timeframe]);

  if (!selectedSymbol) {
    return (
      <main className="flex flex-1 flex-col bg-[#0b0e11] relative items-center justify-center text-gray-600">
        <TrendingUp size={48} className="opacity-20 mb-4" />
        <p className="text-sm">Select a symbol to view chart</p>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col bg-[#0b0e11] relative min-w-0">
      {/* Chart Header */}
      <div className="flex h-10 items-center justify-between border-b border-gray-800 px-4 shrink-0 bg-[#0b0e11]">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-bold text-white">{selectedSymbol}</h2>
          <div className="flex gap-1 items-center">
            <span
              className={`text-xs font-mono ${
                coinData?.change_24h && coinData.change_24h >= 0
                  ? "text-green-500"
                  : "text-red-500"
              }`}
            >
              {coinData?.change_24h
                ? `${
                    coinData.change_24h >= 0 ? "+" : ""
                  }${coinData.change_24h.toFixed(2)}%`
                : ""}
            </span>
            <span className="text-xs text-gray-500 font-mono ml-2">
              Vol:{" "}
              {coinData ? (coinData.volume / 1000000).toFixed(1) + "M" : "-"}
            </span>
          </div>
        </div>

        <div className="flex gap-2">
          {["1m", "3m", "5m", "15m", "1h", "4h"].map((t) => (
            <button
              key={t}
              onClick={() => setTimeframe(t)}
              className={`rounded px-2 py-0.5 text-xs transition-colors ${
                timeframe === t
                  ? "bg-blue-600 text-white"
                  : "hover:bg-gray-800 text-gray-400 hover:text-white"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Container */}
      <div className="flex-1 relative bg-black/20 overflow-hidden">
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center text-gray-500 gap-2">
            <RefreshCw className="animate-spin" size={20} />
            <span className="text-xs">Loading Data...</span>
          </div>
        ) : (
          <TVChart data={klines} />
        )}
      </div>
    </main>
  );
};
