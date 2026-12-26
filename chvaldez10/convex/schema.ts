import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { itunesTrack } from "../src/lib/itunes/track";

export const logoFields = {
  alt: v.string(),
  label: v.union(v.string(), v.null()),
  description: v.string(),
  src: v.string(),
  active: v.union(v.boolean(), v.null()),
  referral_link: v.union(v.string(), v.null()),
  created: v.union(v.string(), v.null()),
  updated: v.union(v.string(), v.null()),
};

export const projectStatus = v.union(
  v.literal("Building"),
  v.literal("Ideas"),
  v.literal("Maintaining"),
);

export const tutoringSubject = v.union(
  v.literal("math"),
  v.literal("science"),
  v.literal("both"),
);
export const tutoringStatus = v.union(
  v.literal("new"),
  v.literal("contacted"),
  v.literal("closed"),
);

export const savedWorkoutFields = {
  title: v.string(),
  discipline: v.string(),
  focus: v.string(),
  targetMinutes: v.number(),
  roundLengthMinutes: v.number(),
  rounds: v.array(
    v.object({
      name: v.string(),
      lengthMinutes: v.number(),
      objective: v.string(),
      coachingCue: v.string(),
      techniqueReminder: v.string(),
    }),
  ),
};

export default defineSchema({
  ...authTables,
  kpopGroups: defineTable({
    name: v.string(),
    nameKey: v.string(),
    songs: v.array(itunesTrack),
    albumColor: v.optional(v.string()),
    albumPalette: v.optional(v.array(v.string())),
    logoUrl: v.optional(v.string()),
    sortOrder: v.optional(v.number()),
  }).index("by_nameKey", ["nameKey"]),
  brandLogos: defineTable({
    ...logoFields,
    sortOrder: v.number(),
    cloudflareImageId: v.optional(v.string()),
  })
    .index("by_sortOrder", ["sortOrder"])
    .index("by_active_and_sortOrder", ["active", "sortOrder"])
    .index("by_cloudflareImageId", ["cloudflareImageId"]),
  featureFlags: defineTable({
    name: v.string(),
    enabled: v.boolean(),
  }).index("by_name", ["name"]),
  siteAssets: defineTable({
    name: v.string(),
    storageId: v.id("_storage"),
  }).index("by_name", ["name"]),
  pendingImages: defineTable({
    imageId: v.string(),
    ownerId: v.id("users"),
    expiresAt: v.number(),
    verifiedLogoUrl: v.optional(v.string()),
    logoId: v.optional(v.id("brandLogos")),
  }).index("by_imageId", ["imageId"]),
  projectSection: defineTable({
    name: v.string(),
    heading: v.string(),
    description: v.string(),
  }).index("by_name", ["name"]),
  projects: defineTable({
    projectName: v.string(),
    projectDescription: v.string(),
    projectImage: v.string(),
    projectGithub: v.optional(v.string()),
    status: projectStatus,
    sortOrder: v.number(),
  })
    .index("by_sortOrder", ["sortOrder"])
    .index("by_status_and_sortOrder", ["status", "sortOrder"]),
  tutoringInquiries: defineTable({
    contactName: v.string(),
    email: v.string(),
    grade: v.number(),
    subject: tutoringSubject,
    message: v.string(),
    status: tutoringStatus,
  }).index("by_status", ["status"]),
  shadowboxingWorkouts: defineTable({
    ownerId: v.id("users"),
    ...savedWorkoutFields,
    updatedAt: v.number(),
  }).index("by_ownerId_and_updatedAt", ["ownerId", "updatedAt"]),
});
