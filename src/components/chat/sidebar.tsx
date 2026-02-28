"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Search, Plus, Loader2, MessageCircle, User, Users } from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { ProfileModal } from "./profile-modal";
import { SidebarSkeleton } from "../ui/skeleton";
import { CreateGroupModal } from "./create-group-modal";

interface SidebarProps {
    selectedId: Id<"conversations"> | null;
    onSelect: (id: Id<"conversations">) => void;
}

export function Sidebar({ selectedId, onSelect }: SidebarProps) {
    const [search, setSearch] = useState("");
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
    const conversations = useQuery(api.conversations.getConversations);
    const users = useQuery(api.users.getUsers, { search });
    const createConversation = useMutation(api.conversations.createOrGetConversation);

    const handleCreateChat = async (userId: Id<"users">) => {
        const id = await createConversation({ participantId: userId });
        onSelect(id);
        setSearch("");
    };

    const totalUnread = conversations?.reduce((acc, conv) => acc + (conv.unreadCount || 0), 0) || 0;

    return (
        <aside className={cn(
            "flex flex-col border-r h-full bg-slate-50/50 transition-all",
            selectedId ? "w-0 md:w-80 overflow-hidden" : "w-full md:w-80"
        )}>
            {/* Header */}
            <div className="p-4 border-b flex items-center justify-between bg-white/50 backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                        Chats
                    </h2>
                    {totalUnread > 0 && (
                        <span className="bg-indigo-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-lg shadow-indigo-600/20 animate-pulse">
                            {totalUnread}
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsCreateGroupOpen(true)}
                        className="p-2 hover:bg-indigo-50 rounded-full transition-colors text-indigo-600"
                        title="New Group"
                    >
                        <Plus className="h-5 w-5" />
                    </button>
                    <button
                        onClick={() => setIsProfileOpen(true)}
                        className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500"
                    >
                        <User className="h-5 w-5" />
                    </button>
                    <UserButton afterSignOutUrl="/" />
                </div>
            </div>

            <ProfileModal
                isOpen={isProfileOpen}
                onClose={() => setIsProfileOpen(false)}
            />

            <CreateGroupModal
                isOpen={isCreateGroupOpen}
                onClose={() => setIsCreateGroupOpen(false)}
                onSelect={onSelect}
            />

            {/* Search */}
            <div className="p-4">
                <div className="relative group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-indigo-600 transition-colors" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search users..."
                        className="w-full pl-10 pr-4 py-2 bg-white border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
                    />
                </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto px-2 space-y-1">
                {search ? (
                    <div className="space-y-1">
                        <p className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                            People
                        </p>
                        {users === undefined ? (
                            <SidebarSkeleton />
                        ) : users.length === 0 ? (
                            <p className="px-2 py-4 text-sm text-muted-foreground text-center">
                                No users found
                            </p>
                        ) : (
                            users.map((user) => (
                                <button
                                    key={user._id}
                                    onClick={() => handleCreateChat(user._id)}
                                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white hover:shadow-sm transition-all text-left group"
                                >
                                    <div className="relative">
                                        {user.imageUrl ? (
                                            <img src={user.imageUrl} className="h-10 w-10 rounded-full object-cover border" />
                                        ) : (
                                            <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center border">
                                                <User className="h-5 w-5 text-slate-400" />
                                            </div>
                                        )}
                                        {user.isOnline && (
                                            <span className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 border-2 border-white rounded-full" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-sm text-slate-900 group-hover:text-indigo-600 transition-colors">{user.name}</p>
                                        <p className="text-xs text-muted-foreground truncate italic">
                                            {user.bio || user.email}
                                        </p>
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                ) : (
                    <div className="space-y-1">
                        {conversations === undefined ? (
                            <SidebarSkeleton />
                        ) : conversations.length === 0 ? (
                            <div className="flex flex-col items-center justify-center p-12 text-center space-y-3">
                                <div className="bg-indigo-50 p-4 rounded-full">
                                    <MessageCircle className="h-8 w-8 text-indigo-500" />
                                </div>
                                <div>
                                    <p className="font-semibold text-slate-900">No conversations</p>
                                    <p className="text-sm text-muted-foreground">Start searching for people to message</p>
                                </div>
                            </div>
                        ) : (
                            conversations.map((conv) => (
                                <button
                                    key={conv._id}
                                    onClick={() => onSelect(conv._id)}
                                    className={cn(
                                        "w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left relative group",
                                        selectedId === conv._id
                                            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                                            : "hover:bg-white hover:shadow-sm"
                                    )}
                                >
                                    <div className="relative">
                                        {conv.isGroup ? (
                                            <div className={cn(
                                                "h-12 w-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center border shadow-inner",
                                                selectedId === conv._id ? "border-white/20" : "border-indigo-100"
                                            )}>
                                                <Users className={cn("h-6 w-6", selectedId === conv._id ? "text-white" : "text-white/90")} />
                                            </div>
                                        ) : conv.otherUser?.imageUrl ? (
                                            <img
                                                src={conv.otherUser.imageUrl}
                                                className={cn("h-12 w-12 rounded-full object-cover border", selectedId === conv._id ? "border-white/20" : "")}
                                            />
                                        ) : (
                                            <div className={cn("h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center border", selectedId === conv._id ? "bg-white/20 border-white/10" : "")}>
                                                <User className={cn("h-6 w-6", selectedId === conv._id ? "text-white" : "text-indigo-400")} />
                                            </div>
                                        )}
                                        {!conv.isGroup && conv.otherUser?.isOnline && (
                                            <span className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 bg-green-500 border-2 border-white rounded-full shadow-sm" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between mb-0.5">
                                            <p className={cn("font-bold text-sm truncate", selectedId === conv._id ? "text-white" : "text-slate-900")}>
                                                {conv.isGroup ? conv.name : conv.otherUser?.name}
                                            </p>
                                            {conv.lastMessage && (
                                                <p className={cn("text-[10px]", selectedId === conv._id ? "text-indigo-100" : "text-muted-foreground")}>
                                                    {formatDistanceToNow(conv.lastMessage.timestamp, { addSuffix: false })}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex items-center justify-between gap-2">
                                            <p className={cn("text-xs truncate flex-1 font-medium", selectedId === conv._id ? "text-indigo-100" : "text-slate-500")}>
                                                {conv.isGroup && <span className="text-[10px] uppercase tracking-tighter opacity-70 mr-1 font-black">{conv.memberCount} members •</span>}
                                                {conv.lastMessage?.content || "No messages yet"}
                                            </p>
                                            {conv.unreadCount > 0 && selectedId !== conv._id && (
                                                <div className="relative">
                                                    <span className="h-5 min-w-[20px] px-1.5 bg-indigo-600 text-white text-[10px] font-extrabold rounded-full flex items-center justify-center shadow-lg shadow-indigo-600/20 animate-in zoom-in duration-300">
                                                        {conv.unreadCount}
                                                    </span>
                                                    <span className="absolute inset-0 bg-indigo-600 rounded-full animate-ping opacity-25" />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                )}
            </div>
        </aside>
    );
}
