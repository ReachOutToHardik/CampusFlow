"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check, Loader2 } from "lucide-react";

const BANNED_WORDS = ["admin", "fuck", "shit", "ass", "dick", "bitch", "porn", "sex"];
const isCleanUsername = (u: string) => !BANNED_WORDS.some(w => u.toLowerCase().includes(w));

const COURSES = ["BCA", "B.Sc", "B.Com", "BA", "MCA", "M.Sc"];

export default function OnboardingPage() {
    const router = useRouter();
    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [checking, setChecking] = useState(true);
    const [error, setError] = useState("");
    const [userId, setUserId] = useState<string | null>(null);

    const [rollNo, setRollNo] = useState("");
    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [course, setCourse] = useState("");
    const [semester, setSemester] = useState(1);
    const [bio, setBio] = useState("");

    // Check auth on mount
    useEffect(() => {
        const init = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.replace("/login");
                return;
            }
            setUserId(user.id);

            // Check if already onboarded
            const { data: profile } = await supabase
                .from("profiles")
                .select("roll_no")
                .eq("id", user.id)
                .single();

            if (profile?.roll_no) {
                router.replace("/");
                return;
            }
            setChecking(false);
        };
        init();
    }, [router]);

    const verifyRollNo = async () => {
        if (!rollNo.trim()) return;
        setLoading(true);
        setError("");

        const { data, error: err } = await supabase
            .from("whitelist")
            .select("*")
            .eq("roll_no", rollNo.toUpperCase().trim())
            .single();

        if (err || !data) {
            setError("Roll number not found in our records.");
            setLoading(false);
            return;
        }

        if (data.is_claimed) {
            setError("This roll number is already registered. Contact support if this is an error.");
            setLoading(false);
            return;
        }

        setName(data.full_name || "");
        setCourse(data.course || "BCA");
        setSemester(data.semester || 1);
        setLoading(false);
        setStep(1);
    };

    const validateUsername = () => {
        if (username.length < 3 || username.length > 15) {
            setError("Username must be 3-15 characters");
            return;
        }
        if (!/^[a-z0-9_]+$/.test(username)) {
            setError("Only lowercase letters, numbers, underscores");
            return;
        }
        if (!isCleanUsername(username)) {
            setError("Please choose an appropriate username");
            return;
        }
        setError("");
        setStep(3);
    };

    const finishSetup = async () => {
        if (!userId) return;
        setLoading(true);
        setError("");

        try {
            // 1. Update whitelist
            const { error: wErr } = await supabase
                .from("whitelist")
                .update({ is_claimed: true })
                .eq("roll_no", rollNo.toUpperCase().trim());

            if (wErr) throw new Error("Failed to claim roll number");

            // 2. Update profile
            const { error: pErr } = await supabase
                .from("profiles")
                .update({
                    roll_no: rollNo.toUpperCase().trim(),
                    full_name: name.trim(),
                    username: username.toLowerCase().trim(),
                    course,
                    semester,
                    bio: bio.trim(),
                })
                .eq("id", userId);

            if (pErr) throw new Error("Failed to save profile: " + pErr.message);

            setStep(4);
            setTimeout(() => router.replace("/"), 1500);
        } catch (e: any) {
            setError(e.message || "Something went wrong");
            setLoading(false);
        }
    };

    if (checking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-950">
                <Loader2 className="animate-spin text-white" size={32} />
            </div>
        );
    }

    const steps = [
        { emoji: "🎫", title: "Verify Identity" },
        { emoji: "👤", title: "Your Name" },
        { emoji: "✨", title: "Pick Username" },
        { emoji: "📝", title: "Final Details" },
        { emoji: "🎉", title: "Done!" },
    ];

    return (
        <div className="min-h-screen bg-slate-950 text-white flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-slate-800">
                <div className="max-w-md mx-auto">
                    <div className="flex justify-between text-xs text-slate-500 mb-3">
                        {steps.map((s, i) => (
                            <span key={i} className={i <= step ? "text-indigo-400" : ""}>{s.emoji}</span>
                        ))}
                    </div>
                    <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-gradient-to-r from-indigo-500 to-violet-500"
                            animate={{ width: `${((step + 1) / steps.length) * 100}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 flex items-center justify-center p-6">
                <div className="w-full max-w-md">
                    <AnimatePresence mode="wait">
                        {/* Step 0: Roll Number */}
                        {step === 0 && (
                            <motion.div
                                key="s0"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="space-y-8"
                            >
                                <div className="text-center">
                                    <div className="text-5xl mb-4">🎫</div>
                                    <h1 className="text-2xl font-semibold">Enter your Roll Number</h1>
                                    <p className="text-slate-400 mt-2 text-sm">We'll verify you're a registered student</p>
                                </div>
                                <input
                                    type="text"
                                    value={rollNo}
                                    onChange={(e) => setRollNo(e.target.value.toUpperCase())}
                                    placeholder="22BCA101"
                                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-4 text-center text-xl font-mono focus:outline-none focus:border-indigo-500 transition-colors"
                                />
                                {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                                <button
                                    onClick={verifyRollNo}
                                    disabled={loading || !rollNo}
                                    className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-xl py-4 font-medium flex items-center justify-center gap-2 transition-colors"
                                >
                                    {loading ? <Loader2 className="animate-spin" size={20} /> : <>Verify <ArrowRight size={18} /></>}
                                </button>
                            </motion.div>
                        )}

                        {/* Step 1: Name */}
                        {step === 1 && (
                            <motion.div
                                key="s1"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="space-y-8"
                            >
                                <div className="text-center">
                                    <div className="text-5xl mb-4">👋</div>
                                    <h1 className="text-2xl font-semibold">Hey there!</h1>
                                    <p className="text-slate-400 mt-2 text-sm">Confirm your name</p>
                                </div>
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Your full name"
                                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-4 text-center text-lg focus:outline-none focus:border-indigo-500"
                                />
                                <button
                                    onClick={() => setStep(2)}
                                    disabled={!name.trim()}
                                    className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-xl py-4 font-medium flex items-center justify-center gap-2"
                                >
                                    That's me <ArrowRight size={18} />
                                </button>
                            </motion.div>
                        )}

                        {/* Step 2: Username */}
                        {step === 2 && (
                            <motion.div
                                key="s2"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="space-y-8"
                            >
                                <div className="text-center">
                                    <div className="text-5xl mb-4">✨</div>
                                    <h1 className="text-2xl font-semibold">Choose a username</h1>
                                    <p className="text-slate-400 mt-2 text-sm">This is how others will find you</p>
                                </div>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">@</span>
                                    <input
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                                        placeholder="your_username"
                                        className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-4 py-4 text-lg focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                                {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                                <button
                                    onClick={validateUsername}
                                    disabled={!username}
                                    className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-xl py-4 font-medium flex items-center justify-center gap-2"
                                >
                                    Claim it <ArrowRight size={18} />
                                </button>
                            </motion.div>
                        )}

                        {/* Step 3: Course, Semester, Bio */}
                        {step === 3 && (
                            <motion.div
                                key="s3"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="space-y-6"
                            >
                                <div className="text-center">
                                    <div className="text-5xl mb-4">📝</div>
                                    <h1 className="text-2xl font-semibold">Almost done!</h1>
                                </div>

                                <div>
                                    <label className="text-sm text-slate-400 mb-2 block">Course</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {COURSES.map((c) => (
                                            <button
                                                key={c}
                                                onClick={() => setCourse(c)}
                                                className={`py-3 rounded-lg border text-sm font-medium transition-all ${course === c
                                                        ? "border-indigo-500 bg-indigo-500/20 text-indigo-300"
                                                        : "border-slate-700 hover:border-slate-600"
                                                    }`}
                                            >
                                                {c}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="text-sm text-slate-400 mb-2 block">Semester</label>
                                    <div className="flex gap-2 flex-wrap">
                                        {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                                            <button
                                                key={s}
                                                onClick={() => setSemester(s)}
                                                className={`w-10 h-10 rounded-lg border text-sm font-medium transition-all ${semester === s
                                                        ? "border-violet-500 bg-violet-500/20 text-violet-300"
                                                        : "border-slate-700 hover:border-slate-600"
                                                    }`}
                                            >
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="text-sm text-slate-400 mb-2 block">Short bio (optional)</label>
                                    <textarea
                                        value={bio}
                                        onChange={(e) => setBio(e.target.value)}
                                        placeholder="Tell us a bit about yourself..."
                                        maxLength={120}
                                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 h-24 resize-none focus:outline-none focus:border-indigo-500"
                                    />
                                    <p className="text-xs text-slate-500 mt-1 text-right">{bio.length}/120</p>
                                </div>

                                {error && <p className="text-red-400 text-sm text-center">{error}</p>}

                                <button
                                    onClick={finishSetup}
                                    disabled={loading}
                                    className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 rounded-xl py-4 font-medium flex items-center justify-center gap-2"
                                >
                                    {loading ? <Loader2 className="animate-spin" size={20} /> : <>Complete Setup <Check size={18} /></>}
                                </button>
                            </motion.div>
                        )}

                        {/* Step 4: Done */}
                        {step === 4 && (
                            <motion.div
                                key="s4"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="text-center space-y-6"
                            >
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                                    className="w-24 h-24 mx-auto bg-green-500/20 rounded-full flex items-center justify-center"
                                >
                                    <Check className="text-green-400" size={48} />
                                </motion.div>
                                <h1 className="text-2xl font-semibold">Welcome aboard, {name.split(" ")[0]}!</h1>
                                <p className="text-slate-400">Taking you to your dashboard...</p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
