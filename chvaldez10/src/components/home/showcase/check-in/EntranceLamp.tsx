import { useTheme } from "next-themes";
import SceneLamp from "@/components/ui/SceneLamp";

export default function EntranceLamp() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <SceneLamp
      title="Change site lighting"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <span className="sr-only dark:hidden">Switch to dark mode</span>
      <span className="sr-only hidden dark:block">Switch to light mode</span>
    </SceneLamp>
  );
}
