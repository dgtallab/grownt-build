interface KpiCardProps {
  label: string;
  value: string;
  ringValue?: number;
  ringColor?: "orange" | "navy";
  icon?: React.ReactNode;
}

function ProgressRing({
  value,
  color,
  size = 100,
  stroke = 8,
}: {
  value: number;
  color: string;
  size?: number;
  stroke?: number;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(Math.max(value, 0), 100);
  const offset = circumference - (progress / 100) * circumference;

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="#dfdecb"
        strokeWidth={stroke}
        fill="none"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={color}
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className="transition-all duration-700 ease-out"
      />
    </svg>
  );
}

export default function KpiCard({
  label,
  value,
  ringValue,
  ringColor = "orange",
  icon,
}: KpiCardProps) {
  const colorHex = ringColor === "orange" ? "#f15f38" : "#1a2437";

  return (
    <div className="glass-solid rounded-3xl shadow-sm p-6 flex flex-col items-center gap-3">
      <span className="text-xs font-medium text-grownt-slate uppercase tracking-wider">
        {label}
      </span>
      {ringValue !== undefined ? (
        <div className="relative flex items-center justify-center">
          <ProgressRing value={ringValue} color={colorHex} size={100} stroke={8} />
          <span
            className="absolute text-2xl md:text-3xl font-bold font-kpi"
            style={{ color: colorHex }}
          >
            {value}
          </span>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-1">
          {icon}
          <span className="text-2xl md:text-4xl font-bold font-kpi text-grownt-navy">
            {value}
          </span>
        </div>
      )}
    </div>
  );
}
