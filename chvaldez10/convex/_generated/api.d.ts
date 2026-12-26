/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as auth from "../auth.js";
import type * as brandLogos from "../brandLogos.js";
import type * as crons from "../crons.js";
import type * as featureFlags from "../featureFlags.js";
import type * as http from "../http.js";
import type * as imageRecords from "../imageRecords.js";
import type * as images from "../images.js";
import type * as kpop from "../kpop.js";
import type * as permissions from "../permissions.js";
import type * as projects from "../projects.js";
import type * as shadowboxingWorkouts from "../shadowboxingWorkouts.js";
import type * as showpass from "../showpass.js";
import type * as showpassRefresh from "../showpassRefresh.js";
import type * as siteAssets from "../siteAssets.js";
import type * as tutoringInquiries from "../tutoringInquiries.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  auth: typeof auth;
  brandLogos: typeof brandLogos;
  crons: typeof crons;
  featureFlags: typeof featureFlags;
  http: typeof http;
  imageRecords: typeof imageRecords;
  images: typeof images;
  kpop: typeof kpop;
  permissions: typeof permissions;
  projects: typeof projects;
  shadowboxingWorkouts: typeof shadowboxingWorkouts;
  showpass: typeof showpass;
  showpassRefresh: typeof showpassRefresh;
  siteAssets: typeof siteAssets;
  tutoringInquiries: typeof tutoringInquiries;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  rateLimiter: import("@convex-dev/rate-limiter/_generated/component.js").ComponentApi<"rateLimiter">;
};
