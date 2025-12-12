"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
// import { Chrome } from "lucide-react"; // Shadcn doesn't export Chrome by default, using generic for now

export default function LoginPage() {
    const [loading, setLoading] = useState(false);

    const handleGoogleLogin = async () => {
        try {
            setLoading(true);
            const { error } = await supabase.auth.signInWithOAuth({
                provider: "google",
                options: {
                    redirectTo: `${window.location.origin}/onboarding`,
                },
            });
            if (error) throw error;
        } catch (error) {
            console.error("Error logging in:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50/50 p-4">
            <div className="absolute inset-0 -z-10 h-full w-full bg-white bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:6rem_4rem]"></div>

            <Card className="w-full max-w-md shadow-xl border-dashed border-2">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-bold text-center">CampusFlow</CardTitle>
                    <CardDescription className="text-center">
                        The Digital Campus Initiative by LDCI
                    </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4">
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-background px-2 text-muted-foreground">
                                Login to continue
                            </span>
                        </div>
                    </div>
                    <Button
                        variant="outline"
                        onClick={handleGoogleLogin}
                        disabled={loading}
                        className="w-full"
                    >
                        {loading ? "Connecting..." : "Continue with Google"}
                    </Button>
                </CardContent>
                <CardFooter>
                    <p className="px-8 text-center text-xs text-muted-foreground">
                        Restricted access for students of Lachoo Memorial College only.
                    </p>
                </CardFooter>
            </Card>
        </div>
    );
}
