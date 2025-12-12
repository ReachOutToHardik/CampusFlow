"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, push, set, update, get } from "firebase/database";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen, Search, User as UserIcon, Utensils, Heart, Plus, Clock, TrendingUp, MessageCircle, Share2 } from "lucide-react";
import { ShareCard } from "@/components/confessions/ShareCard";

interface Confession {
    id: string;
    text: string;
    timestamp: number;
    upvotes: number;
    number: number;
    likedBy?: { [userId: string]: boolean };
}

export default function ConfessionsPage() {
    const [confessions, setConfessions] = useState<Confession[]>([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<"recent" | "top">("recent");
    const [postOpen, setPostOpen] = useState(false);
    const [newText, setNewText] = useState("");
    const [posting, setPosting] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);
    const [shareConfession, setShareConfession] = useState<Confession | null>(null);
    const router = useRouter();

    // Auth check & get user ID
    useEffect(() => {
        supabase.auth.getUser().then(({ data: { user } }) => {
            if (!user) {
                router.push("/login");
                return;
            }
            setUserId(user.id);
        });
    }, [router]);

    // Fetch confessions
    useEffect(() => {
        const confessionsRef = ref(db, 'confessions');

        const unsubscribe = onValue(confessionsRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const list = Object.entries(data).map(([id, val]: [string, any]) => ({
                    id,
                    ...val
                }));
                setConfessions(list);
            } else {
                setConfessions([]);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // Sort based on tab
    const sortedConfessions = [...confessions].sort((a, b) => {
        if (tab === "recent") return b.timestamp - a.timestamp;
        return b.upvotes - a.upvotes;
    });

    // Post new confession
    const handlePost = async () => {
        if (!newText.trim() || newText.length > 280) return;
        setPosting(true);

        try {
            const confessionsRef = ref(db, 'confessions');
            const newRef = push(confessionsRef);

            const snapshot = await get(confessionsRef);
            const currentCount = snapshot.exists() ? Object.keys(snapshot.val()).length : 0;

            await set(newRef, {
                text: newText.trim(),
                timestamp: Date.now(),
                upvotes: 0,
                number: currentCount + 1,
                likedBy: {}
            });

            setNewText("");
            setPostOpen(false);
        } catch (err) {
            console.error("Post failed:", err);
        } finally {
            setPosting(false);
        }
    };

    // Like a confession (Firebase-based)
    const handleLike = async (confession: Confession) => {
        if (!userId) return;

        const hasLiked = confession.likedBy?.[userId];
        const confRef = ref(db, `confessions/${confession.id}`);

        if (hasLiked) {
            // Unlike
            await update(confRef, {
                upvotes: confession.upvotes - 1,
                [`likedBy/${userId}`]: null
            });
        } else {
            // Like
            await update(confRef, {
                upvotes: confession.upvotes + 1,
                [`likedBy/${userId}`]: true
            });
        }
    };

    // Format time
    const formatTime = (ts: number) => {
        const diff = Date.now() - ts;
        const mins = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);
        if (mins < 60) return `${mins}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
    };

    return (
        <div className="min-h-screen bg-gray-50/50 pb-20 md:pb-0 md:pl-64">
            {/* Sidebar */}
            <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r hidden md:flex flex-col z-20">
                <div className="p-6 border-b">
                    <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        CampusFlow
                    </h1>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                    <Link href="/" className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-50">
                        <BookOpen size={20} /> Dashboard
                    </Link>
                    <Link href="/resources" className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-50">
                        <Search size={20} /> Resources
                    </Link>
                    <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 text-primary font-medium">
                        <MessageCircle size={20} /> Confessions
                    </div>
                    <Link href="/utilities" className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-50">
                        <Utensils size={20} /> Utilities
                    </Link>
                    <Link href="/profile" className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-50">
                        <UserIcon size={20} /> Profile
                    </Link>
                </nav>
            </aside>

            <main className="p-4 md:p-8 max-w-2xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Confessions</h1>
                        <p className="text-muted-foreground text-sm">Anonymous campus stories</p>
                    </div>
                    <Dialog open={postOpen} onOpenChange={setPostOpen}>
                        <DialogTrigger asChild>
                            <Button className="gap-2 shadow-lg shadow-indigo-500/20">
                                <Plus size={18} /> Post
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Share your confession</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                                <textarea
                                    value={newText}
                                    onChange={(e) => setNewText(e.target.value)}
                                    placeholder="What's on your mind? This will be completely anonymous..."
                                    className="w-full h-32 p-3 border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    maxLength={280}
                                />
                                <div className="flex justify-between text-sm">
                                    <span className={newText.length > 250 ? "text-red-500" : "text-muted-foreground"}>
                                        {newText.length}/280
                                    </span>
                                </div>
                            </div>
                            <DialogFooter>
                                <Button onClick={handlePost} disabled={posting || !newText.trim()}>
                                    {posting ? "Posting..." : "Post Anonymously"}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 bg-white p-1 rounded-lg border">
                    <button
                        onClick={() => setTab("recent")}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium transition-colors ${tab === "recent" ? "bg-indigo-100 text-indigo-700" : "text-slate-500 hover:bg-slate-50"
                            }`}
                    >
                        <Clock size={16} /> Recent
                    </button>
                    <button
                        onClick={() => setTab("top")}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-md text-sm font-medium transition-colors ${tab === "top" ? "bg-indigo-100 text-indigo-700" : "text-slate-500 hover:bg-slate-50"
                            }`}
                    >
                        <TrendingUp size={16} /> Top Rated
                    </button>
                </div>

                {/* Feed */}
                {loading ? (
                    <div className="text-center py-12 text-muted-foreground">Loading confessions...</div>
                ) : sortedConfessions.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                        <MessageCircle size={48} className="mx-auto mb-4 opacity-30" />
                        <p>No confessions yet. Be the first to share!</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {sortedConfessions.map((conf) => {
                            const hasLiked = userId ? conf.likedBy?.[userId] : false;
                            return (
                                <Card key={conf.id} className="overflow-hidden">
                                    <CardContent className="p-4">
                                        <div className="flex justify-between items-start mb-3">
                                            <span className="text-xs font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-500">
                                                #{conf.number}
                                            </span>
                                            <span className="text-xs text-muted-foreground">
                                                {formatTime(conf.timestamp)}
                                            </span>
                                        </div>
                                        <p className="text-sm leading-relaxed mb-4">{conf.text}</p>
                                        <div className="flex items-center justify-between">
                                            <button
                                                onClick={() => handleLike(conf)}
                                                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm transition-colors ${hasLiked
                                                    ? "bg-pink-100 text-pink-600"
                                                    : "bg-slate-100 text-slate-600 hover:bg-pink-50 hover:text-pink-600"
                                                    }`}
                                            >
                                                <Heart size={16} className={hasLiked ? "fill-current" : ""} />
                                                {conf.upvotes}
                                            </button>
                                            <button
                                                onClick={() => setShareConfession(conf)}
                                                className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                                            >
                                                <Share2 size={16} />
                                                Share
                                            </button>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </main>

            {/* Share Modal */}
            {shareConfession && (
                <ShareCard
                    confession={shareConfession}
                    open={!!shareConfession}
                    onClose={() => setShareConfession(null)}
                />
            )}

            {/* Mobile Bottom Nav */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around p-2 z-20">
                <Link href="/" className="flex flex-col items-center p-2 text-slate-400"><BookOpen size={20} /></Link>
                <Link href="/resources" className="flex flex-col items-center p-2 text-slate-400"><Search size={20} /></Link>
                <div className="flex flex-col items-center p-2 text-primary"><MessageCircle size={20} /></div>
                <Link href="/utilities" className="flex flex-col items-center p-2 text-slate-400"><Utensils size={20} /></Link>
                <Link href="/profile" className="flex flex-col items-center p-2 text-slate-400"><UserIcon size={20} /></Link>
            </nav>
        </div>
    );
}
