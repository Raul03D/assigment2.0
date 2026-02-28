"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { MoreVertical, Trash2, Ban, BellOff, Bell, Image as ImageIcon, FileText, ShieldAlert, Loader2 } from "lucide-react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface MoreOptionsMenuProps {
    conversationId: Id<"conversations">;
    otherUserId: Id<"users">;
}

export function MoreOptionsMenu({ conversationId, otherUserId }: MoreOptionsMenuProps) {
    const me = useQuery(api.users.getMe);
    const conversations = useQuery(api.conversations.getConversations);
    const conversation = conversations?.find(c => c._id === conversationId);

    const clearChat = useMutation(api.messages.clearChat);
    const toggleMute = useMutation(api.conversations.toggleMute);
    const toggleBlock = useMutation(api.users.toggleBlockUser);

    const [isLoading, setIsLoading] = useState(false);
    const [showMediaPlaceholder, setShowMediaPlaceholder] = useState(false);

    const isMuted = conversation?.mutedBy?.includes(me?._id as any);
    const isBlocked = me?.blockedUserIds?.includes(otherUserId);

    const handleClearChat = async () => {
        if (!confirm("Are you sure you want to clear all messages? This cannot be undone.")) return;
        setIsLoading(true);
        try {
            await clearChat({ conversationId });
        } finally {
            setIsLoading(false);
        }
    };

    const handleToggleMute = async () => {
        await toggleMute({ conversationId });
    };

    const handleToggleBlock = async () => {
        const action = isBlocked ? "unblock" : "block";
        if (!confirm(`Are you sure you want to ${action} this user?`)) return;
        await toggleBlock({ targetId: otherUserId });
    };

    return (
        <>
            <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                    <button className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
                        <MoreVertical className="h-5 w-5" />
                    </button>
                </DropdownMenu.Trigger>

                <DropdownMenu.Portal>
                    <DropdownMenu.Content
                        className="z-[60] min-w-[200px] bg-white rounded-2xl p-2 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-200"
                        sideOffset={8}
                        align="end"
                    >
                        <DropdownMenu.Item
                            onClick={() => setShowMediaPlaceholder(true)}
                            className="flex items-center gap-3 px-3 py-2.5 text-sm text-slate-700 rounded-xl hover:bg-slate-50 outline-none cursor-pointer transition-colors"
                        >
                            <ImageIcon className="h-4 w-4 text-indigo-500" />
                            Shared Media
                        </DropdownMenu.Item>

                        <DropdownMenu.Item
                            onClick={handleToggleMute}
                            className="flex items-center gap-3 px-3 py-2.5 text-sm text-slate-700 rounded-xl hover:bg-slate-50 outline-none cursor-pointer transition-colors"
                        >
                            {isMuted ? (
                                <>
                                    <Bell className="h-4 w-4 text-emerald-500" />
                                    Unmute Notifications
                                </>
                            ) : (
                                <>
                                    <BellOff className="h-4 w-4 text-slate-400" />
                                    Mute Notifications
                                </>
                            )}
                        </DropdownMenu.Item>

                        <DropdownMenu.Separator className="h-px bg-slate-100 my-1" />

                        <DropdownMenu.Item
                            onClick={handleClearChat}
                            className="flex items-center gap-3 px-3 py-2.5 text-sm text-red-600 rounded-xl hover:bg-red-50 outline-none cursor-pointer transition-colors"
                        >
                            <Trash2 className="h-4 w-4" />
                            Clear Chat History
                        </DropdownMenu.Item>

                        <DropdownMenu.Item
                            onClick={handleToggleBlock}
                            className="flex items-center gap-3 px-3 py-2.5 text-sm text-red-600 rounded-xl hover:bg-red-50 outline-none cursor-pointer transition-colors"
                        >
                            <Ban className="h-4 w-4" />
                            {isBlocked ? "Unblock User" : "Block & Report"}
                        </DropdownMenu.Item>
                    </DropdownMenu.Content>
                </DropdownMenu.Portal>
            </DropdownMenu.Root>

            {/* Media Placeholder Modal */}
            {showMediaPlaceholder && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center space-y-4 shadow-2xl">
                        <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto">
                            <ImageIcon className="h-8 w-8 text-indigo-500" />
                        </div>
                        <h3 className="text-xl font-bold">Shared Media</h3>
                        <p className="text-slate-500 text-sm">
                            Media sharing is coming soon! You'll be able to see all photos and files sent in this chat here.
                        </p>
                        <button
                            onClick={() => setShowMediaPlaceholder(false)}
                            className="w-full py-3 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all active:scale-95"
                        >
                            Got it
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
