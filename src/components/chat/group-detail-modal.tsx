"use client";

import { X, User, Users, ShieldCheck } from "lucide-react";
import { Id } from "../../../convex/_generated/dataModel";
import { cn } from "@/lib/utils";

interface GroupDetailModalProps {
    group: {
        name?: string;
        participantIds: Id<"users">[];
        participants?: ({
            _id: Id<"users">;
            name: string;
            imageUrl: string;
            isOnline: boolean;
            email: string;
            bio?: string;
        } | null)[];
        adminId?: Id<"users">;
    } | null;
    isOpen: boolean;
    onClose: () => void;
}

export function GroupDetailModal({ group, isOpen, onClose }: GroupDetailModalProps) {
    if (!isOpen || !group) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="h-32 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 relative flex-shrink-0">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-1.5 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors z-10"
                    >
                        <X className="h-5 w-5" />
                    </button>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center shadow-2xl">
                            <Users className="h-10 w-10 text-white" />
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="px-6 py-6 space-y-6 overflow-y-auto scrollbar-thin">
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-slate-900">{group.name}</h2>
                        <p className="text-sm text-slate-500 font-medium mt-1">
                            Group • {group.participantIds.length} members
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between px-1">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                Members
                            </h3>
                            <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-bold">
                                {group.participants?.filter(p => p?.isOnline).length || 0} online
                            </span>
                        </div>

                        <div className="space-y-2">
                            {group.participants?.map((participant) => {
                                if (!participant) return null;
                                const isAdmin = group.adminId === participant._id;

                                return (
                                    <div
                                        key={participant._id}
                                        className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100 group"
                                    >
                                        <div className="relative">
                                            {participant.imageUrl ? (
                                                <img
                                                    src={participant.imageUrl}
                                                    className="w-10 h-10 rounded-full object-cover border"
                                                    alt={participant.name}
                                                />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 border">
                                                    <User className="h-5 w-5" />
                                                </div>
                                            )}
                                            {participant.isOnline && (
                                                <span className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 border-2 border-white rounded-full shadow-sm" />
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <p className="text-sm font-bold text-slate-900 truncate">
                                                    {participant.name}
                                                </p>
                                                {isAdmin && (
                                                    <span className="flex items-center gap-1 text-[9px] bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded-md font-black uppercase tracking-tighter">
                                                        <ShieldCheck className="h-2.5 w-2.5" />
                                                        Admin
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-slate-500 truncate">
                                                {participant.bio || participant.email}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 bg-slate-50 border-t flex-shrink-0">
                    <button
                        onClick={onClose}
                        className="w-full py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-2xl shadow-sm hover:bg-slate-50 active:scale-95 transition-all text-sm"
                    >
                        Close Details
                    </button>
                </div>
            </div>
        </div>
    );
}
