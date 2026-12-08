import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useAuth } from "@/contexts/AuthContext"
import { z } from "zod"

const signUpSchema = z.object({
  fullName: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Invalid email address").max(255, "Email must be less than 255 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})
const signInSchema = z.object({ email: z.string().trim().email("Invalid email address"), password: z.string().min(1, "Password is required") })

interface AuthModalProps { initialTab?: "signin" | "signup"; open: boolean; onOpenChange: (open: boolean) => void }

export function AuthModal({ open, onOpenChange, initialTab = "signin" }: AuthModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [forgotPassword, setForgotPassword] = useState(false)
  const { signUp, signIn, resetPassword } = useAuth()
  const [signUpData, setSignUpData] = useState({ fullName: "", email: "", password: "" })
  const [signInData, setSignInData] = useState({ email: "", password: "" })

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault(); setErrors({})
    try {
      const validatedData = signUpSchema.parse(signUpData); setIsLoading(true)
      const { error } = await signUp(validatedData.email, validatedData.password, validatedData.fullName)
      if (!error) { onOpenChange(false); setSignUpData({ fullName: "", email: "", password: "" }) }
    } catch (error) {
      if (error instanceof z.ZodError) { const fieldErrors: Record<string, string> = {}; error.errors.forEach((err) => { if (err.path[0]) fieldErrors[err.path[0] as string] = err.message }); setErrors(fieldErrors) }
    } finally { setIsLoading(false) }
  }

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault(); setErrors({})
    try {
      const validatedData = signInSchema.parse(signInData); setIsLoading(true)
      const { error } = await signIn(validatedData.email, validatedData.password)
      if (!error) { onOpenChange(false); setSignInData({ email: "", password: "" }); setForgotPassword(false) }
    } catch (error) {
      if (error instanceof z.ZodError) { const fieldErrors: Record<string, string> = {}; error.errors.forEach((err) => { if (err.path[0]) fieldErrors[err.path[0] as string] = err.message }); setErrors(fieldErrors) }
    } finally { setIsLoading(false) }
  }

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault(); setErrors({})
    const parsed = z.string().email("Enter a valid email address").safeParse(signInData.email.trim())
    if (!parsed.success) { setErrors({ email: parsed.error.issues[0]?.message || "Enter a valid email address" }); return }
    setIsLoading(true)
    const { error } = await resetPassword(parsed.data)
    setIsLoading(false)
    if (!error) { setForgotPassword(false); onOpenChange(false) }
  }

  return <Dialog open={open} onOpenChange={(value) => { if (!value) setForgotPassword(false); onOpenChange(value) }}>
    <DialogContent className="sm:max-w-md">
      <DialogHeader><DialogTitle>{forgotPassword ? "Reset your password" : "Welcome to Skill Swap"}</DialogTitle></DialogHeader>
      {forgotPassword ? <form onSubmit={handleReset} className="space-y-4">
        <p className="text-sm text-muted-foreground">Enter your account email and we’ll send a secure password reset link.</p>
        <div><Label htmlFor="reset-email">Email</Label><Input id="reset-email" type="email" autoComplete="email" value={signInData.email} onChange={(e) => setSignInData((prev) => ({ ...prev, email: e.target.value }))} className="mt-1" required />{errors.email && <p className="mt-1 text-sm text-destructive">{errors.email}</p>}</div>
        <Button type="submit" className="w-full" disabled={isLoading}>{isLoading ? "Sending…" : "Send reset link"}</Button>
        <Button type="button" variant="ghost" className="w-full" onClick={() => setForgotPassword(false)}>Back to sign in</Button>
      </form> : <Tabs key={`${open}-${initialTab}`} defaultValue={initialTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2"><TabsTrigger value="signin">Sign In</TabsTrigger><TabsTrigger value="signup">Sign Up</TabsTrigger></TabsList>
        <TabsContent value="signin" className="space-y-4"><form onSubmit={handleSignIn} className="space-y-4">
          <div><Label htmlFor="signin-email">Email</Label><Input id="signin-email" type="email" value={signInData.email} onChange={(e) => setSignInData((prev) => ({ ...prev, email: e.target.value }))} className="mt-1" required />{errors.email && <p className="mt-1 text-sm text-destructive">{errors.email}</p>}</div>
          <div><Label htmlFor="signin-password">Password</Label><Input id="signin-password" type="password" value={signInData.password} onChange={(e) => setSignInData((prev) => ({ ...prev, password: e.target.value }))} className="mt-1" required />{errors.password && <p className="mt-1 text-sm text-destructive">{errors.password}</p>}</div>
          <div className="text-right"><Button type="button" variant="link" className="h-auto p-0 text-sm" onClick={() => setForgotPassword(true)}>Forgot password?</Button></div>
          <Button type="submit" className="w-full" disabled={isLoading}>{isLoading ? "Signing in..." : "Sign In"}</Button>
        </form></TabsContent>
        <TabsContent value="signup" className="space-y-4"><form onSubmit={handleSignUp} className="space-y-4">
          <div><Label htmlFor="signup-name">Full Name</Label><Input id="signup-name" value={signUpData.fullName} onChange={(e) => setSignUpData((prev) => ({ ...prev, fullName: e.target.value }))} className="mt-1" required />{errors.fullName && <p className="mt-1 text-sm text-destructive">{errors.fullName}</p>}</div>
          <div><Label htmlFor="signup-email">Email</Label><Input id="signup-email" type="email" value={signUpData.email} onChange={(e) => setSignUpData((prev) => ({ ...prev, email: e.target.value }))} className="mt-1" required />{errors.email && <p className="mt-1 text-sm text-destructive">{errors.email}</p>}</div>
          <div><Label htmlFor="signup-password">Password</Label><Input id="signup-password" type="password" minLength={6} value={signUpData.password} onChange={(e) => setSignUpData((prev) => ({ ...prev, password: e.target.value }))} className="mt-1" required />{errors.password && <p className="mt-1 text-sm text-destructive">{errors.password}</p>}</div>
          <Button type="submit" className="w-full" disabled={isLoading}>{isLoading ? "Creating account..." : "Sign Up"}</Button>
        </form></TabsContent>
      </Tabs>}
    </DialogContent>
  </Dialog>
}
