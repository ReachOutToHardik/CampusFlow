"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FileText, Download, ThumbsUp, ThumbsDown, Eye, X } from "lucide-react";
import { ref, update, get } from "firebase/database";
import { db } from "@/lib/firebase";

interface NoteProps {
    id: string;
    title: string;
    subject: string;
    uploaderName: string;
    timestamp: number;
    url: string;
    upvotes: number;
    type: string;
}

export function NoteCard({ note }: { note: NoteProps }) {
    const [upvotes, setUpvotes] = useState(note.upvotes || 0);
    const [voted, setVoted] = useState<"up" | "down" | null>(null);
    const [viewerOpen, setViewerOpen] = useState(false);

    const handleVote = async (type: "up" | "down") => {
        if (voted === type) return; // Already voted same way

        const noteRef = ref(db, `notes/${note.id}`);
        let newVotes = upvotes;

        if (voted === null) {
            // First vote
            newVotes = type === "up" ? upvotes + 1 : upvotes - 1;
        } else {
            // Changing vote
            newVotes = type === "up" ? upvotes + 2 : upvotes - 2;
        }

        setUpvotes(newVotes);
        setVoted(type);

        try {
            await update(noteRef, { upvotes: newVotes });
        } catch (err) {
            console.error("Vote failed:", err);
        }
    };

    const formatTime = (timestamp: number) => {
        const diff = Date.now() - timestamp;
        const mins = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (mins < 60) return `${mins}m ago`;
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
    };

    const isPdf = note.type === "pdf";

    return (
        <>
            <Card className="hover:shadow-lg transition-all duration-200 group">
                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                    <div className="space-y-1 flex-1 min-w-0">
                        <CardTitle className="text-base font-semibold leading-tight truncate">
                            {note.title}
                        </CardTitle>
                        <CardDescription className="text-xs">
                            {note.subject} • {formatTime(note.timestamp)}
                        </CardDescription>
                    </div>
                    <div className={`p-2 rounded-lg ${isPdf ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"}`}>
                        <FileText size={18} />
                    </div>
                </CardHeader>
                <CardContent className="pb-3">
                    <p className="text-xs text-muted-foreground">
                        by <span className="font-medium text-foreground">{note.uploaderName}</span>
                    </p>
                </CardContent>
                <CardFooter className="flex justify-between border-t pt-3">
                    {/* Vote buttons */}
                    <div className="flex items-center gap-1 bg-slate-100 rounded-full px-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            className={`h-7 w-7 rounded-full ${voted === "up" ? "bg-green-100 text-green-600" : "hover:bg-green-50 hover:text-green-600"}`}
                            onClick={() => handleVote("up")}
                        >
                            <ThumbsUp size={14} />
                        </Button>
                        <span className={`text-xs font-bold min-w-[20px] text-center ${upvotes > 0 ? "text-green-600" : upvotes < 0 ? "text-red-600" : ""}`}>
                            {upvotes}
                        </span>
                        <Button
                            variant="ghost"
                            size="icon"
                            className={`h-7 w-7 rounded-full ${voted === "down" ? "bg-red-100 text-red-600" : "hover:bg-red-50 hover:text-red-600"}`}
                            onClick={() => handleVote("down")}
                        >
                            <ThumbsDown size={14} />
                        </Button>
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2">
                        <Button size="sm" variant="outline" className="h-8 gap-1.5" onClick={() => setViewerOpen(true)}>
                            <Eye size={14} /> View
                        </Button>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0" asChild>
                            <a href={note.url} target="_blank" rel="noopener noreferrer" download>
                                <Download size={14} />
                            </a>
                        </Button>
                    </div>
                </CardFooter>
            </Card>

            {/* PDF/Image Viewer Modal */}
            <Dialog open={viewerOpen} onOpenChange={setViewerOpen}>
                <DialogContent className="max-w-4xl h-[90vh] p-0 overflow-hidden">
                    <DialogHeader className="px-4 py-3 border-b flex flex-row items-center justify-between">
                        <div>
                            <DialogTitle className="text-base">{note.title}</DialogTitle>
                            <p className="text-xs text-muted-foreground mt-0.5">{note.subject}</p>
                        </div>
                        <div className="flex gap-2">
                            <Button size="sm" variant="outline" asChild>
                                <a href={note.url} target="_blank" rel="noopener noreferrer" download>
                                    <Download size={14} className="mr-1.5" /> Download
                                </a>
                            </Button>
                        </div>
                    </DialogHeader>
                    <div className="flex-1 h-full bg-slate-100">
                        {isPdf ? (
                            <iframe
                                src={`${note.url}#toolbar=0`}
                                className="w-full h-[calc(90vh-60px)]"
                                title={note.title}
                            />
                        ) : (
                            <div className="flex items-center justify-center h-[calc(90vh-60px)] p-4">
                                <img
                                    src={note.url}
                                    alt={note.title}
                                    className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
                                />
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
