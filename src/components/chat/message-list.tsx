"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { format, isToday, isYesterday, isThisYear, isSameDay } from "date-fns";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, Check, CheckCheck, Loader2, User, Trash2, Smile, AlertCircle, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { MessageSkeleton } from "../ui/skeleton";

interface MessageListProps {
    conversationId: Id<"conversations">;
    failedMessages?: { content: string; timestamp: number }[];
    onRetry?: (content: string, timestamp: number) => void;
}

export function MessageList({ conversationId, failedMessages, onRetry }: MessageListProps) {
    const messages = useQuery(api.messages.list, { conversationId });
    const me = useQuery(api.users.getMe);
    const conversation = useQuery(api.conversations.getConversationById, { conversationId });
    const scrollRef = useRef<HTMLDivElement>(null);
    const [showScrollButton, setShowScrollButton] = useState(false);
    const [deleteMenu, setDeleteMenu] = useState<{ id: Id<"messages">; isMe: boolean } | null>(null);
    const [reactionPicker, setReactionPicker] = useState<Id<"messages"> | null>(null);
    const deleteMessage = useMutation(api.messages.deleteMessage);
    const toggleReaction = useMutation(api.messages.toggleReaction);

    const emojis = ["👍", "❤️", "😂", "😮", "😢"];

    const handleReaction = async (messageId: Id<"messages">, emoji: string) => {
        try {
            await toggleReaction({ messageId, emoji });
            setReactionPicker(null);
        } catch (err) {
            console.error("Failed to toggle reaction", err);
        }
    };

    const handleDelete = async (messageId: Id<"messages">, type: "me" | "everyone") => {
        try {
            await deleteMessage({ messageId, type });
            setDeleteMenu(null);
        } catch (err) {
            console.error("Failed to delete message", err);
        }
    };

    const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
        if (scrollRef.current) {
            scrollRef.current.scrollTo({
                top: scrollRef.current.scrollHeight,
                behavior,
            });
        }
    };

    useEffect(() => {
        // Initial scroll
        if (messages && messages.length > 0) {
            scrollToBottom("instant");
        }
    }, [conversationId, messages === undefined]);

    useEffect(() => {
        // Scroll on new message
        if (messages && messages.length > 0) {
            const el = scrollRef.current;
            if (el) {
                const lastMessage = messages[messages.length - 1];
                const isMe = lastMessage.senderId === me?._id;
                const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 150;

                // Auto-scroll if it's my own message OR I'm already near bottom
                if (isMe || isNearBottom) {
                    scrollToBottom("smooth");
                    setShowScrollButton(false);
                } else {
                    setShowScrollButton(true);
                }
            }
        }
    }, [messages?.length]);

    const handleScroll = () => {
        const el = scrollRef.current;
        if (el) {
            // Hide button if we reach the bottom manually
            const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 50;
            if (isAtBottom) setShowScrollButton(false);
        }
    };

    const formatMessageTime = (timestamp: number) => {
        const date = new Date(timestamp);
        if (isToday(date)) return format(date, "h:mm a");
        if (isYesterday(date)) return "Yesterday, " + format(date, "h:mm a");
        if (isThisYear(date)) return format(date, "MMM d, h:mm a");
        return format(date, "MMM d, yyyy, h:mm a");
    };

    const formatSeparatorDate = (timestamp: number) => {
        const date = new Date(timestamp);
        if (isToday(date)) return "Today";
        if (isYesterday(date)) return "Yesterday";
        if (isThisYear(date)) return format(date, "MMMM d");
        return format(date, "MMMM d, yyyy");
    };

    if (messages === undefined) {
        return <MessageSkeleton />;
    }

    return (
        <div className="h-full relative overflow-hidden bg-slate-50/20">
            <div
                ref={scrollRef}
                onScroll={handleScroll}
                className="h-full overflow-y-auto px-4 py-6 flex flex-col gap-4 scrollbar-thin scrollbar-thumb-slate-200"
            >
                {messages.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 opacity-50">
                        <div className="mb-4 text-4xl">👋</div>
                        <p className="text-sm font-medium text-slate-500">No messages yet. Say hi!</p>
                    </div>
                ) : (
                    messages.filter(m => !m.deletedFor?.includes(me?._id as any)).map((msg, index) => {
                        const isMe = msg.senderId === me?._id;
                        const filteredMessages = messages.filter(m => !m.deletedFor?.includes(me?._id as any));
                        const currentMsgIndex = filteredMessages.findIndex(m => m._id === msg._id);
                        const prevMsg = currentMsgIndex > 0 ? filteredMessages[currentMsgIndex - 1] : null;
                        const showDateSeparator = !prevMsg || !isSameDay(new Date(msg.timestamp), new Date(prevMsg.timestamp));
                        const showAvatar = currentMsgIndex === 0 || filteredMessages[currentMsgIndex - 1].senderId !== msg.senderId;

                        return (
                            <div key={msg._id} className="flex flex-col gap-4">
                                {showDateSeparator && (
                                    <div className="flex justify-center my-4">
                                        <span className="px-3 py-1 rounded-lg bg-white/80 backdrop-blur-sm border shadow-sm text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                                            {formatSeparatorDate(msg.timestamp)}
                                        </span>
                                    </div>
                                )}
                                <div
                                    className={cn(
                                        "flex items-end gap-2 max-w-[85%] md:max-w-[70%]",
                                        isMe ? "self-end flex-row-reverse" : "self-start"
                                    )}
                                >
                                    {!isMe && showAvatar && (
                                        <div className="w-8 h-8 rounded-full bg-indigo-100 shrink-0 mb-4 overflow-hidden border">
                                            {(isMe ? me?.imageUrl : conversation?.otherUser?.imageUrl) ? (
                                                <img
                                                    src={isMe ? me?.imageUrl : conversation?.otherUser?.imageUrl}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-indigo-50 text-indigo-400">
                                                    <User className="h-4 w-4" />
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    {!isMe && !showAvatar && <div className="w-8 shrink-0" />}

                                    <div className="flex flex-col gap-1">
                                        {conversation?.isGroup && !isMe && showAvatar && (
                                            <span className="text-[10px] font-black text-indigo-600 ml-1 uppercase tracking-wider">
                                                {msg.senderName}
                                            </span>
                                        )}
                                        <div
                                            className={cn(
                                                "px-4 py-2.5 rounded-2xl text-sm relative group",
                                                isMe
                                                    ? "bg-indigo-600 text-white rounded-br-none shadow-md shadow-indigo-600/10"
                                                    : "bg-white text-slate-800 rounded-bl-none border shadow-sm"
                                            )}
                                        >
                                            <p className={cn(
                                                "whitespace-pre-wrap wrap-break-word leading-relaxed",
                                                msg.deleted && "italic opacity-70"
                                            )}>
                                                {msg.content}
                                            </p>
                                            {!msg.deleted && (
                                                <div className={cn(
                                                    "absolute top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all z-20",
                                                    isMe ? "-left-20" : "-right-20"
                                                )}>
                                                    <button
                                                        onClick={() => setReactionPicker(reactionPicker === msg._id ? null : msg._id)}
                                                        className="p-2 text-slate-300 hover:text-indigo-500 transition-colors active:scale-90"
                                                        title="React"
                                                    >
                                                        <Smile className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => setDeleteMenu(deleteMenu?.id === msg._id ? null : { id: msg._id, isMe })}
                                                        className={cn(
                                                            "p-2 text-slate-300 hover:text-red-500 transition-colors active:scale-90",
                                                            deleteMenu?.id === msg._id ? "text-red-500" : ""
                                                        )}
                                                        title="Options"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            )}
                                            {reactionPicker === msg._id && (
                                                <div className={cn(
                                                    "absolute bottom-full mb-2 bg-white rounded-full shadow-2xl border border-slate-100 p-1 z-30 flex gap-1 animate-in fade-in zoom-in-50 duration-200",
                                                    isMe ? "right-0" : "left-0"
                                                )}>
                                                    {emojis.map((emoji) => (
                                                        <button
                                                            key={emoji}
                                                            onClick={() => handleReaction(msg._id, emoji)}
                                                            className="w-8 h-8 flex items-center justify-center hover:bg-slate-50 rounded-full transition-all hover:scale-125 text-lg"
                                                        >
                                                            {emoji}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                            {deleteMenu?.id === msg._id && (
                                                <div className={cn(
                                                    "absolute bottom-full mb-2 bg-white rounded-2xl shadow-2xl border border-slate-100 p-1.5 z-30 min-w-max animate-in fade-in slide-in-from-bottom-2",
                                                    isMe ? "right-0" : "left-0"
                                                )}>
                                                    <button
                                                        onClick={() => handleDelete(msg._id, "me")}
                                                        className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-xl transition-colors flex items-center gap-2"
                                                    >
                                                        Delete for me
                                                    </button>
                                                    {isMe && (
                                                        <button
                                                            onClick={() => handleDelete(msg._id, "everyone")}
                                                            className="w-full text-left px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-colors flex items-center gap-2"
                                                        >
                                                            Delete for everyone
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                            <div className={cn(
                                                "flex items-center gap-1 mt-1 justify-end",
                                                isMe ? "text-indigo-100/70" : "text-slate-400"
                                            )}>
                                                <span className="text-[10px]">
                                                    {formatMessageTime(msg.timestamp)}
                                                </span>
                                                {isMe && (
                                                    <span className={cn(
                                                        "transition-colors duration-300",
                                                        msg.isRead ? "text-cyan-300" : "text-indigo-100/70"
                                                    )}>
                                                        {msg.isRead ? <CheckCheck className="h-3 w-3" /> : <Check className="h-3 w-3" />}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        {/* Reactions Display */}
                                        {msg.reactions && msg.reactions.length > 0 && (
                                            <div className={cn(
                                                "flex flex-wrap gap-1 mt-1.5",
                                                isMe ? "justify-end" : "justify-start"
                                            )}>
                                                {(() => {
                                                    const groups = msg.reactions.reduce((acc: any, r: any) => {
                                                        acc[r.emoji] = (acc[r.emoji] || 0) + 1;
                                                        return acc;
                                                    }, {});
                                                    return Object.entries(groups).map(([emoji, count]) => {
                                                        const hasReacted = msg.reactions?.some((r: any) => r.emoji === emoji && r.userId === me?._id);
                                                        return (
                                                            <button
                                                                key={emoji}
                                                                onClick={() => handleReaction(msg._id, emoji)}
                                                                className={cn(
                                                                    "flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] border transition-all active:scale-90",
                                                                    hasReacted
                                                                        ? "bg-indigo-50 border-indigo-200 text-indigo-700 font-bold"
                                                                        : "bg-white border-slate-100 text-slate-600 hover:border-slate-200"
                                                                )}
                                                            >
                                                                <span>{emoji}</span>
                                                                {count as number > 1 && <span>{count as number}</span>}
                                                            </button>
                                                        );
                                                    });
                                                })()}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}

                {/* Failed Messages */}
                {failedMessages?.map((msg) => (
                    <div key={msg.timestamp} className="flex flex-col gap-1 items-end self-end max-w-[85%] md:max-w-[70%] animate-in fade-in slide-in-from-right-2">
                        <div className="bg-slate-200 text-slate-500 px-4 py-2.5 rounded-2xl rounded-br-none text-sm relative border border-slate-300 opacity-80">
                            <p className="whitespace-pre-wrap wrap-break-word leading-relaxed">
                                {msg.content}
                            </p>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-red-500 font-medium">
                            <span className="flex items-center gap-1">
                                <AlertCircle className="h-3 w-3" />
                                Failed to send
                            </span>
                            <button
                                onClick={() => onRetry?.(msg.content, msg.timestamp)}
                                className="flex items-center gap-1 text-indigo-600 hover:text-indigo-700 font-bold bg-white px-2 py-0.5 rounded-full border border-indigo-100 shadow-sm transition-colors"
                            >
                                <RotateCcw className="h-3 w-3" />
                                Retry
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {showScrollButton && (
                <button
                    onClick={() => scrollToBottom()}
                    className="absolute bottom-4 right-4 bg-indigo-600 text-white p-2 rounded-full shadow-xl hover:scale-110 active:scale-95 transition-all animate-bounce flex items-center gap-2 px-3 text-xs font-medium"
                >
                    <ArrowDown className="h-4 w-4" />
                    New messages
                </button>
            )}
        </div>
    );
}
