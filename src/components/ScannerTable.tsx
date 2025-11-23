import { Search, AlertCircle } from "lucide-react";
import type { CoinData } from "../services/api";
import { StatusBadge } from "./StatusBadge";

interface ScannerTableProps {
  data: CoinData[];
  onSelectCoin: (symbol: string) => void;
  selectedSymbol: string | null;
}

export const ScannerTable = ({
  data,
  onSelectCoin,
  selectedSymbol,
}: ScannerTableProps) => {
  // 排序逻辑：BREAKOUT > SQUEEZING > WAITING
  const sortedData = [...data].sort((a, b) => {
    const getScore = (coin: CoinData) => {
      let score = 0;
      if (coin.signals["15m"]?.status === "BREAKOUT") score += 100;
      if (coin.signals["4h"]?.status === "BREAKOUT") score += 50;
      if (coin.signals["15m"]?.status === "SQUEEZING") score += 10;
      return score;
    };
    return getScore(b) - getScore(a);
  });

  const formatPrice = (price: number) => {
    return price < 1 ? price.toFixed(6) : price.toFixed(2);
  };

  return (
    <aside className="flex w-full shrink-0 flex-col bg-[#0b0e11] h-full">
      {/* Toolbar */}

      <div className="flex items-center gap-2 border-b border-gray-800 p-2 shrink-0">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2 text-gray-500" size={14} />
          <input
            type="text"
            placeholder="Filter Symbol..."
            className="w-full rounded bg-[#1e2329] py-1.5 pl-8 pr-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
          />
        </div>
        <button className="rounded p-1.5 hover:bg-gray-800 text-gray-400 hover:text-white transition-colors">
          <AlertCircle size={16} />
        </button>
      </div>

      {/* Table Header */}
      <div className="grid grid-cols-4 gap-2 bg-[#15191e] px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-gray-500 shrink-0">
        <div className="col-span-1">Symbol</div>
        <div className="text-right">Price</div>
        <div className="text-center">Density</div>
        <div className="text-right">Signal</div>
      </div>

      {/* Scrollable List Area */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
        {sortedData.map((item) => {
          const status = item.signals["15m"]?.status || "WAITING";
          const density = item.signals["15m"]?.density || 0;

          return (
            <div
              key={item.symbol}
              onClick={() => {
                console.log("Clicked:", item.symbol);
                onSelectCoin(item.symbol);
              }}
              className={`group grid cursor-pointer grid-cols-4 items-center gap-2 border-b border-gray-800/50 px-4 py-3 transition-colors hover:bg-[#1e2329] relative z-10 ${
                selectedSymbol === item.symbol
                  ? "bg-[#1e2329] border-l-2 border-l-blue-500"
                  : "border-l-2 border-l-transparent"
              }`}
            >
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-bold text-gray-200 group-hover:text-white truncate">
                  {item.symbol.split("/")[0]}
                </span>
                <span className="text-[10px] text-gray-500">USDT • 15m</span>
              </div>

              <div className="text-right font-mono text-sm text-gray-300">
                {formatPrice(item.price)}
              </div>

              <div className="text-center">
                {/* 粘合度可视化：越小越亮 */}
                <span
                  className={`font-mono text-xs ${
                    density < 0.005
                      ? "text-blue-400 font-bold"
                      : "text-gray-500"
                  }`}
                >
                  {(density * 100).toFixed(2)}%
                </span>
              </div>

              <div className="flex justify-end">
                <StatusBadge status={status} lastUpdated={0} />
              </div>
            </div>
          );
        })}

        {sortedData.length === 0 && (
          <div className="p-8 text-center text-gray-600 text-xs">
            No signals found...
          </div>
        )}
      </div>

      {/* Footer Stats */}
      <div className="border-t border-gray-800 bg-[#15191e] px-4 py-2 text-[10px] text-gray-500 flex justify-between shrink-0">
        <span>Scanned: {data.length}</span>
        <span>
          Opportunities:{" "}
          {
            sortedData.filter((c) => c.signals["15m"]?.status !== "WAITING")
              .length
          }
        </span>
      </div>
    </aside>
  );
};
