"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { X, Search, User, Loader2, Users } from "lucide-react";
import { cn } from "@/lib/utils";

interface CreateGroupModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (id: Id<"conversations">) => void;
}

export function CreateGroupModal({ isOpen, onClose, onSelect }: CreateGroupModalProps) {
    const [name, setName] = useState("");
    const [search, setSearch] = useState("");
    const [selectedUsers, setSelectedUsers] = useState<Id<"users">[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const users = useQuery(api.users.getUsers, { search });
    const createGroup = useMutation(api.conversations.createGroup);

    if (!isOpen) return null;

    const toggleUser = (userId: Id<"users">) => {
        setSelectedUsers(prev =>
            prev.includes(userId)
                ? prev.filter(id => id !== userId)
                : [...prev, userId]
        );
    };

    const handleCreate = async () => {
        if (!name || selectedUsers.length === 0) return;

        setIsSubmitting(true);
        try {
            const conversationId = await createGroup({
                name,
                participantIds: selectedUsers,
            });
            onSelect(conversationId);
            onClose();
            setName("");
            setSelectedUsers([]);
        } catch (err) {
            console.error("Failed to create group", err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-4 duration-300">
                <div className="p-6 border-b flex items-center justify-between bg-white sticky top-0 z-10">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
                            <Users className="h-5 w-5" />
                        </div>
                        <h2 className="text-xl font-bold text-slate-900">New Group</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto scrollbar-thin">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
                            Group Name
                        </label>
                        <input
                            autoFocus
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter group name..."
                            className="w-full px-4 py-3 bg-slate-50 border rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                        />
                    </div>

                    <div className="space-y-4">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
                            Add Members ({selectedUsers.length})
                        </label>
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search users to add..."
                                className="w-full pl-10 pr-4 py-2 bg-slate-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
                            />
                        </div>

                        <div className="space-y-1">
                            {users === undefined ? (
                                <div className="flex justify-center p-4">
                                    <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
                                </div>
                            ) : users.length === 0 ? (
                                <p className="text-center py-4 text-sm text-slate-500 font-medium">No users found</p>
                            ) : (
                                users.map((user) => (
                                    <button
                                        key={user._id}
                                        onClick={() => toggleUser(user._id)}
                                        className={cn(
                                            "w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left group border border-transparent",
                                            selectedUsers.includes(user._id)
                                                ? "bg-indigo-50 border-indigo-100"
                                                : "hover:bg-slate-50"
                                        )}
                                    >
                                        <div className="relative">
                                            {user.imageUrl ? (
                                                <img src={user.imageUrl} className="h-10 w-10 rounded-full object-cover border" />
                                            ) : (
                                                <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center border">
                                                    <User className="h-5 w-5 text-slate-400" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-sm text-slate-900 truncate">{user.name}</p>
                                            <p className="text-xs text-slate-500 truncate">{user.email}</p>
                                        </div>
                                        <div className={cn(
                                            "h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all",
                                            selectedUsers.includes(user._id)
                                                ? "bg-indigo-600 border-indigo-600"
                                                : "border-slate-200"
                                        )}>
                                            {selectedUsers.includes(user._id) && (
                                                <div className="h-2 w-2 bg-white rounded-full" />
                                            )}
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-slate-50/50 flex gap-3 sticky bottom-0 border-t backdrop-blur-md">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-3 bg-white border border-slate-200 text-slate-700 rounded-2xl font-bold hover:bg-slate-50 transition-all active:scale-95 text-sm"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleCreate}
                        disabled={!name || selectedUsers.length === 0 || isSubmitting}
                        className="flex-[2] px-4 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-600/20 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:scale-100 transition-all text-sm flex items-center justify-center gap-2"
                    >
                        {isSubmitting ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                            "Create Group"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
