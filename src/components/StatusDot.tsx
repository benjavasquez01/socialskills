import { Status } from "@/lib/types";

const MAP: Record<Status, { bg: string; text: string; label: string }> = {
  ok: { bg: "bg-ok/10", text: "text-ok", label: "Bien" },
  warn: { bg: "bg-warn/10", text: "text-warn", label: "Pulir" },
  bad: { bg: "bg-bad/10", text: "text-bad", label: "Mejorar" },
};

export function StatusPill({ status }: { status: Status }) {
  const m = MAP[status];
  return (
    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${m.bg} ${m.text}`}>
      {m.label}
    </span>
  );
}

export function ScoreRing({ value, size = 64 }: { value: number; size?: number }) {
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  const color = value >= 80 ? "#1f9d6b" : value >= 55 ? "#d98a00" : "#d6453d";
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="#e6e8ec" strokeWidth={6} fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={color}
        strokeWidth={6}
        fill="none"
        strokeDasharray={c}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.6s ease" }}
      />
      <text
        x="50%"
        y="50%"
        dominantBaseline="central"
        textAnchor="middle"
        className="rotate-90 fill-ink text-sm font-bold"
        style={{ transform: "rotate(90deg)", transformOrigin: "center" }}
      >
        {value}
      </text>
    </svg>
  );
}
