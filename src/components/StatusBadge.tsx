interface StatusBadgeProps {
  status: string; // 'BREAKOUT' | 'SQUEEZING' | 'WAITING'
  lastUpdated?: number;
}

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  const styles: Record<string, string> = {
    BREAKOUT:
      "bg-green-500/10 text-green-400 border border-green-500/30 animate-pulse",
    SQUEEZING: "bg-yellow-500/10 text-yellow-400 border border-yellow-500/30",
    WAITING: "bg-gray-700/30 text-gray-500 border border-gray-700",
  };

  const finalStyle = styles[status] || styles.WAITING;

  return (
    <span
      className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold tracking-wider ${finalStyle}`}
    >
      {status}
    </span>
  );
};
