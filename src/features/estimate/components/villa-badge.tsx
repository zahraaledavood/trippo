import type { ReactNode } from "react";

type VillaBadgeProps = {
  provider: string;
  className?: string;
  children?: ReactNode;
};

export function VillaBadge({ provider, className = "", children }: VillaBadgeProps) {
  const norm = provider.toLowerCase();
  let colorStyle = "border-line bg-ink/[0.04] text-ink";

  if (norm.includes("jabama")) {
    colorStyle = "border-amber-300 bg-amber-50 text-amber-900";
  } else if (norm.includes("otaghak")) {
    colorStyle = "border-cyan-300 bg-cyan-50 text-cyan-900";
  } else if (norm.includes("alibaba")) {
    colorStyle = "border-yellow-400 bg-yellow-50 text-yellow-950";
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-bold ${colorStyle} ${className}`}
    >
      {children ?? provider}
    </span>
  );
}
