import { useEffect, useRef } from "react";
import {
  createChart,
  ColorType,
  CandlestickSeries,
  LineSeries,
  HistogramSeries,
  LineStyle,
} from "lightweight-charts";
import type { IChartApi, ISeriesApi } from "lightweight-charts";
import type { Kline } from "../services/api";

interface TVChartProps {
  data: Kline[];
  colors?: {
    backgroundColor?: string;
    lineColor?: string;
    textColor?: string;
    areaTopColor?: string;
    areaBottomColor?: string;
  };
}

export const TVChart = ({ data, colors = {} }: TVChartProps) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);

  const candlestickSeriesRef = useRef<ISeriesApi<"Candlestick"> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<"Histogram"> | null>(null);

  // MA refs
  const ma20Ref = useRef<ISeriesApi<"Line"> | null>(null);
  const ma60Ref = useRef<ISeriesApi<"Line"> | null>(null);
  const ma120Ref = useRef<ISeriesApi<"Line"> | null>(null);

  // EMA refs
  const ema20Ref = useRef<ISeriesApi<"Line"> | null>(null);
  const ema60Ref = useRef<ISeriesApi<"Line"> | null>(null);
  const ema120Ref = useRef<ISeriesApi<"Line"> | null>(null);

  const { backgroundColor = "#0b0e11", textColor = "#64748b" } = colors;

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const handleResize = () => {
      if (chartContainerRef.current) {
        chartRef.current?.applyOptions({
          width: chartContainerRef.current.clientWidth,
          height: chartContainerRef.current.clientHeight,
        });
      }
    };

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: backgroundColor },
        textColor,
      },
      width: chartContainerRef.current.clientWidth,
      height: chartContainerRef.current.clientHeight,
      grid: {
        vertLines: { color: "#1e293b" },
        horzLines: { color: "#1e293b" },
      },
      timeScale: {
        timeVisible: true,
        secondsVisible: false,
        borderColor: "#334155",
      },
      rightPriceScale: {
        borderColor: "#334155",
      },
    });

    chartRef.current = chart;

    // 1. K线系列 (无障碍配色：涨=蓝，跌=橙)
    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#2196F3", // 亮蓝
      downColor: "#FF9800", // 鲜橙
      borderVisible: false,
      wickUpColor: "#2196F3",
      wickDownColor: "#FF9800",
    });
    candlestickSeriesRef.current = candlestickSeries;

    // 2. MA 系列 (实线 - 高对比度)
    ma20Ref.current = chart.addSeries(LineSeries, {
      color: "#FFFFFF", // White
      lineWidth: 2,
      title: "MA20",
    });
    ma60Ref.current = chart.addSeries(LineSeries, {
      color: "#FFFF00", // Yellow
      lineWidth: 2,
      title: "MA60",
    });
    ma120Ref.current = chart.addSeries(LineSeries, {
      color: "#CC80FF", // Light Purple
      lineWidth: 2,
      title: "MA120",
    });

    // 3. EMA 系列 (虚线 - 荧光色)
    ema20Ref.current = chart.addSeries(LineSeries, {
      color: "#00E5FF", // Cyan
      lineWidth: 1,
      lineStyle: LineStyle.Dashed,
      title: "EMA20",
    });
    ema60Ref.current = chart.addSeries(LineSeries, {
      color: "#76FF03", // Lime Green
      lineWidth: 1,
      lineStyle: LineStyle.Dashed,
      title: "EMA60",
    });
    ema120Ref.current = chart.addSeries(LineSeries, {
      color: "#FF4081", // Pink
      lineWidth: 1,
      lineStyle: LineStyle.Dashed,
      title: "EMA120",
    });

    // 4. 成交量系列
    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: "volume" },
      priceScaleId: "",
    });
    volumeSeries.priceScale().applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });
    volumeSeriesRef.current = volumeSeries;

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
    };
  }, [backgroundColor, textColor]);

  // 更新数据
  useEffect(() => {
    if (
      candlestickSeriesRef.current &&
      volumeSeriesRef.current &&
      data.length > 0
    ) {
      const candleData = data.map((d) => ({
        time: (d.time / 1000) as any,
        open: d.open,
        high: d.high,
        low: d.low,
        close: d.close,
      }));

      const volumeData = data.map((d) => ({
        time: (d.time / 1000) as any,
        value: d.volume,
        color: d.close >= d.open ? "#2196F3" : "#FF9800", // Volume color matches candle
      }));

      // MA 计算
      const calculateMA = (period: number, data: any[]) => {
        const result = [];
        for (let i = 0; i < data.length; i++) {
          if (i < period - 1) continue;
          let sum = 0;
          for (let j = 0; j < period; j++) {
            sum += data[i - j].close;
          }
          result.push({ time: data[i].time, value: sum / period });
        }
        return result;
      };

      // EMA 计算
      const calculateEMA = (period: number, data: any[]) => {
        const k = 2 / (period + 1);
        const result = [];
        let ema = data[0].close;

        for (let i = 0; i < data.length; i++) {
          if (i === 0) {
            result.push({ time: data[i].time, value: ema });
            continue;
          }
          ema = data[i].close * k + ema * (1 - k);
          result.push({ time: data[i].time, value: ema });
        }
        return result;
      };

      candlestickSeriesRef.current.setData(candleData);
      volumeSeriesRef.current.setData(volumeData);

      if (ma20Ref.current) ma20Ref.current.setData(calculateMA(20, candleData));
      if (ma60Ref.current) ma60Ref.current.setData(calculateMA(60, candleData));
      if (ma120Ref.current)
        ma120Ref.current.setData(calculateMA(120, candleData));

      if (ema20Ref.current)
        ema20Ref.current.setData(calculateEMA(20, candleData));
      if (ema60Ref.current)
        ema60Ref.current.setData(calculateEMA(60, candleData));
      if (ema120Ref.current)
        ema120Ref.current.setData(calculateEMA(120, candleData));

      chartRef.current?.timeScale().fitContent();
    }
  }, [data]);

  return <div ref={chartContainerRef} className="w-full h-full" />;
};
