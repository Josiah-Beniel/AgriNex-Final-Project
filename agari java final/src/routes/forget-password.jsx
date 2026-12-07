import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthShell } from "@/components/auth/AuthShell";
import { Input } from "./login";
import { Mail } from "lucide-react";
export const Route = createFileRoute("/forget-password")({
    head: () => ({ meta: [{ title: "Forgot password · AgriNex AI" }] }),
    component: Forgot,
});
function Forgot() {
    return (<AuthShell title="Reset your password" subtitle="We'll email you a secure link to set a new password." footer={<>Remembered it? <Link to="/login" className="text-primary font-medium">Back to sign in</Link></>}>
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
        <Input label="Email" icon={Mail} type="email" placeholder="you@farm.com"/>
        <button className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-elegant">Send reset link</button>
      </form>
    </AuthShell>);
}
