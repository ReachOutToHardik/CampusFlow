"use client";

import { useState, useRef } from "react";
import html2canvas from "html2canvas";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface ShareCardProps {
    confession: {
        text: string;
        number: number;
        upvotes: number;
    };
    open: boolean;
    onClose: () => void;
}

const CARD_STYLES = [
    { id: "dark", bg: "bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900", text: "text-white", accent: "text-indigo-400" },
    { id: "purple", bg: "bg-gradient-to-br from-purple-600 via-violet-700 to-indigo-800", text: "text-white", accent: "text-pink-300" },
    { id: "sunset", bg: "bg-gradient-to-br from-orange-400 via-pink-500 to-purple-600", text: "text-white", accent: "text-yellow-200" },
    { id: "ocean", bg: "bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700", text: "text-white", accent: "text-cyan-200" },
    { id: "mint", bg: "bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-600", text: "text-white", accent: "text-emerald-100" },
    { id: "rose", bg: "bg-gradient-to-br from-rose-400 via-pink-500 to-red-500", text: "text-white", accent: "text-rose-100" },
];

export function ShareCard({ confession, open, onClose }: ShareCardProps) {
    const [selectedStyle, setSelectedStyle] = useState(0);
    const [downloading, setDownloading] = useState(false);
    const cardRef = useRef<HTMLDivElement>(null);

    const style = CARD_STYLES[selectedStyle];

    const handleDownload = async () => {
        if (!cardRef.current) return;
        setDownloading(true);

        try {
            const canvas = await html2canvas(cardRef.current, {
                scale: 2,
                backgroundColor: null,
                useCORS: true,
            });

            const link = document.createElement("a");
            link.download = `confession-${confession.number}.png`;
            link.href = canvas.toDataURL("image/png");
            link.click();
        } catch (err) {
            console.error("Download failed:", err);
        } finally {
            setDownloading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="max-w-3xl p-0 overflow-hidden">
                <DialogHeader className="p-4 border-b bg-white">
                    <DialogTitle className="text-lg font-semibold">Share to Story</DialogTitle>
                </DialogHeader>

                <div className="p-4 md:p-6 bg-gray-50">
                    <div className="flex flex-col md:flex-row gap-6 items-center justify-center">
                        {/* Card Preview - Centered */}
                        <div className="flex-shrink-0">
                            <div
                                ref={cardRef}
                                className={`w-[240px] h-[400px] md:w-[280px] md:h-[480px] ${style.bg} rounded-2xl p-5 flex flex-col justify-between shadow-2xl`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className={`text-[10px] font-mono ${style.accent} opacity-80`}>#{confession.number}</span>
                                    <span className={`text-[10px] ${style.accent} opacity-60 font-medium`}>CampusFlow</span>
                                </div>

                                <div className="flex-1 flex items-center justify-center py-6">
                                    <p className={`text-base md:text-lg font-medium ${style.text} text-center leading-relaxed`}>
                                        "{confession.text}"
                                    </p>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className={`text-[10px] ${style.accent}`}>❤️ {confession.upvotes} likes</span>
                                    <span className={`text-[10px] ${style.accent} opacity-60`}>@campusflow</span>
                                </div>
                            </div>
                        </div>

                        {/* Right Side - Style Selector (Desktop) / Bottom (Mobile) */}
                        <div className="flex flex-col gap-4">
                            <p className="text-sm text-muted-foreground text-center md:text-left">Choose a style</p>

                            {/* Desktop: Grid layout on side */}
                            <div className="hidden md:grid grid-cols-2 gap-3">
                                {CARD_STYLES.map((s, i) => (
                                    <button
                                        key={s.id}
                                        onClick={() => setSelectedStyle(i)}
                                        className={`w-16 h-16 rounded-xl ${s.bg} transition-all shadow-md hover:scale-105 ${i === selectedStyle ? "ring-2 ring-offset-2 ring-indigo-500 scale-105" : "opacity-80"
                                            }`}
                                    />
                                ))}
                            </div>

                            {/* Mobile: Horizontal row */}
                            <div className="flex md:hidden gap-2 justify-center">
                                {CARD_STYLES.map((s, i) => (
                                    <button
                                        key={s.id}
                                        onClick={() => setSelectedStyle(i)}
                                        className={`w-10 h-10 rounded-full ${s.bg} transition-all shadow-md ${i === selectedStyle ? "ring-2 ring-offset-2 ring-indigo-500 scale-110" : "opacity-70"
                                            }`}
                                    />
                                ))}
                            </div>

                            {/* Download Button */}
                            <Button
                                onClick={handleDownload}
                                disabled={downloading}
                                className="gap-2 mt-2"
                                size="lg"
                            >
                                <Download size={18} />
                                {downloading ? "Creating..." : "Download for Story"}
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
