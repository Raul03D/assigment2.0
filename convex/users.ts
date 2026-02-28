import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const store = mutation({
    args: {
        name: v.string(),
        email: v.string(),
        imageUrl: v.string(),
        clerkId: v.string(),
        bio: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) {
            console.log("StoreUser: No identity yet, skipping...");
            return null;
        }

        const user = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
            .unique();

        if (user !== null) {
            const patch: Partial<{ name: string; imageUrl: string; bio: string }> = {};
            if (user.name !== args.name) patch.name = args.name;
            if (user.imageUrl !== args.imageUrl) patch.imageUrl = args.imageUrl;

            if (Object.keys(patch).length > 0) {
                await ctx.db.patch(user._id, patch);
            }
            return user._id;
        }

        return await ctx.db.insert("users", {
            name: args.name,
            email: args.email,
            imageUrl: args.imageUrl,
            clerkId: args.clerkId,
            bio: args.bio,
            isOnline: true,
            lastSeen: Date.now(),
        });
    },
});

export const updateProfile = mutation({
    args: {
        name: v.optional(v.string()),
        bio: v.optional(v.string()),
        imageUrl: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthorized");

        const user = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!user) throw new Error("User not found");

        await ctx.db.patch(user._id, {
            ...args,
        });
    },
});

export const toggleBlockUser = mutation({
    args: { targetId: v.id("users") },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthorized");

        const me = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();
        if (!me) throw new Error("User not found");

        const blockedUserIds = me.blockedUserIds || [];
        const isBlocked = blockedUserIds.includes(args.targetId);

        if (isBlocked) {
            await ctx.db.patch(me._id, {
                blockedUserIds: blockedUserIds.filter(id => id !== args.targetId),
            });
        } else {
            await ctx.db.patch(me._id, {
                blockedUserIds: [...blockedUserIds, args.targetId],
            });
        }
    },
});

export const getMe = query({
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return null;

        return await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();
    },
});

export const getUsers = query({
    args: { search: v.string() },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return [];

        const users = await ctx.db.query("users").collect();
        return users
            .filter((user) => user.clerkId !== identity.subject)
            .filter((user) =>
                user.name.toLowerCase().includes(args.search.toLowerCase()) ||
                user.email.toLowerCase().includes(args.search.toLowerCase())
            );
    },
});

export const updatePresence = mutation({
    args: { isOnline: v.boolean() },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return;

        const user = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (user) {
            await ctx.db.patch(user._id, {
                isOnline: args.isOnline,
                lastSeen: Date.now(),
            });
        }
    },
});
