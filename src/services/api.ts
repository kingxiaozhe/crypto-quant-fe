import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1';

export interface Signal {
    status: 'WAITING' | 'SQUEEZING' | 'BREAKOUT';
    density: number;
    breakout_price: number | null;
}

export interface CoinData {
    symbol: string;
    price: number;
    change_24h: number;
    volume: number;
    signals: {
        "15m"?: Signal;
        "4h"?: Signal;
    };
}

export interface ScanResponse {
    server_status: 'ok' | 'warning' | 'error';
    server_time: number;
    data_updated_at: number;
    config: {
        scanned_count: number;
    };
    results: CoinData[];
}

export interface Kline {
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}

export const api = {
    /**
     * 获取全市场扫描结果
     */
    fetchScanResults: async (): Promise<ScanResponse> => {
        const response = await axios.get<ScanResponse>(`${API_BASE_URL}/scan`);
        return response.data;
    },

    /**
     * 获取K线数据
     */
    fetchKlines: async (symbol: string, interval: string = '15m'): Promise<Kline[]> => {
        const response = await axios.get<Kline[]>(`${API_BASE_URL}/kline`, {
            params: { symbol, interval }
        });
        return response.data;
    }
};
