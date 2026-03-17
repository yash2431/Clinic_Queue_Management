export default function LoadingSpinner({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const s = { sm: "w-4 h-4", md: "w-7 h-7", lg: "w-10 h-10" }[size];
  return (
    <div className={`${s} border-2 border-cream-200 border-t-terracotta-500 rounded-full animate-spin`} />
  );
}
