"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { ref, onValue, set } from "firebase/database";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen, Search, User as UserIcon, Utensils, Coffee, Users, MessageCircle } from "lucide-react";

type CanteenStatus = "empty" | "moderate" | "packed";

const statusColors: Record<CanteenStatus, string> = {
    empty: "bg-green-500",
    moderate: "bg-yellow-500",
    packed: "bg-red-500",
};

const statusLabels: Record<CanteenStatus, string> = {
    empty: "🟢 Empty",
    moderate: "🟡 Moderate",
    packed: "🔴 Packed",
};

export default function UtilitiesPage() {
    const [canteenStatus, setCanteenStatus] = useState<CanteenStatus>("empty");
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    // Auth Protection
    useEffect(() => {
        supabase.auth.getUser().then(({ data: { user } }) => {
            if (!user) router.push("/login");
        });
    }, [router]);

    // Listen to Canteen Status
    useEffect(() => {
        const canteenRef = ref(db, 'canteen/status');

        const unsubscribe = onValue(canteenRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                setCanteenStatus(data as CanteenStatus);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const updateStatus = async (newStatus: CanteenStatus) => {
        const canteenRef = ref(db, 'canteen/status');
        await set(canteenRef, newStatus);
    };

    return (
        <div className="min-h-screen bg-gray-50/50 pb-20 md:pl-64">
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
                    <Link href="/confessions" className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-50">
                        <MessageCircle size={20} /> Confessions
                    </Link>
                    <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 text-primary font-medium">
                        <Utensils size={20} /> Utilities
                    </div>
                    <Link href="/profile" className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-50">
                        <UserIcon size={20} /> Profile
                    </Link>
                </nav>
            </aside>

            <main className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Campus Utilities</h1>
                    <p className="text-muted-foreground">Real-time campus information at your fingertips.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Canteen Meter */}
                    <Card className="overflow-hidden">
                        <CardHeader className="bg-gradient-to-br from-orange-50 to-amber-50 border-b">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-orange-100 rounded-lg"><Coffee className="text-orange-600" /></div>
                                <div>
                                    <CardTitle className="text-lg">Live Canteen Meter</CardTitle>
                                    <CardDescription>Crowdsourced crowd status</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-6 space-y-6">
                            {/* Status Display */}
                            <div className="text-center py-6 rounded-xl bg-gray-50 border-2 border-dashed">
                                {loading ? (
                                    <div className="animate-pulse h-8 w-32 bg-gray-200 rounded mx-auto"></div>
                                ) : (
                                    <>
                                        <div className={`w-16 h-16 mx-auto rounded-full ${statusColors[canteenStatus]} animate-pulse flex items-center justify-center mb-3`}>
                                            <Users className="text-white" size={28} />
                                        </div>
                                        <p className="text-2xl font-bold">{statusLabels[canteenStatus]}</p>
                                        <p className="text-sm text-muted-foreground mt-1">Last updated just now</p>
                                    </>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="space-y-2">
                                <p className="text-sm font-medium text-center">Update status:</p>
                                <div className="grid grid-cols-3 gap-2">
                                    <Button
                                        variant={canteenStatus === 'empty' ? 'default' : 'outline'}
                                        className="flex-col h-auto py-3 gap-1"
                                        onClick={() => updateStatus('empty')}
                                    >
                                        <span className="text-lg">🟢</span>
                                        <span className="text-xs">Empty</span>
                                    </Button>
                                    <Button
                                        variant={canteenStatus === 'moderate' ? 'default' : 'outline'}
                                        className="flex-col h-auto py-3 gap-1"
                                        onClick={() => updateStatus('moderate')}
                                    >
                                        <span className="text-lg">🟡</span>
                                        <span className="text-xs">Moderate</span>
                                    </Button>
                                    <Button
                                        variant={canteenStatus === 'packed' ? 'default' : 'outline'}
                                        className="flex-col h-auto py-3 gap-1"
                                        onClick={() => updateStatus('packed')}
                                    >
                                        <span className="text-lg">🔴</span>
                                        <span className="text-xs">Packed</span>
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Lost & Found Placeholder */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Lost & Found</CardTitle>
                            <CardDescription>Report or claim lost items on campus.</CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-3xl">📦</div>
                            <p>Coming Soon!</p>
                            <p className="text-sm">This feature is under development.</p>
                        </CardContent>
                    </Card>
                </div>
            </main>

            {/* Mobile Bottom Nav */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around p-2 pb-safe z-20">
                <Link href="/" className="flex flex-col items-center p-2 rounded-lg text-slate-400"><BookOpen size={20} /></Link>
                <Link href="/resources" className="flex flex-col items-center p-2 rounded-lg text-slate-400"><Search size={20} /></Link>
                <Link href="/confessions" className="flex flex-col items-center p-2 rounded-lg text-slate-400"><MessageCircle size={20} /></Link>
                <div className="flex flex-col items-center p-2 rounded-lg text-primary"><Utensils size={20} /></div>
                <Link href="/profile" className="flex flex-col items-center p-2 rounded-lg text-slate-400"><UserIcon size={20} /></Link>
            </nav>
        </div>
    );
}
