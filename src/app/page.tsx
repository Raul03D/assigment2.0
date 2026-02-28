"use client";

import { useConvexAuth, useMutation } from "convex/react";
import { SignInButton, UserButton, SignedIn, SignedOut, SignOutButton, useUser } from "@clerk/nextjs";
import { Sidebar } from "@/components/chat/sidebar";
import { ChatWindow } from "@/components/chat/chat-window";
import { useState, useEffect } from "react";
import { Id } from "../../convex/_generated/dataModel";
import { MessageSquare } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function Home() {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const [selectedConversationId, setSelectedConversationId] = useState<Id<"conversations"> | null>(null);
  const { user, isLoaded: isClerkLoaded } = useUser();
  const storeUser = useMutation(api.users.store);
  const updatePresence = useMutation(api.users.updatePresence);

  useEffect(() => {
    if (isAuthenticated && user) {
      storeUser({
        name: user.fullName || user.username || "Anonymous",
        email: user.emailAddresses[0].emailAddress,
        imageUrl: user.imageUrl,
        clerkId: user.id,
      });

      updatePresence({ isOnline: true });
      const interval = setInterval(() => updatePresence({ isOnline: true }), 30000);
      return () => clearInterval(interval);
    }
  }, [user, storeUser, updatePresence, isAuthenticated]);

  return (
    <main className="flex h-screen w-full overflow-hidden bg-background">
      {(isLoading || !isClerkLoaded) && (
        <div className="flex h-full w-full">
          <div className="w-80 border-r p-4 space-y-4">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-10 w-full rounded-xl" />
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="flex-1 space-y-2 py-1">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              </div>
            ))}
          </div>
          <div className="flex-1 flex flex-col">
            <div className="h-16 border-b p-4 flex gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
            <div className="flex-1 p-8 space-y-6">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className={cn("h-16 w-1/3 rounded-2xl", i % 2 === 0 ? "self-start" : "self-end")} />
              ))}
            </div>
          </div>
        </div>
      )}

      {!isAuthenticated && !isLoading && isClerkLoaded && (
        <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white">
          <div className="flex flex-col items-center gap-2 text-center px-6">
            <div className="rounded-full bg-white/20 p-4 backdrop-blur-md">
              <MessageSquare className="h-12 w-12" />
            </div>
            <h1 className="text-4xl font-bold tracking-tight">VibeChat</h1>
            <p className="max-w-md text-lg text-white/80">
              Connect with friends in real-time. Join the conversation today.
            </p>
          </div>

          <SignedOut>
            <SignInButton mode="modal">
              <button className="rounded-full bg-white px-8 py-3 font-semibold text-indigo-600 shadow-xl transition-all hover:scale-105 active:scale-95">
                Get Started
              </button>
            </SignInButton>
          </SignedOut>

          <SignedIn>
            <div className="flex flex-col items-center gap-6 animate-in fade-in zoom-in duration-500 px-6 text-center">
              <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 shadow-2xl space-y-4 max-w-sm">
                <p className="text-white font-medium">Almost there!</p>
                <p className="text-white/70 text-sm">
                  Clerk is signed in, but Convex hasn't verified you yet.
                </p>
                <div className="pt-2">
                  <a
                    href="http://127.0.0.1:6790"
                    target="_blank"
                    className="text-[11px] underline opacity-50 hover:opacity-100 transition-opacity"
                  >
                    Check local Convex Logs for errors
                  </a>
                </div>
                <SignOutButton>
                  <button className="w-full rounded-xl bg-white py-2.5 text-sm font-semibold text-indigo-600 transition-all hover:bg-slate-50 active:scale-95">
                    Reset Session
                  </button>
                </SignOutButton>
              </div>
            </div>
          </SignedIn>
        </div>
      )}

      {isAuthenticated && (
        <div className="flex h-full w-full">
          <Sidebar
            selectedId={selectedConversationId}
            onSelect={(id) => setSelectedConversationId(id)}
          />
          <ChatWindow
            conversationId={selectedConversationId}
            onBack={() => setSelectedConversationId(null)}
          />
        </div>
      )}
    </main>
  );
}
