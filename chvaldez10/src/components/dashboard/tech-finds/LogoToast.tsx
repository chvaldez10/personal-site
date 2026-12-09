import { useEffect } from "react";
import { Check, Info } from "lucide-react";

export default function LogoToast({
  id,
  message,
  success,
  onDismiss,
}: {
  id: number;
  message: string;
  success: boolean;
  onDismiss: (id: number) => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(id), 8000);
    return () => window.clearTimeout(timer);
  }, [id, onDismiss]);

  return (
    <p className="flex items-center gap-2.5 rounded-lg border border-orange-300 bg-white px-4 py-3 text-sm font-semibold text-gray-950 shadow-lg">
      {success ? (
        <Check
          aria-hidden="true"
          className="size-4 shrink-0 text-emerald-700"
        />
      ) : (
        <Info aria-hidden="true" className="size-4 shrink-0 text-gray-600" />
      )}
      {message}
    </p>
  );
}
