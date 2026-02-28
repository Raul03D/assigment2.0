"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { ChevronLeft, MoreVertical, Phone, Video, Loader2, User, AlertTriangle, Users } from "lucide-react";
import { MessageList } from "./message-list";
import { MessageInput } from "./message-input";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { UserDetailModal } from "./user-detail-modal";
import { CallModal } from "./call-modal";
import { MoreOptionsMenu } from "./more-options-menu";
import { Skeleton } from "../ui/skeleton";
import { GroupDetailModal } from "./group-detail-modal";

interface ChatWindowProps {
    conversationId: Id<"conversations"> | null;
    onBack: () => void;
}

export function ChatWindow({ conversationId, onBack }: ChatWindowProps) {
    const conversations = useQuery(api.conversations.getConversations);
    const conversation = conversations?.find((c) => c._id === conversationId);
    const markRead = useMutation(api.messages.markRead);
    const typingUsers = useQuery(api.typing.getTyping, conversationId ? { conversationId } : "skip");
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [callConfig, setCallConfig] = useState<{ type: "voice" | "video"; isOpen: boolean }>({
        type: "voice",
        isOpen: false,
    });
    const [failedMessages, setFailedMessages] = useState<{ content: string; timestamp: number }[]>([]);

    const handleSendError = (content: string) => {
        setFailedMessages(prev => [...prev, { content, timestamp: Date.now() }]);
    };

    const handleRetry = (content: string, timestamp: number) => {
        setFailedMessages(prev => prev.filter(m => m.timestamp !== timestamp));
        // We'll pass this down to MessageList which will trigger the retry via MessageInput event or direct mutation
    };

    useEffect(() => {
        if (conversationId && conversation?.unreadCount && conversation.unreadCount > 0) {
            markRead({ conversationId });
        }
    }, [conversationId, conversation?.unreadCount, markRead]);

    if (!conversationId) {
        return (
            <div className="hidden md:flex flex-1 flex-col items-center justify-center bg-slate-50/30">
                <div className="flex flex-col items-center gap-4 text-center max-w-sm px-6">
                    <div className="p-6 rounded-full bg-white shadow-xl shadow-indigo-500/5">
                        <svg
                            className="w-16 h-16 text-indigo-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                            />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900">Your Messages</h2>
                    <p className="text-slate-500">
                        Select a conversation from the sidebar or start a new one to begin chatting.
                    </p>
                </div>
            </div>
        );
    }

    if (!conversation) {
        return (
            <div className="flex-1 flex flex-col h-full bg-white">
                <header className="h-16 flex items-center justify-between px-4 border-b bg-white/80">
                    <div className="flex items-center gap-3">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-20" />
                        </div>
                    </div>
                </header>
                <div className="flex-1 p-4 flex flex-col gap-4">
                    {[...Array(6)].map((_, i) => (
                        <Skeleton
                            key={i}
                            className={cn(
                                "h-12 w-[250px] rounded-2xl",
                                i % 2 === 0 ? "self-start" : "self-end"
                            )}
                        />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className={cn(
            "flex-1 flex flex-col h-full bg-white relative",
            !conversationId ? "hidden md:flex" : "flex"
        )}>
            {/* Header */}
            <header className="h-16 flex items-center justify-between px-4 border-b bg-white/80 backdrop-blur-md sticky top-0 z-20">
                <div className="flex items-center gap-3">
                    <button
                        onClick={onBack}
                        className="md:hidden p-2 hover:bg-slate-100 rounded-full transition-colors"
                    >
                        <ChevronLeft className="h-6 w-6 text-slate-600" />
                    </button>

                    <div
                        className="flex items-center gap-3 cursor-pointer group"
                        onClick={() => setIsDetailOpen(true)}
                    >
                        <div className="relative">
                            {conversation.isGroup ? (
                                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center border-2 border-white shadow-sm transition-all group-hover:scale-110">
                                    <Users className="h-5 w-5 text-white" />
                                </div>
                            ) : conversation.otherUser?.imageUrl ? (
                                <img
                                    src={conversation.otherUser.imageUrl}
                                    className="h-10 w-10 rounded-full object-cover border-2 border-slate-100 group-hover:border-indigo-400 transition-all shadow-sm"
                                />
                            ) : (
                                <div className="h-10 w-10 rounded-full bg-slate-100 border-2 border-slate-100 flex items-center justify-center group-hover:border-indigo-400 transition-all shadow-sm text-slate-400">
                                    <User className="h-5 w-5" />
                                </div>
                            )}
                            {!conversation.isGroup && conversation.otherUser?.isOnline && (
                                <span className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 border-2 border-white rounded-full shadow-sm" />
                            )}
                        </div>

                        <div>
                            <h3 className="font-bold text-slate-900 leading-none mb-1 text-sm md:text-base group-hover:text-indigo-600 transition-colors">
                                {conversation.isGroup ? conversation.name : conversation.otherUser?.name}
                            </h3>
                            {typingUsers && typingUsers.length > 0 ? (
                                <div className="flex items-center gap-1">
                                    <p className="text-[10px] md:text-xs text-indigo-600 font-bold animate-pulse truncate max-w-[150px]">
                                        {typingUsers.length <= 2
                                            ? `${typingUsers.join(" & ")} ${typingUsers.length === 1 ? "is" : "are"} typing`
                                            : `${typingUsers[0]} & ${typingUsers.length - 1} others are typing`
                                        }
                                    </p>
                                    <div className="flex gap-0.5 mt-1">
                                        <span className="w-0.5 h-0.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                        <span className="w-0.5 h-0.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                        <span className="w-0.5 h-0.5 bg-indigo-600 rounded-full animate-bounce"></span>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-[10px] md:text-xs text-slate-500 font-medium">
                                    {conversation.isGroup
                                        ? `${conversation.participantIds.length} members • ${conversation.onlineCount || 0} online`
                                        : conversation.otherUser?.isOnline ? "Online Now" : "Offline"
                                    }
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {conversation.isGroup ? (
                    <GroupDetailModal
                        group={conversation as any}
                        isOpen={isDetailOpen}
                        onClose={() => setIsDetailOpen(false)}
                    />
                ) : (
                    <UserDetailModal
                        user={conversation.otherUser as any}
                        isOpen={isDetailOpen}
                        onClose={() => setIsDetailOpen(false)}
                    />
                )}

                <div className="flex items-center gap-1 md:gap-2">
                    <button
                        onClick={() => setCallConfig({ type: "voice", isOpen: true })}
                        className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors hidden sm:block"
                    >
                        <Phone className="h-5 w-5" />
                    </button>
                    <button
                        onClick={() => setCallConfig({ type: "video", isOpen: true })}
                        className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors hidden sm:block"
                    >
                        <Video className="h-5 w-5" />
                    </button>
                    <MoreOptionsMenu
                        conversationId={conversationId}
                        otherUserId={conversation.otherUser?._id as any}
                    />
                </div>
            </header>

            <CallModal
                isOpen={callConfig.isOpen}
                onClose={() => setCallConfig(prev => ({ ...prev, isOpen: false }))}
                type={callConfig.type}
                otherUser={conversation.otherUser as any}
            />

            {/* Messages */}
            <div className="flex-1 overflow-hidden relative">
                <MessageList
                    conversationId={conversationId}
                    failedMessages={failedMessages}
                    onRetry={(content, ts) => {
                        setFailedMessages(prev => prev.filter(m => m.timestamp !== ts));
                        // Since we don't have direct access to MessageInput's handleSend, 
                        // we can either move handleSend here or use a custom event.
                        // Let's use a custom event for simplicity in this decoupled structure.
                        window.dispatchEvent(new CustomEvent("retry-message", { detail: content }));
                    }}
                />
            </div>

            {/* Footer / Input */}
            <footer className="p-4 bg-white border-t">
                <MessageInput
                    conversationId={conversationId}
                    onSendError={handleSendError}
                />
            </footer>
        </div>
    );
}
