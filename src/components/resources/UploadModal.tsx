"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { ref as dbRef, push, set } from "firebase/database";
import { db } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Upload, Loader2, CheckCircle } from "lucide-react";

export function UploadModal({ children }: { children: React.ReactNode }) {
    const [open, setOpen] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [title, setTitle] = useState("");
    const [subject, setSubject] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const resetForm = () => {
        setFile(null);
        setTitle("");
        setSubject("");
        setError("");
        setSuccess(false);
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file || !title || !subject) return;

        try {
            setLoading(true);
            setError("");

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Not authenticated");

            const { data: profile } = await supabase
                .from("profiles")
                .select("full_name")
                .eq("id", user.id)
                .single();

            const fileExt = file.name.split('.').pop();
            const fileName = `${Date.now()}_${title.replace(/\s+/g, '_')}.${fileExt}`;

            const { error: uploadError } = await supabase.storage
                .from("notes")
                .upload(fileName, file);

            if (uploadError) throw new Error("Upload failed: " + uploadError.message);

            const { data: { publicUrl } } = supabase.storage
                .from("notes")
                .getPublicUrl(fileName);

            // Save to Firebase
            const notesRef = dbRef(db, 'notes');
            const newNoteRef = push(notesRef);
            await set(newNoteRef, {
                title,
                subject: subject.toUpperCase(),
                url: publicUrl,
                uploaderId: user.id,
                uploaderName: profile?.full_name || "Anonymous",
                timestamp: Date.now(),
                upvotes: 0,
                type: fileExt
            });

            // Show success
            setSuccess(true);
            setLoading(false);

            // Auto close after 1.5s
            setTimeout(() => {
                setOpen(false);
                resetForm();
            }, 1500);

        } catch (err: any) {
            console.error("Upload error:", err);
            setError(err.message || "Upload failed");
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="sm:max-w-md">
                {success ? (
                    <div className="py-8 text-center space-y-4">
                        <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
                            <CheckCircle className="text-green-600" size={32} />
                        </div>
                        <h3 className="text-xl font-semibold text-green-700">Upload Successful! 🎉</h3>
                        <p className="text-sm text-gray-500">Your resource is now live.</p>
                    </div>
                ) : (
                    <>
                        <DialogHeader>
                            <DialogTitle>Upload Resource</DialogTitle>
                            <DialogDescription>Share notes or question papers with your peers.</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleUpload} className="space-y-4">
                            <div>
                                <Label htmlFor="title">Title</Label>
                                <Input id="title" placeholder="e.g. Unit 1 Notes" value={title} onChange={(e) => setTitle(e.target.value)} required />
                            </div>
                            <div>
                                <Label htmlFor="subject">Subject Code</Label>
                                <Input id="subject" placeholder="e.g. BCA-501" value={subject} onChange={(e) => setSubject(e.target.value)} required />
                            </div>
                            <div>
                                <Label htmlFor="file">File (PDF/Image)</Label>
                                <Input id="file" type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files?.[0] || null)} required />
                            </div>
                            {error && <p className="text-sm text-red-500">{error}</p>}
                            <DialogFooter>
                                <Button type="submit" disabled={loading} className="w-full">
                                    {loading ? <Loader2 className="animate-spin mr-2" size={16} /> : <Upload className="mr-2" size={16} />}
                                    {loading ? "Uploading..." : "Upload"}
                                </Button>
                            </DialogFooter>
                        </form>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
