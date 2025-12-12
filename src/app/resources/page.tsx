"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, query, orderByChild } from "firebase/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UploadModal } from "@/components/resources/UploadModal";
import { NoteCard } from "@/components/resources/NoteCard";
import { Search, Plus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen, User as UserIcon, Utensils, MessageCircle } from "lucide-react";

export default function ResourcesPage() {
    const [notes, setNotes] = useState<any[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    // Auth Protection (Simple)
    useEffect(() => {
        supabase.auth.getUser().then(({ data: { user } }) => {
            if (!user) router.push("/login");
        });
    }, [router]);

    // Fetch Notes
    useEffect(() => {
        const notesRef = query(ref(db, 'notes'), orderByChild('timestamp'));

        const unsubscribe = onValue(notesRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                // Convert object to array and reverse (newest first)
                const notesList = Object.entries(data).map(([id, val]: [string, any]) => ({
                    id,
                    ...val
                })).reverse();
                setNotes(notesList);
            } else {
                setNotes([]);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const filteredNotes = notes.filter(note =>
        note.title.toLowerCase().includes(search.toLowerCase()) ||
        note.subject.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-gray-50/50 pb-20 md:pl-64">
            {/* Sidebar Reused (Ideally Componentize this) */}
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
                    <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 text-primary font-medium">
                        <Search size={20} /> Resources
                    </div>
                    <Link href="/confessions" className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-50">
                        <MessageCircle size={20} /> Confessions
                    </Link>
                    <Link href="/utilities" className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-50">
                        <Utensils size={20} /> Utilities
                    </Link>
                    <Link href="/profile" className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-50">
                        <UserIcon size={20} /> Profile
                    </Link>
                </nav>
            </aside>

            <main className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">Knowledge Engine</h1>
                        <p className="text-muted-foreground">Access peer-reviewed notes and resources.</p>
                    </div>
                    <UploadModal>
                        <Button className="gap-2 shadow-lg shadow-blue-500/20">
                            <Plus size={18} /> Upload Resource
                        </Button>
                    </UploadModal>
                </div>

                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by subject code, title..."
                        className="pl-9 bg-white"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {/* Feed */}
                {loading ? (
                    <div className="text-center py-12 text-muted-foreground">Loading resources...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredNotes.map(note => (
                            <NoteCard key={note.id} note={note} />
                        ))}
                        {filteredNotes.length === 0 && (
                            <div className="col-span-full text-center py-12 text-muted-foreground">
                                No resources found. Be the first to upload one!
                            </div>
                        )}
                    </div>
                )}
            </main>

            {/* Mobile Bottom Nav (Reused) */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around p-2 pb-safe z-20">
                <Link href="/" className="flex flex-col items-center p-2 rounded-lg text-slate-400"><BookOpen size={20} /></Link>
                <div className="flex flex-col items-center p-2 rounded-lg text-primary"><Search size={20} /></div>
                <Link href="/confessions" className="flex flex-col items-center p-2 rounded-lg text-slate-400"><MessageCircle size={20} /></Link>
                <Link href="/utilities" className="flex flex-col items-center p-2 rounded-lg text-slate-400"><Utensils size={20} /></Link>
                <Link href="/profile" className="flex flex-col items-center p-2 rounded-lg text-slate-400"><UserIcon size={20} /></Link>
            </nav>
        </div>
    );
}
