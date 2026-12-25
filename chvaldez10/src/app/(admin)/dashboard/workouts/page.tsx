import SavedWorkoutManager from "@/components/dashboard/SavedWorkoutManager";
import DashboardHeading from "@/components/dashboard/DashboardHeading";

export default function WorkoutsPage() {
  return (
    <section className="space-y-6">
      <DashboardHeading section="workouts" />
      <p className="text-sm text-muted-foreground">
        Unsaved drafts and audio clips stay on this device.
      </p>
      <SavedWorkoutManager />
    </section>
  );
}
