import { useState, useRef, type Ref, type SubmitEvent } from "react";
import { useAction, useMutation } from "convex/react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { api } from "@convex/_generated/api";
import { Button } from "@/components/ui/buttons/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import AlbumPaletteField, { type PaletteDraft } from "./AlbumPaletteField";
import LogoImageField, { useLogoImage } from "../logos/LogoImageField";
import { useImageUpload } from "../useImageUpload";
import DashboardField from "../DashboardField";
import { actionError, type Group } from "./groups";

export default function GroupDialog({
  group,
  disabled,
  defaultColor,
  triggerRef,
  onRemoved,
  onCreated,
}: {
  disabled: boolean;
  defaultColor: (name: string) => string;
  triggerRef?: Ref<HTMLButtonElement>;
} & (
  | { group: Group; onCreated?: never; onRemoved: () => void }
  | { group?: never; onRemoved?: never; onCreated: (id: Group["_id"]) => void }
)) {
  const { upload, resetUpload } = useImageUpload();
  const completeLogo = useAction(api.images.completeGroupLogo);
  const [name, setName] = useState("");
  const [palette, setPalette] = useState<PaletteDraft | null>();
  const expectedName = useRef<string | undefined>(undefined);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [error, setError] = useState("");
  const picker = useLogoImage(() => {
    resetUpload();
    setError("");
  });
  const file = picker.selection?.crop?.file ?? picker.selection?.file;
  const logoUrl =
    picker.previewUrl ?? (removeLogo ? undefined : group?.logoUrl);
  const saveGroup = useMutation(api.kpop.saveGroup);
  const removeGroup = useMutation(api.kpop.removeGroup);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<"save" | "remove" | null>(null);

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (picker.cropping || (file && !picker.previewUrl)) return;
    setPending("save");
    setError("");
    try {
      const logoImageId = file
        ? await upload(file)
        : removeLogo
          ? null
          : undefined;
      if (logoImageId) await completeLogo({ imageId: logoImageId });
      const id = await saveGroup({
        id: group?._id,
        name,
        expectedName: expectedName.current,
        albumPalette: palette ? palette.colors.slice(0, palette.size) : palette,
        logoImageId,
      });
      picker.reset();
      setRemoveLogo(false);
      setOpen(false);
      toast.success(group ? "Group saved." : "Group added.");
      onCreated?.(id);
    } catch (cause) {
      setError(
        actionError(cause, "Could not save the group. Please try again."),
      );
    } finally {
      setPending(null);
    }
  }

  async function remove() {
    if (
      !group ||
      pending ||
      !window.confirm(
        `Remove ${group.name} and all of its songs from the K-pop page?`,
      )
    )
      return;
    setPending("remove");
    setError("");
    try {
      await removeGroup({ id: group._id });
      setOpen(false);
      toast.success("Group removed.");
      onRemoved();
    } catch (cause) {
      setError(
        actionError(cause, "Could not remove the group. Please try again."),
      );
    } finally {
      setPending(null);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return;
        setError("");
        expectedName.current = group?.name;
        setName(group?.name ?? "");
        setPalette(undefined);
        picker.reset();
        setRemoveLogo(false);
        resetUpload();
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        <Button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          variant={group ? "outline" : "default"}
          size={group ? "sm" : "default"}
          aria-label={group ? `Edit ${group.name}` : undefined}
        >
          {group ? (
            "Edit"
          ) : (
            <>
              <Plus aria-hidden="true" /> New group
            </>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent
        className="w-[calc(100%_-_2rem)] rounded-xl max-h-[calc(100dvh_-_2rem)] overflow-y-auto"
        aria-describedby={undefined}
      >
        <DialogTitle>{group ? "Edit group" : "New group"}</DialogTitle>
        <form onSubmit={save} aria-busy={!!pending} className="space-y-5">
          <DashboardField
            label="Group name"
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. ILLIT"
            maxLength={100}
            required
            disabled={!!pending}
          />
          <AlbumPaletteField
            name={name}
            logoUrl={logoUrl}
            automaticColor={defaultColor(name.trim())}
            group={group}
            disabled={!!pending}
            draft={palette}
            onChange={setPalette}
          />
          <fieldset disabled={!!pending} className="min-w-0 space-y-2">
            <LogoImageField label="Group logo" picker={picker} />
            {group?.logoUrl && !file && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setRemoveLogo(!removeLogo)}
              >
                {removeLogo ? "Restore logo" : "Remove logo"}
              </Button>
            )}
          </fieldset>
          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}
          <div
            className="flex flex-wrap-reverse justify-end gap-2"
            hidden={picker.cropping}
          >
            {group && (
              <Button
                type="button"
                variant="ghost"
                className="mr-auto text-red-700 hover:bg-red-50 hover:text-red-800"
                disabled={!!pending}
                onClick={remove}
              >
                {pending === "remove" ? "Removing…" : "Remove group"}
              </Button>
            )}
            <Button
              type="submit"
              disabled={
                !!pending || picker.cropping || !!(file && !picker.previewUrl)
              }
            >
              {pending === "save"
                ? "Saving…"
                : group
                  ? "Save changes"
                  : "Add group"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
