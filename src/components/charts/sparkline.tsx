interface SparklineProps {
  data: number[];
  color: string;
  width?: number;
  height?: number;
}

function hashData(data: number[]): string {
  let hash = 0;
  for (const value of data) {
    hash = (hash * 31 + Math.round(value * 100)) % 1_000_000_007;
  }
  return hash.toString(36);
}

export function Sparkline({
  data,
  color,
  width = 88,
  height = 34,
}: SparklineProps) {
  if (data.length < 2) return null;

  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const padY = 4;

  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - padY - ((value - min) / range) * (height - padY * 2);
    return { x, y };
  });

  const linePath = points
    .map(
      (point, index) =>
        `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`,
    )
    .join(' ');

  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;
  const gradientId = `spark-${hashData(data)}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
