import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { LockKeyhole } from "lucide-react";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password.length < 8) { toast({ title: "Password too short", description: "Use at least 8 characters.", variant: "destructive" }); return; }
    if (password !== confirm) { toast({ title: "Passwords do not match", variant: "destructive" }); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) { toast({ title: "Could not update password", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Password updated", description: "You can now sign in with your new password." });
    navigate("/profile");
  };

  return <main className="min-h-screen bg-background flex items-center justify-center px-4 py-10">
    <Card className="w-full max-w-md"><CardHeader><div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10"><LockKeyhole className="h-5 w-5 text-primary" /></div><CardTitle>Set a new password</CardTitle><CardDescription>Choose a strong password for your SkillSwap account.</CardDescription></CardHeader>
      <CardContent><form onSubmit={submit} className="space-y-4">
        <div className="space-y-2"><Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" autoComplete="new-password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
        <div className="space-y-2"><Label htmlFor="confirm-password">Confirm password</Label><Input id="confirm-password" type="password" autoComplete="new-password" minLength={8} value={confirm} onChange={(e) => setConfirm(e.target.value)} required /></div>
        <Button className="w-full" type="submit" disabled={busy}>{busy ? "Updating…" : "Update password"}</Button>
        <p className="text-center text-sm text-muted-foreground"><Link className="text-primary underline" to="/">Return to SkillSwap</Link></p>
      </form></CardContent>
    </Card>
  </main>;
}
