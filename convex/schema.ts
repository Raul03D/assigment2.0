import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    users: defineTable({
        name: v.string(),
        email: v.string(),
        imageUrl: v.string(),
        clerkId: v.string(),
        isOnline: v.boolean(),
        lastSeen: v.number(),
        bio: v.optional(v.string()),
        blockedUserIds: v.optional(v.array(v.id("users"))),
    })
        .index("by_clerkId", ["clerkId"])
        .index("by_email", ["email"]),

    conversations: defineTable({
        participantIds: v.array(v.id("users")),
        lastMessageId: v.optional(v.id("messages")),
        mutedBy: v.optional(v.array(v.id("users"))),
        isGroup: v.optional(v.boolean()),
        name: v.optional(v.string()),
        groupImage: v.optional(v.string()),
        adminId: v.optional(v.id("users")),
    }).index("by_participants", ["participantIds"]),

    messages: defineTable({
        conversationId: v.id("conversations"),
        senderId: v.id("users"),
        content: v.string(),
        timestamp: v.number(),
        isRead: v.boolean(),
        deleted: v.optional(v.boolean()),
        deletedFor: v.optional(v.array(v.id("users"))),
        reactions: v.optional(v.array(v.object({
            userId: v.id("users"),
            emoji: v.string(),
        }))),
    }).index("by_conversationId", ["conversationId"]),

    typingStatus: defineTable({
        conversationId: v.id("conversations"),
        userId: v.id("users"),
        isTyping: v.boolean(),
        lastUpdated: v.number(),
    }).index("by_conversation_user", ["conversationId", "userId"]),

    presence: defineTable({
        userId: v.id("users"),
        lastSeen: v.number(),
    }).index("by_userId", ["userId"]),
});
