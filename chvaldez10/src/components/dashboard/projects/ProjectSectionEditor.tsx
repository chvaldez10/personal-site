import { useState, type SubmitEvent } from "react";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { api } from "@convex/_generated/api";
import type { Doc } from "@convex/_generated/dataModel";
import { Button } from "@/components/ui/buttons/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { dashboardCardClass, dashboardFieldClass } from "../formStyles";

const fieldClass = `${dashboardFieldClass} min-h-10`;

export default function ProjectSectionEditor({
  section,
}: {
  section: Doc<"projectSection">;
}) {
  const updateSection = useMutation(api.projects.updateSection);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const values = new FormData(event.currentTarget);
    setPending(true);
    setFeedback("");
    try {
      await updateSection({
        heading: String(values.get("heading") ?? "").trim(),
        description: String(values.get("description") ?? "").trim(),
      });
      toast.success("Section copy saved.");
    } catch {
      setFeedback(
        "Could not save the section copy. Check both fields and try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <Card className={dashboardCardClass}>
      <CardHeader>
        <h2 className="text-xl font-semibold">Section copy</h2>
      </CardHeader>
      <CardContent>
        <form onSubmit={save} className="space-y-4" aria-busy={pending}>
          <fieldset disabled={pending} className="space-y-4">
            <div>
              <Label htmlFor="projectHeading">Heading</Label>
              <Input
                id="projectHeading"
                name="heading"
                defaultValue={section.heading}
                required
                maxLength={120}
                className={fieldClass}
              />
            </div>
            <div>
              <Label htmlFor="projectIntro">Intro</Label>
              <Textarea
                id="projectIntro"
                name="description"
                defaultValue={section.description}
                required
                maxLength={500}
                rows={3}
                className={`${fieldClass} p-2 text-sm focus-visible:outline-hidden focus-visible:ring-1`}
              />
            </div>
            <Button type="submit">
              {pending ? "Saving…" : "Save section"}
            </Button>
          </fieldset>
          <output className="block text-sm text-red-700">{feedback}</output>
        </form>
      </CardContent>
    </Card>
  );
}
