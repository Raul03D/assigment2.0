import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const setTyping = mutation({
    args: {
        conversationId: v.id("conversations"),
        isTyping: v.boolean(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return;

        const me = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!me) return;

        const existing = await ctx.db
            .query("typingStatus")
            .withIndex("by_conversation_user", (q) =>
                q.eq("conversationId", args.conversationId).eq("userId", me._id)
            )
            .unique();

        if (existing) {
            await ctx.db.patch(existing._id, {
                isTyping: args.isTyping,
                lastUpdated: Date.now(),
            });
        } else {
            await ctx.db.insert("typingStatus", {
                conversationId: args.conversationId,
                userId: me._id,
                isTyping: args.isTyping,
                lastUpdated: Date.now(),
            });
        }
    },
});

export const getTyping = query({
    args: { conversationId: v.id("conversations") },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return [];

        const me = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!me) return [];

        const status = await ctx.db
            .query("typingStatus")
            .withIndex("by_conversation_user", (q) => q.eq("conversationId", args.conversationId))
            .filter((q) => q.and(
                q.neq(q.field("userId"), me._id),
                q.eq(q.field("isTyping"), true),
                q.gt(q.field("lastUpdated"), Date.now() - 3000) // 3 seconds timeout
            ))
            .collect();

        const results = await Promise.all(
            status.map(async (s) => {
                const user = await ctx.db.get(s.userId);
                return user?.name || "Someone";
            })
        );

        return results;
    },
});
