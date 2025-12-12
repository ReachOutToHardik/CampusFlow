"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarSelector, Badge, BADGES } from "@/components/profile/Avatars";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import Link from "next/link";
import { BookOpen, Search, User as UserIcon, Utensils, LogOut, Edit3, Award, Sparkles, MessageCircle } from "lucide-react";

export default function ProfilePage() {
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [avatarOpen, setAvatarOpen] = useState(false);
    const [selectedAvatar, setSelectedAvatar] = useState("cat");
    const router = useRouter();

    useEffect(() => {
        const getProfile = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.replace("/login");
                return;
            }

            const { data } = await supabase
                .from("profiles")
                .select("*")
                .eq("id", user.id)
                .single();

            if (data) {
                setProfile(data);
                setSelectedAvatar(data.avatar || "cat");
            }
            setLoading(false);
        };
        getProfile();
    }, [router]);

    const handleAvatarChange = async (avatarId: string) => {
        setSelectedAvatar(avatarId);
        await supabase.from("profiles").update({ avatar: avatarId }).eq("id", profile.id);
        setAvatarOpen(false);
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.replace("/login");
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center bg-gray-50">Loading...</div>;
    }

    const karmaLevel = Math.floor((profile?.karma || 0) / 50) + 1;
    const karmaProgress = ((profile?.karma || 0) % 50) / 50 * 100;
    const userBadges: string[] = [];
    if (profile?.roll_no) userBadges.push("verified");
    if ((profile?.karma || 0) >= 100) userBadges.push("top_contributor");
    if ((profile?.karma || 0) >= 10) userBadges.push("early_bird");

    return (
        <div className="min-h-screen bg-gray-50/50 pb-20 md:pb-0 md:pl-64">
            {/* Sidebar - Same as other pages */}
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
                    <Link href="/utilities" className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-500 hover:bg-slate-50">
                        <Utensils size={20} /> Utilities
                    </Link>
                    <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-primary/10 text-primary font-medium">
                        <UserIcon size={20} /> Profile
                    </div>
                </nav>
            </aside>

            <main className="p-4 md:p-8 max-w-3xl mx-auto space-y-6">
                {/* Profile Header Card */}
                <Card className="overflow-hidden">
                    <div className="h-32 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
                    <CardContent className="relative pt-16 pb-6 text-center">
                        {/* Avatar */}
                        <Dialog open={avatarOpen} onOpenChange={setAvatarOpen}>
                            <DialogTrigger asChild>
                                <button className="absolute -top-12 left-1/2 -translate-x-1/2 group">
                                    <Avatar avatarId={selectedAvatar} size="xl" className="ring-4 ring-white shadow-lg" />
                                    <div className="absolute bottom-0 right-0 w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity shadow">
                                        <Edit3 size={14} />
                                    </div>
                                </button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle className="flex items-center gap-2">
                                        <Sparkles size={18} className="text-indigo-500" /> Choose your avatar
                                    </DialogTitle>
                                </DialogHeader>
                                <AvatarSelector selected={selectedAvatar} onSelect={handleAvatarChange} />
                            </DialogContent>
                        </Dialog>

                        <h2 className="text-xl font-bold">{profile?.full_name}</h2>
                        <p className="text-muted-foreground text-sm">@{profile?.username || profile?.roll_no?.toLowerCase()}</p>

                        {userBadges.length > 0 && (
                            <div className="flex justify-center gap-2 mt-3 flex-wrap">
                                {userBadges.map(b => <Badge key={b} badgeId={b} />)}
                            </div>
                        )}

                        {profile?.bio && (
                            <p className="mt-4 text-sm text-slate-600 max-w-sm mx-auto">{profile.bio}</p>
                        )}

                        <div className="flex justify-center gap-6 mt-6 pt-6 border-t">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-indigo-600">{profile?.karma || 0}</div>
                                <div className="text-xs text-muted-foreground">Karma</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-purple-600">Lv.{karmaLevel}</div>
                                <div className="text-xs text-muted-foreground">Level</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-pink-600">0</div>
                                <div className="text-xs text-muted-foreground">Uploads</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Level Progress */}
                <Card>
                    <CardContent className="py-4">
                        <div className="flex justify-between text-xs text-muted-foreground mb-2">
                            <span>Level {karmaLevel}</span>
                            <span>Level {karmaLevel + 1}</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all"
                                style={{ width: `${karmaProgress}%` }}
                            />
                        </div>
                        <p className="text-xs text-center text-muted-foreground mt-2">
                            {50 - (profile?.karma || 0) % 50} karma to next level
                        </p>
                    </CardContent>
                </Card>

                {/* Info */}
                <Card>
                    <CardContent className="divide-y p-0">
                        <div className="flex justify-between p-4">
                            <span className="text-muted-foreground">Roll Number</span>
                            <span className="font-mono font-medium">{profile?.roll_no}</span>
                        </div>
                        <div className="flex justify-between p-4">
                            <span className="text-muted-foreground">Course</span>
                            <span className="font-medium">{profile?.course}</span>
                        </div>
                        <div className="flex justify-between p-4">
                            <span className="text-muted-foreground">Semester</span>
                            <span className="font-medium">{profile?.semester}</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Badges */}
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2">
                            <Award size={16} className="text-amber-500" /> Badges
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-3">
                            {BADGES.map(badge => (
                                <div
                                    key={badge.id}
                                    className={`flex items-center gap-3 p-3 rounded-xl border ${userBadges.includes(badge.id) ? "bg-white border-gray-200" : "bg-gray-50 opacity-50"
                                        }`}
                                >
                                    <span className="text-2xl">{badge.icon}</span>
                                    <div>
                                        <p className="text-sm font-medium">{badge.label}</p>
                                        <p className="text-[10px] text-muted-foreground">
                                            {userBadges.includes(badge.id) ? "✓ Unlocked" : "Locked"}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Sign Out */}
                <Button variant="outline" className="w-full text-red-600 hover:bg-red-50" onClick={handleSignOut}>
                    <LogOut size={16} className="mr-2" /> Sign Out
                </Button>
            </main>

            {/* Mobile Nav */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around p-2 z-20">
                <Link href="/" className="flex flex-col items-center p-2 text-slate-400"><BookOpen size={20} /></Link>
                <Link href="/resources" className="flex flex-col items-center p-2 text-slate-400"><Search size={20} /></Link>
                <Link href="/confessions" className="flex flex-col items-center p-2 text-slate-400"><MessageCircle size={20} /></Link>
                <Link href="/utilities" className="flex flex-col items-center p-2 text-slate-400"><Utensils size={20} /></Link>
                <div className="flex flex-col items-center p-2 text-primary"><UserIcon size={20} /></div>
            </nav>
        </div>
    );
}
