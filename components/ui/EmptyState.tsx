import { LucideIcon } from "lucide-react";

export default function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-14 h-14 bg-cream-100 rounded-2xl flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-warm-700/40" />
      </div>
      <h3 className="font-display text-lg font-semibold text-warm-800 mb-1">{title}</h3>
      {description && <p className="text-sm text-warm-700/60 max-w-xs">{description}</p>}
    </div>
  );
}
