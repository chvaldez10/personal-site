import Google from "@auth/core/providers/google";
import { Password } from "@convex-dev/auth/providers/Password";
import { ConvexCredentials } from "@convex-dev/auth/providers/ConvexCredentials";
import { convexAuth, createAccount } from "@convex-dev/auth/server";
import { ConvexError } from "convex/values";
import { api } from "./_generated/api";
import { env } from "./_generated/server";
import {
  createOwnerUser,
  existingGoogleOwner,
  ownerEmail,
  ownerGoogleConfigured,
} from "./permissions";
import type { DataModel } from "./_generated/dataModel";

function ownerCredentialsEmail(value: unknown) {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (!email || email !== ownerEmail())
    throw new ConvexError("Invalid credentials.");
  return email;
}

const google = Google({
  profile(profile) {
    if (profile.email_verified !== true || !profile.sub)
      throw new ConvexError("Invalid credentials.");
    return {
      id: profile.sub,
      email: ownerCredentialsEmail(profile.email),
      emailVerified: true,
    };
  },
});

const passwordProviders = [
  Password<DataModel>({
    profile(params) {
      if (params.flow !== "signIn")
        throw new ConvexError("This login flow is unavailable.");
      return { email: ownerCredentialsEmail(params.email) };
    },
  }),
  ConvexCredentials<DataModel>({
    id: "owner-setup",
    authorize: async (params, ctx) => {
      const available: boolean = await ctx.runQuery(
        api.admin.setupAvailable,
        {},
      );
      if (!available) throw new ConvexError("Account setup is closed.");
      const email = ownerCredentialsEmail(params.email);
      if (!env.OWNER_SETUP_KEY || params.setupKey !== env.OWNER_SETUP_KEY)
        throw new ConvexError("Account setup is not authorized.");
      const { password } = params;
      if (
        typeof password !== "string" ||
        password.length < 12 ||
        password.length > 128
      )
        throw new ConvexError(
          "Choose a password between 12 and 128 characters.",
        );
      // Keep the account under the Password provider for regular sign-in.
      const { user } = await createAccount(ctx, {
        provider: "password",
        account: { id: email, secret: password },
        profile: { email },
      });
      return { userId: user._id };
    },
  }),
];

const loginOrigins = [
  "https://chvaldez10.vercel.app",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
];

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: ownerGoogleConfigured() ? [google] : passwordProviders,
  callbacks: {
    async redirect({ redirectTo }) {
      if (
        loginOrigins.some((origin) => redirectTo === origin + "/login?google=1")
      )
        return redirectTo;
      throw new ConvexError("Invalid login destination.");
    },
    async createOrUpdateUser(ctx, args) {
      if (args.type === "oauth" && args.provider.id === "google") {
        if (args.profile.emailVerified !== true)
          throw new ConvexError("Invalid credentials.");
        const email = ownerCredentialsEmail(args.profile.email);
        return existingGoogleOwner(ctx, email, args.existingUserId);
      }

      if (
        args.type !== "credentials" ||
        typeof args.profile.email !== "string" ||
        args.existingUserId
      ) {
        throw new ConvexError("Account setup is not authorized.");
      }
      return createOwnerUser(ctx, args.profile.email);
    },
    async beforeSessionCreation(ctx, { userId }) {
      const user = await ctx.db.get(userId);
      if (!user?.email || user.email !== ownerEmail())
        throw new ConvexError("Dashboard access required.");
    },
  },
});
