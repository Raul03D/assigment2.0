"use client";

import { useState, useRef, useEffect } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { Send, Smile, Paperclip, MoreHorizontal, Loader2, X, Image as ImageIcon, File as FileIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface MessageInputProps {
    conversationId: Id<"conversations">;
    onSendError?: (content: string) => void;
}

export function MessageInput({ conversationId, onSendError }: MessageInputProps) {
    const [content, setContent] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const sendMessage = useMutation(api.messages.send);
    const setTyping = useMutation(api.typing.setTyping);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const emojis = ["😊", "😂", "❤️", "👍", "🔥", "😭", "😮", "🙏", "🎉", "✨", "💯", "✅", "🙌", "🤔", "👀", "🚀"];

    const handleEmojiClick = (emoji: string) => {
        setContent(prev => prev + emoji);
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
        }
    };

    const clearFile = () => {
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    useEffect(() => {
        const handleRetry = (e: any) => {
            const retryContent = e.detail;
            processSend(retryContent);
        };
        window.addEventListener("retry-message", handleRetry);
        return () => window.removeEventListener("retry-message", handleRetry);
    }, [conversationId]);

    const processSend = async (messageContent: string) => {
        if ((!messageContent.trim() && !selectedFile) || isSending) return;

        setIsSending(true);
        try {
            const finalContent = selectedFile
                ? `📎 ${selectedFile.name}${messageContent.trim() ? `\n${messageContent}` : ""}`.trim()
                : messageContent;

            await sendMessage({
                conversationId,
                content: finalContent,
            });
            setContent("");
            clearFile();
        } catch (err) {
            console.error("Failed to send message", err);
            onSendError?.(messageContent);
        } finally {
            setIsSending(false);
        }
    };

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!content.trim() && !selectedFile) return;

        const message = content.trim();

        // Immediately stop typing indicator
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
            setTyping({ conversationId, isTyping: false });
        }

        await processSend(message);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const onTyping = () => {
        setTyping({ conversationId, isTyping: true });

        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

        typingTimeoutRef.current = setTimeout(() => {
            setTyping({ conversationId, isTyping: false });
        }, 2000);
    };

    return (
        <form onSubmit={handleSend} className="flex flex-col gap-2 max-w-6xl mx-auto relative w-full">
            {/* File Preview */}
            <AnimatePresence>
                {selectedFile && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        className="flex items-center gap-3 p-3 bg-indigo-50/50 border border-indigo-100 rounded-2xl mb-1 mx-2 overflow-hidden"
                    >
                        <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-600/20">
                            {selectedFile.type.startsWith('image/') ? <ImageIcon className="h-5 w-5" /> : <FileIcon className="h-5 w-5" />}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-900 truncate">{selectedFile.name}</p>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                        </div>
                        <button
                            type="button"
                            onClick={clearFile}
                            className="p-1.5 hover:bg-white rounded-full text-slate-400 hover:text-red-500 transition-all active:scale-90"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="flex items-center gap-2 w-full">
                <div className="flex gap-1 md:gap-2 relative">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        className="hidden"
                    />
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
                        title="Attach file"
                    >
                        <Paperclip className="h-5 w-5" />
                    </button>

                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                            className={cn(
                                "p-2 hover:bg-slate-100 rounded-full transition-colors",
                                showEmojiPicker ? "bg-indigo-50 text-indigo-600" : "text-slate-500"
                            )}
                            title="Emoji picker"
                        >
                            <Smile className="h-5 w-5" />
                        </button>

                        <AnimatePresence>
                            {showEmojiPicker && (
                                <>
                                    <div
                                        className="fixed inset-0 z-30"
                                        onClick={() => setShowEmojiPicker(false)}
                                    />
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9, y: 10 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.9, y: 10 }}
                                        className="absolute bottom-full left-0 mb-4 p-3 bg-white border rounded-3xl shadow-2xl z-40 grid grid-cols-4 gap-2 w-48 overflow-hidden"
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-b from-indigo-50/50 to-white/0 pointer-events-none h-8" />
                                        {emojis.map(emoji => (
                                            <button
                                                key={emoji}
                                                type="button"
                                                onClick={() => {
                                                    handleEmojiClick(emoji);
                                                    setShowEmojiPicker(false);
                                                }}
                                                className="w-10 h-10 flex items-center justify-center hover:bg-indigo-50 rounded-xl transition-all hover:scale-125 text-xl"
                                            >
                                                {emoji}
                                            </button>
                                        ))}
                                    </motion.div>
                                </>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                <div className="flex-1 relative">
                    <textarea
                        rows={1}
                        disabled={isSending}
                        value={content}
                        onChange={(e) => {
                            setContent(e.target.value);
                            onTyping();
                        }}
                        onKeyDown={handleKeyDown}
                        placeholder="Type a message..."
                        className="w-full bg-slate-100/80 border-none rounded-2xl px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white transition-all text-sm resize-none scrollbar-hide"
                        style={{ minHeight: '44px', maxHeight: '120px' }}
                    />
                    <div className="absolute right-2 bottom-2 md:hidden">
                        <button
                            type="submit"
                            disabled={(!content.trim() && !selectedFile) || isSending}
                            className="p-2 bg-indigo-600 text-white rounded-full disabled:opacity-50 disabled:bg-slate-300"
                        >
                            {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                        </button>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={(!content.trim() && !selectedFile) || isSending}
                    className="hidden md:flex items-center justify-center p-3 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-600/20 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 disabled:shadow-none transition-all"
                >
                    {isSending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                </button>

                <button type="button" className="sm:hidden p-2 text-slate-400">
                    <MoreHorizontal className="h-5 w-5" />
                </button>
            </div>
        </form>
    );
}
