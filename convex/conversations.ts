import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const createOrGetConversation = mutation({
    args: { participantId: v.id("users") },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthorized");

        const me = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!me) throw new Error("User not found");

        const participants = [me._id, args.participantId].sort();

        const existing = await ctx.db
            .query("conversations")
            .filter((q) => q.eq(q.field("participantIds"), participants))
            .first();

        if (existing) return existing._id;

        return await ctx.db.insert("conversations", {
            participantIds: participants,
        });
    },
});

export const createGroup = mutation({
    args: {
        name: v.string(),
        participantIds: v.array(v.id("users")),
        groupImage: v.optional(v.string()),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthorized");

        const me = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!me) throw new Error("User not found");

        const participants = [...new Set([...args.participantIds, me._id])];

        return await ctx.db.insert("conversations", {
            participantIds: participants,
            isGroup: true,
            name: args.name,
            groupImage: args.groupImage,
            adminId: me._id,
        });
    },
});

export const getConversations = query({
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return [];

        const me = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!me) return [];

        const conversations = await ctx.db
            .query("conversations")
            .collect();

        const myConversations = conversations.filter(c => c.participantIds.includes(me._id));

        const results = await Promise.all(
            myConversations.map(async (conv) => {
                const otherId = conv.isGroup ? null : conv.participantIds.find((id) => id !== me._id);
                const otherUser = otherId ? await ctx.db.get(otherId) : null;
                const lastMessage = conv.lastMessageId
                    ? await ctx.db.get(conv.lastMessageId)
                    : null;

                // Count unread messages
                const unreadCount = await ctx.db
                    .query("messages")
                    .withIndex("by_conversationId", (q) => q.eq("conversationId", conv._id))
                    .filter((q) => q.and(
                        q.neq(q.field("senderId"), me._id),
                        q.eq(q.field("isRead"), false)
                    ))
                    .collect();

                const participants = await Promise.all(
                    conv.participantIds.map(async (id) => await ctx.db.get(id))
                );
                const onlineCount = participants.filter(p => p?.isOnline).length;

                return {
                    ...conv,
                    otherUser,
                    lastMessage,
                    unreadCount: unreadCount.length,
                    memberCount: conv.participantIds.length,
                    onlineCount,
                    participants,
                };
            })
        );

        return results.sort((a, b) => {
            const aTime = a.lastMessage?.timestamp || a._creationTime;
            const bTime = b.lastMessage?.timestamp || b._creationTime;
            return bTime - aTime;
        });
    },
});

export const getConversationById = query({
    args: { conversationId: v.id("conversations") },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return null;

        const me = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();
        if (!me) return null;

        const conv = await ctx.db.get(args.conversationId);
        if (!conv) return null;

        const otherId = conv.isGroup ? null : conv.participantIds.find((id) => id !== me._id);
        const otherUser = otherId ? await ctx.db.get(otherId) : null;

        const participants = await Promise.all(
            conv.participantIds.map(async (id) => await ctx.db.get(id))
        );

        return {
            ...conv,
            otherUser,
            participants,
        };
    },
});

export const toggleMute = mutation({
    args: { conversationId: v.id("conversations") },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthorized");

        const me = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();
        if (!me) throw new Error("User not found");

        const conv = await ctx.db.get(args.conversationId);
        if (!conv) throw new Error("Conversation not found");

        const mutedBy = conv.mutedBy || [];
        const isMuted = mutedBy.includes(me._id);

        if (isMuted) {
            await ctx.db.patch(args.conversationId, {
                mutedBy: mutedBy.filter(id => id !== me._id),
            });
        } else {
            await ctx.db.patch(args.conversationId, {
                mutedBy: [...mutedBy, me._id],
            });
        }
    },
});
