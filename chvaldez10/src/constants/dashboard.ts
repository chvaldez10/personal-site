import {
  Disc3,
  FolderOpen,
  Inbox,
  LayoutGrid,
  Timer,
  Wrench,
} from "lucide-react";

export const dashboardSections = {
  overview: { href: "/dashboard", title: "Overview", icon: LayoutGrid },
  inquiries: {
    href: "/dashboard/tutoring-inquiries",
    title: "Tutoring inquiries",
    icon: Inbox,
    preview: "/tutoring",
  },
  projects: {
    href: "/dashboard/projects",
    title: "Projects",
    icon: FolderOpen,
    preview: "/#projects",
  },
  brands: {
    href: "/dashboard/tech-finds",
    title: "Tech Finds",
    icon: Wrench,
    preview: "/#tech-finds",
  },
  music: {
    href: "/dashboard/k-pop",
    title: "K-pop",
    icon: Disc3,
    preview: "/hobbies/k-pop#songs",
  },
  workouts: {
    href: "/dashboard/workouts",
    title: "Shadowboxing sessions",
    icon: Timer,
    preview: "/hobbies/mma#shadowboxing",
  },
};
