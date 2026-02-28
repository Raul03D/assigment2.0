"use client";

import { X, User, Mail, Calendar, MessageSquare } from "lucide-react";
import { Id } from "../../../convex/_generated/dataModel";

interface UserDetailModalProps {
    user: {
        name: string;
        email: string;
        imageUrl: string;
        bio?: string;
        isOnline: boolean;
        lastSeen: number;
    } | null;
    isOpen: boolean;
    onClose: () => void;
}

export function UserDetailModal({ user, isOpen, onClose }: UserDetailModalProps) {
    if (!isOpen || !user) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Cover / Header */}
                <div className="h-24 bg-gradient-to-r from-indigo-500 to-purple-600 relative">
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 p-1.5 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Profile Picture */}
                <div className="px-6 -mt-12 mb-4 relative">
                    <div className="relative inline-block">
                        <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-xl bg-slate-100">
                            {user.imageUrl ? (
                                <img src={user.imageUrl} className="w-full h-full object-cover" alt={user.name} />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-400">
                                    <User className="h-10 w-10" />
                                </div>
                            )}
                        </div>
                        {user.isOnline && (
                            <span className="absolute bottom-1 right-1 h-5 w-5 bg-green-500 border-4 border-white rounded-full shadow-sm" />
                        )}
                    </div>
                </div>

                {/* Content */}
                <div className="px-6 pb-8 space-y-6">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-900">{user.name}</h2>
                        <p className="text-sm text-slate-500">{user.isOnline ? "Active now" : "Offline"}</p>
                    </div>

                    {user.bio && (
                        <div className="space-y-1.5">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">About</h3>
                            <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-2xl border border-slate-100 italic">
                                "{user.bio}"
                            </p>
                        </div>
                    )}

                    <div className="space-y-3">
                        <div className="flex items-center gap-3 text-slate-600">
                            <div className="p-2 bg-slate-100 rounded-lg">
                                <Mail className="h-4 w-4" />
                            </div>
                            <span className="text-sm truncate">{user.email}</span>
                        </div>
                        <div className="flex items-center gap-3 text-slate-600">
                            <div className="p-2 bg-slate-100 rounded-lg">
                                <MessageSquare className="h-4 w-4" />
                            </div>
                            <span className="text-sm">Personal Chat</span>
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        className="w-full py-3 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 active:scale-95 transition-all text-sm mt-2"
                    >
                        Close Profile
                    </button>
                </div>
            </div>
        </div>
    );
}
