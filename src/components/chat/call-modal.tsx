"use client";

import { useState, useEffect, useRef } from "react";
import { X, Mic, MicOff, Video, VideoOff, PhoneOff, Maximize2, Minimize2, User, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface CallModalProps {
    isOpen: boolean;
    onClose: () => void;
    type: "voice" | "video";
    otherUser: {
        name: string;
        imageUrl?: string;
    } | null;
}

export function CallModal({ isOpen, onClose, type, otherUser }: CallModalProps) {
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(type === "voice");
    const [callStatus, setCallStatus] = useState<"calling" | "connected" | "ended">("calling");
    const [callDuration, setCallDuration] = useState(0);
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    useEffect(() => {
        if (isOpen) {
            setCallStatus("calling");
            setCallDuration(0);

            // Simulate connecting after 3 seconds
            const timer = setTimeout(() => {
                setCallStatus("connected");
            }, 3000);

            if (type === "video") {
                startCamera();
            }

            return () => {
                clearTimeout(timer);
                stopCamera();
            };
        }
    }, [isOpen, type]);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (callStatus === "connected") {
            interval = setInterval(() => {
                setCallDuration(prev => prev + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [callStatus]);

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (err) {
            console.error("Error accessing camera:", err);
            setIsVideoOff(true);
        }
    };

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
        }
    };

    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    const handleEndCall = () => {
        setCallStatus("ended");
        setTimeout(onClose, 1000);
    };

    if (!isOpen || !otherUser) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/95 backdrop-blur-xl animate-in fade-in duration-500">
            <div className="relative w-full h-full md:max-w-4xl md:h-[600px] md:rounded-[40px] overflow-hidden bg-slate-800 shadow-2xl flex flex-col">

                {/* Video Background (for Video Calls) */}
                {type === "video" && !isVideoOff && (
                    <video
                        ref={videoRef}
                        autoPlay
                        muted
                        playsInline
                        className="absolute inset-0 w-full h-full object-cover opacity-60 scale-x-[-1]"
                    />
                )}

                {/* Call Info / Content */}
                <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-white p-8">
                    <div className="flex flex-col items-center gap-6">
                        {/* Avatar */}
                        <div className="relative">
                            <div className={cn(
                                "w-32 h-32 rounded-full overflow-hidden border-4 border-white/20 shadow-2xl transition-all duration-700",
                                callStatus === "calling" ? "animate-pulse scale-110" : "scale-100"
                            )}>
                                {otherUser.imageUrl ? (
                                    <img src={otherUser.imageUrl} className="w-full h-full object-cover" alt={otherUser.name} />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-indigo-600">
                                        <User className="h-16 w-16" />
                                    </div>
                                )}
                            </div>
                            {callStatus === "calling" && (
                                <div className="absolute inset-0 rounded-full border-4 border-white/40 animate-ping" />
                            )}
                        </div>

                        {/* Text Info */}
                        <div className="text-center space-y-2">
                            <h2 className="text-3xl font-bold tracking-tight">{otherUser.name}</h2>
                            <p className={cn(
                                "text-lg font-medium transition-colors",
                                callStatus === "calling" ? "text-indigo-400" : "text-emerald-400"
                            )}>
                                {callStatus === "calling" ? "Calling..." : callStatus === "connected" ? formatDuration(callDuration) : "Call Ended"}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Controls */}
                <div className="relative z-20 p-8 pb-12 flex items-center justify-center gap-6 md:gap-10">
                    <button
                        onClick={() => setIsMuted(!isMuted)}
                        className={cn(
                            "p-5 rounded-full backdrop-blur-md transition-all active:scale-95",
                            isMuted ? "bg-red-500 text-white" : "bg-white/10 hover:bg-white/20 text-white"
                        )}
                    >
                        {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
                    </button>

                    <button
                        onClick={handleEndCall}
                        className="p-6 rounded-full bg-red-500 text-white shadow-2xl shadow-red-500/40 hover:bg-red-600 hover:scale-110 active:scale-90 transition-all"
                    >
                        <PhoneOff className="h-8 w-8" />
                    </button>

                    {type === "video" && (
                        <button
                            onClick={() => setIsVideoOff(!isVideoOff)}
                            className={cn(
                                "p-5 rounded-full backdrop-blur-md transition-all active:scale-95",
                                isVideoOff ? "bg-red-500 text-white" : "bg-white/10 hover:bg-white/20 text-white"
                            )}
                        >
                            {isVideoOff ? <VideoOff className="h-6 w-6" /> : <Video className="h-6 w-6" />}
                        </button>
                    )}
                </div>

                {/* Close Button (Hidden in Calling Mode) */}
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 p-2 text-white/40 hover:text-white transition-colors"
                >
                    <X className="h-6 w-6" />
                </button>
            </div>
        </div>
    );
}
