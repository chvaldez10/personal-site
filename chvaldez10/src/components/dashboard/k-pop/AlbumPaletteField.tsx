import { albumPaint } from "@/lib/kpop/album";
import AlbumSleeve, { AlbumDisc } from "@/components/hobbies/k-pop/AlbumSleeve";
import { Button } from "@/components/ui/buttons/button";
import DashboardSwitch from "../DashboardSwitch";
import type { Group } from "./groups";

export type PaletteDraft = { colors: string[]; size: number };
const sizes = ["3 colors", "4 colors", "5 colors"] as const;
const roles = ["Light", "Base", "Shade", "Glow", "Disc"];

export default function AlbumPaletteField({
  group,
  automaticColor,
  name,
  logoUrl,
  draft,
  onChange,
  disabled,
}: {
  group?: Group;
  automaticColor: string;
  name: string;
  logoUrl?: string;
  draft?: PaletteDraft | null;
  onChange: (next: PaletteDraft | null) => void;
  disabled: boolean;
}) {
  const saved = draft === undefined ? group?.albumPalette : undefined;
  const base =
    draft === undefined
      ? (group?.albumColor ?? automaticColor)
      : automaticColor;
  const colors = draft?.colors ?? saved ?? ["#ffeff9", base, "#b799e3"];
  const size = draft?.size ?? saved?.length ?? 3;
  const palette =
    draft || saved ? albumPaint(colors.slice(0, size)) : undefined;
  const automatic = !palette && !(draft === undefined && group?.albumColor);

  function resize(size: number) {
    const next = colors.slice();
    if (size >= 4 && next.length < 4) next.push("#f9c9f0");
    if (size === 5 && next.length < 5) next.push(next[1]);
    onChange({ colors: next, size });
  }

  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-3">
      <legend className="mb-2 text-sm font-medium">Album palette</legend>
      <DashboardSwitch
        label="Palette size"
        options={sizes}
        value={sizes[size - 3]}
        onChange={(choice) => {
          if (choice !== sizes[size - 3]) resize(sizes.indexOf(choice) + 3);
        }}
      />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative w-36 shrink-0 self-center" aria-hidden="true">
          <AlbumDisc
            palette={palette}
            className="absolute right-0 top-1 size-20 shadow-sm"
          />
          <div className="w-24">
            <AlbumSleeve
              key={logoUrl}
              name={name || "K-pop"}
              color={base}
              palette={palette}
              logoUrl={logoUrl}
            />
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex gap-1">
            {colors.slice(0, size).map((value, index) => (
              <label
                key={roles[index]}
                className="min-w-0 flex-1 text-center text-xs text-muted-foreground"
              >
                <span
                  className="relative mb-1 block h-11 rounded-md border focus-within:ring-2 focus-within:ring-ring"
                  style={{ backgroundColor: value }}
                >
                  <input
                    aria-label={roles[index] + " color"}
                    className="absolute inset-0 size-full cursor-pointer opacity-0"
                    type="color"
                    value={value}
                    onChange={(event) => {
                      const next = colors.slice();
                      next[index] = event.target.value;
                      onChange({ colors: next, size });
                    }}
                  />
                </span>
                {roles[index]}
              </label>
            ))}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-pressed={automatic}
            onClick={() => onChange(null)}
            className="aria-pressed:bg-muted"
          >
            Automatic
          </Button>
        </div>
      </div>
    </fieldset>
  );
}
