"use client";

// Pixel-art style avatar components - Gen-Z/Cute aesthetic
export const AVATARS = [
    { id: "cat", emoji: "🐱", bg: "from-pink-400 to-rose-400" },
    { id: "dog", emoji: "🐶", bg: "from-amber-400 to-orange-400" },
    { id: "fox", emoji: "🦊", bg: "from-orange-400 to-red-400" },
    { id: "panda", emoji: "🐼", bg: "from-slate-400 to-slate-500" },
    { id: "koala", emoji: "🐨", bg: "from-gray-400 to-slate-400" },
    { id: "bunny", emoji: "🐰", bg: "from-pink-300 to-pink-400" },
    { id: "bear", emoji: "🐻", bg: "from-amber-500 to-amber-600" },
    { id: "frog", emoji: "🐸", bg: "from-green-400 to-emerald-500" },
    { id: "penguin", emoji: "🐧", bg: "from-slate-600 to-slate-700" },
    { id: "owl", emoji: "🦉", bg: "from-amber-600 to-amber-700" },
    { id: "unicorn", emoji: "🦄", bg: "from-purple-400 to-pink-400" },
    { id: "alien", emoji: "👽", bg: "from-green-500 to-emerald-600" },
    { id: "robot", emoji: "🤖", bg: "from-blue-400 to-indigo-500" },
    { id: "ghost", emoji: "👻", bg: "from-slate-200 to-slate-300" },
    { id: "skull", emoji: "💀", bg: "from-slate-700 to-slate-800" },
    { id: "fire", emoji: "🔥", bg: "from-orange-500 to-red-500" },
];

export const BADGES = [
    { id: "verified", label: "Verified", icon: "✓", color: "bg-blue-500" },
    { id: "top_contributor", label: "Top Contributor", icon: "🏆", color: "bg-amber-500" },
    { id: "early_bird", label: "Early Bird", icon: "🐦", color: "bg-green-500" },
    { id: "note_master", label: "Note Master", icon: "📚", color: "bg-purple-500" },
    { id: "helper", label: "Helpful", icon: "🤝", color: "bg-pink-500" },
    { id: "streak", label: "7 Day Streak", icon: "🔥", color: "bg-orange-500" },
];

interface AvatarProps {
    avatarId: string;
    size?: "sm" | "md" | "lg" | "xl";
    className?: string;
}

export function Avatar({ avatarId, size = "md", className = "" }: AvatarProps) {
    const avatar = AVATARS.find(a => a.id === avatarId) || AVATARS[0];

    const sizeClasses = {
        sm: "w-8 h-8 text-lg",
        md: "w-12 h-12 text-2xl",
        lg: "w-16 h-16 text-3xl",
        xl: "w-24 h-24 text-5xl",
    };

    return (
        <div
            className={`rounded-full bg-gradient-to-br ${avatar.bg} flex items-center justify-center shadow-lg ${sizeClasses[size]} ${className}`}
        >
            <span className="drop-shadow-sm">{avatar.emoji}</span>
        </div>
    );
}

interface AvatarSelectorProps {
    selected: string;
    onSelect: (id: string) => void;
}

export function AvatarSelector({ selected, onSelect }: AvatarSelectorProps) {
    return (
        <div className="grid grid-cols-4 gap-3">
            {AVATARS.map((avatar) => (
                <button
                    key={avatar.id}
                    onClick={() => onSelect(avatar.id)}
                    className={`w-14 h-14 rounded-xl bg-gradient-to-br ${avatar.bg} flex items-center justify-center text-2xl transition-all hover:scale-110 ${selected === avatar.id
                            ? "ring-3 ring-white ring-offset-2 ring-offset-slate-900 scale-110"
                            : "opacity-70 hover:opacity-100"
                        }`}
                >
                    {avatar.emoji}
                </button>
            ))}
        </div>
    );
}

interface BadgeProps {
    badgeId: string;
}

export function Badge({ badgeId }: BadgeProps) {
    const badge = BADGES.find(b => b.id === badgeId);
    if (!badge) return null;

    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium text-white ${badge.color}`}>
            <span>{badge.icon}</span>
            {badge.label}
        </span>
    );
}
