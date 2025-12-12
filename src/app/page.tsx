"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LogOut, BookOpen, User, Utensils, Search, MessageCircle } from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
          router.push("/login");
          return;
        }

        const { data: userProfile, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();

        if (error || !userProfile || !userProfile.roll_no) {
          router.push("/onboarding");
          return;
        }

        setProfile(userProfile);
      } catch (error) {
        console.error("Auth check failed", error);
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };

    checkUser();
  }, [router]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-12 w-12 bg-gray-200 rounded-full mb-4"></div>
          <div className="h-4 w-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 pb-20 md:pb-0 md:pl-64 transition-all">
      {/* Sidebar (Desktop) */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r hidden md:flex flex-col z-20">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            CampusFlow
          </h1>
          <p className="text-xs text-muted-foreground mt-1">Lachoo Memorial College</p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <NavItem href="/" icon={<BookOpen size={20} />} label="Dashboard" active />
          <NavItem href="/resources" icon={<Search size={20} />} label="Resources" />
          <NavItem href="/confessions" icon={<MessageCircle size={20} />} label="Confessions" />
          <NavItem href="/utilities" icon={<Utensils size={20} />} label="Utilities" />
          <NavItem href="/profile" icon={<User size={20} />} label="Profile" />
        </nav>
        <div className="p-4 border-t">
          <div className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 mb-3">
            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs">
              {profile?.full_name?.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{profile?.full_name}</p>
              <p className="text-xs text-muted-foreground truncate">{profile?.roll_no}</p>
            </div>
          </div>
          <Button variant="outline" className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50" onClick={handleSignOut}>
            <LogOut size={16} className="mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 bg-white/80 backdrop-blur-md border-b p-4 flex justify-between items-center z-10">
        <h1 className="font-bold text-lg text-primary">CampusFlow</h1>
        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs">
          {profile?.full_name?.charAt(0)}
        </div>
      </header>

      {/* Main Content */}
      <main className="p-4 md:p-8 max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              Welcome back, {profile?.full_name?.split(' ')[0]}! 👋
            </h2>
            <p className="text-muted-foreground">
              {profile?.course} • Semester {profile?.semester}
            </p>
          </div>
          <div className="flex gap-2">
            <Button>Upload Note</Button>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Timetable Widget */}
          <div className="md:col-span-8">
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="text-lg">Today's Schedule</CardTitle>
                <CardDescription>Tuesday, 24 Oct</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <TimelineItem time="09:00 AM" subject="Database Management" code="BCA-501" status="completed" />
                  <TimelineItem time="10:00 AM" subject="Java Programming" code="BCA-502" status="current" />
                  <TimelineItem time="11:30 AM" subject="Software Engineering" code="BCA-503" status="upcoming" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats / Notices */}
          <div className="md:col-span-4 space-y-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">My Karma</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-indigo-600">{profile?.karma || 0} pts</div>
                <p className="text-xs text-muted-foreground mt-1">Top 5% of contributors</p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
              <CardHeader>
                <CardTitle className="text-lg">Exam Notice</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm opacity-90">
                  Semester 5 practical exams check datesheet now.
                </p>
                <Button variant="secondary" size="sm" className="mt-4 w-full">View Notice</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around p-2 pb-safe z-20">
        <MobileNavItem href="/" icon={<BookOpen size={20} />} label="Home" active />
        <MobileNavItem href="/resources" icon={<Search size={20} />} label="Resources" />
        <MobileNavItem href="/confessions" icon={<MessageCircle size={20} />} label="Confess" />
        <MobileNavItem href="/utilities" icon={<Utensils size={20} />} label="Utilities" />
        <MobileNavItem href="/profile" icon={<User size={20} />} label="Profile" />
      </nav>
    </div>
  );
}

function NavItem({ href, icon, label, active = false }: { href: string, icon: any, label: string, active?: boolean }) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${active ? 'bg-primary/10 text-primary font-medium' : 'text-slate-500 hover:bg-slate-50'}`}
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}

function MobileNavItem({ href, icon, label, active = false }: { href: string, icon: any, label: string, active?: boolean }) {
  return (
    <Link
      href={href}
      className={`flex flex-col items-center p-2 rounded-lg ${active ? 'text-primary' : 'text-slate-400'}`}
    >
      {icon}
      <span className="text-[10px] mt-1">{label}</span>
    </Link>
  );
}

function TimelineItem({ time, subject, code, status }: { time: string, subject: string, code: string, status: 'completed' | 'current' | 'upcoming' }) {
  const statusStyles = {
    completed: "border-l-4 border-slate-300 bg-slate-50 opacity-60",
    current: "border-l-4 border-green-500 bg-green-50 ring-1 ring-green-100",
    upcoming: "border-l-4 border-indigo-500 bg-white"
  };

  return (
    <div className={`p-4 rounded-r-lg ${statusStyles[status]} transition-all hover:translate-x-1`}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs font-semibold text-muted-foreground mb-1">{time}</p>
          <h4 className="font-semibold text-slate-800">{subject}</h4>
          <p className="text-xs text-slate-500">{code}</p>
        </div>
        {status === 'current' && (
          <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-[10px] font-bold uppercase tracking-wide">
            Now
          </span>
        )}
      </div>
    </div>
  );
}
