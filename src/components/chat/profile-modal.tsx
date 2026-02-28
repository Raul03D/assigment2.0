"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useState, useRef } from "react";
import { X, User, Camera, Loader2, Save } from "lucide-react";

interface ProfileModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function ProfileModal({ isOpen, onClose }: ProfileModalProps) {
    const me = useQuery(api.users.getMe);
    const updateProfile = useMutation(api.users.updateProfile);

    const [name, setName] = useState(me?.name || "");
    const [bio, setBio] = useState(me?.bio || "");
    const [imageUrl, setImageUrl] = useState(me?.imageUrl || "");
    const [isSaving, setIsSaving] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await updateProfile({
                name,
                bio,
                imageUrl,
            });
            onClose();
        } catch (error) {
            console.error("Failed to update profile", error);
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-300 border border-slate-100">
                {/* Header */}
                <div className="px-6 pt-6 pb-4 flex items-center justify-between">
                    <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Profile Settings</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-slate-600"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="px-6 pb-8 space-y-8">
                    {/* Avatar Section */}
                    <div className="flex flex-col items-center group">
                        <div className="relative">
                            <div className="w-32 h-32 rounded-full overflow-hidden border-[6px] border-white shadow-2xl group-hover:scale-[1.02] transition-transform duration-500 bg-slate-100 ring-1 ring-slate-200">
                                {imageUrl ? (
                                    <img src={imageUrl} className="w-full h-full object-cover" alt="Profile" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-300 bg-slate-50">
                                        <User className="h-16 w-16" />
                                    </div>
                                )}
                            </div>
                            <div className="absolute bottom-1 right-1 bg-indigo-600 p-2.5 rounded-full text-white shadow-xl hover:bg-indigo-700 transition-colors cursor-pointer ring-4 ring-white">
                                <Camera className="h-5 w-5" />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-5">
                        <div className="space-y-1.5 group">
                            <label className="text-[10px] font-bold text-indigo-600 uppercase tracking-[0.1em] px-1">Display Name</label>
                            <input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Your name"
                                className="w-full px-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-100 transition-all text-sm font-semibold text-slate-800 placeholder:text-slate-400"
                            />
                        </div>

                        <div className="space-y-1.5 group">
                            <label className="text-[10px] font-bold text-indigo-600 uppercase tracking-[0.1em] px-1">About / Bio</label>
                            <textarea
                                value={bio}
                                onChange={(e) => setBio(e.target.value)}
                                placeholder="Hey there! I am using VibeChat."
                                rows={2}
                                className="w-full px-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-100 transition-all text-sm font-medium text-slate-700 resize-none placeholder:text-slate-400"
                            />
                        </div>

                        {/* <div className="space-y-1.5 group text-slate-400 opacity-60 hover:opacity-100 transition-opacity">
                            <label className="text-[10px] font-bold uppercase tracking-[0.1em] px-1">Profile Photo URL</label>
                            <input
                                value={imageUrl}
                                onChange={(e) => setImageUrl(e.target.value)}
                                placeholder="https://example.com/photo.jpg"
                                className="w-full px-4 py-3 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-100 transition-all text-[11px] font-mono"
                            />
                        </div> */}
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-3.5 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all text-sm"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="flex-1 px-4 py-3.5 rounded-2xl bg-indigo-600 font-bold text-white shadow-xl shadow-indigo-600/20 hover:shadow-indigo-600/40 hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:scale-100 transition-all text-sm flex items-center justify-center gap-2 group"
                        >
                            {isSaving ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <>
                                    <span>Save Changes</span>
                                    <Save className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
