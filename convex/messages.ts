import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const send = mutation({
    args: {
        conversationId: v.id("conversations"),
        content: v.string(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthorized");

        const me = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!me) throw new Error("User not found");

        const messageId = await ctx.db.insert("messages", {
            conversationId: args.conversationId,
            senderId: me._id,
            content: args.content,
            timestamp: Date.now(),
            isRead: false,
        });

        await ctx.db.patch(args.conversationId, {
            lastMessageId: messageId,
        });

        return messageId;
    },
});

export const list = query({
    args: { conversationId: v.id("conversations") },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return [];

        const messages = await ctx.db
            .query("messages")
            .withIndex("by_conversationId", (q) => q.eq("conversationId", args.conversationId))
            .collect();

        return await Promise.all(
            messages.map(async (msg) => {
                const sender = await ctx.db.get(msg.senderId);
                return {
                    ...msg,
                    senderName: sender?.name || "Unknown User",
                };
            })
        );
    },
});

export const markRead = mutation({
    args: { conversationId: v.id("conversations") },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) return;

        const me = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!me) return;

        const unreadMessages = await ctx.db
            .query("messages")
            .withIndex("by_conversationId", (q) => q.eq("conversationId", args.conversationId))
            .filter((q) => q.and(
                q.neq(q.field("senderId"), me._id),
                q.eq(q.field("isRead"), false)
            ))
            .collect();

        for (const msg of unreadMessages) {
            await ctx.db.patch(msg._id, { isRead: true });
        }
    },
});

export const clearChat = mutation({
    args: { conversationId: v.id("conversations") },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthorized");

        const messages = await ctx.db
            .query("messages")
            .withIndex("by_conversationId", (q) => q.eq("conversationId", args.conversationId))
            .collect();

        for (const msg of messages) {
            await ctx.db.delete(msg._id);
        }

        // Also reset lastMessageId in conversation
        await ctx.db.patch(args.conversationId, {
            lastMessageId: undefined,
        });
    },
});

export const deleteMessage = mutation({
    args: {
        messageId: v.id("messages"),
        type: v.union(v.literal("me"), v.literal("everyone"))
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthorized");

        const me = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!me) throw new Error("User not found");

        const message = await ctx.db.get(args.messageId);
        if (!message) throw new Error("Message not found");

        if (args.type === "everyone") {
            if (message.senderId !== me._id) {
                throw new Error("You can only delete for everyone messages you sent");
            }
            await ctx.db.patch(args.messageId, {
                deleted: true,
                content: "This message was deleted",
            });
        } else {
            const deletedFor = message.deletedFor || [];
            if (!deletedFor.includes(me._id)) {
                await ctx.db.patch(args.messageId, {
                    deletedFor: [...deletedFor, me._id],
                });
            }
        }
    },
});

export const toggleReaction = mutation({
    args: {
        messageId: v.id("messages"),
        emoji: v.string(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();
        if (!identity) throw new Error("Unauthorized");

        const me = await ctx.db
            .query("users")
            .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
            .unique();

        if (!me) throw new Error("User not found");

        const message = await ctx.db.get(args.messageId);
        if (!message) throw new Error("Message not found");

        const reactions = message.reactions || [];
        const existingIndex = reactions.findIndex(
            (r) => r.userId === me._id && r.emoji === args.emoji
        );

        if (existingIndex > -1) {
            // Remove reaction
            const newReactions = [...reactions];
            newReactions.splice(existingIndex, 1);
            await ctx.db.patch(args.messageId, { reactions: newReactions });
        } else {
            // Add reaction
            await ctx.db.patch(args.messageId, {
                reactions: [...reactions, { userId: me._id, emoji: args.emoji }],
            });
        }
    },
});
