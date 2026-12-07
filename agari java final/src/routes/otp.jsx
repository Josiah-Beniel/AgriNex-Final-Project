import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthShell } from "@/components/auth/AuthShell";
import { useRef, useState } from "react";
export const Route = createFileRoute("/otp")({
    head: () => ({ meta: [{ title: "Verify · AgriNex AI" }] }),
    component: Otp,
});
function Otp() {
    const [vals, setVals] = useState(["", "", "", "", "", ""]);
    const refs = useRef([]);
    const set = (i, v) => {
        if (!/^\d?$/.test(v))
            return;
        const next = [...vals];
        next[i] = v;
        setVals(next);
        if (v && i < 5)
            refs.current[i + 1]?.focus();
    };
    return (<AuthShell title="Verify it's you" subtitle="Enter the 6-digit code we sent to +91 90000 00000." footer={<>Wrong number? <Link to="/register" className="text-primary font-medium">Edit</Link></>}>
      <div className="space-y-5">
        <div className="flex justify-between gap-2">
          {vals.map((v, i) => (<input key={i} ref={(el) => { refs.current[i] = el; }} value={v} onChange={(e) => set(i, e.target.value)} onKeyDown={(e) => { if (e.key === "Backspace" && !vals[i] && i > 0)
            refs.current[i - 1]?.focus(); }} inputMode="numeric" maxLength={1} aria-label={`Digit ${i + 1}`} className="h-14 w-12 rounded-xl border border-border bg-card/60 text-center font-display text-xl font-semibold outline-none focus:ring-2 focus:ring-primary/40"/>))}
        </div>
        <Link to="/farm-details" className="block h-11 rounded-xl bg-primary text-center text-sm font-semibold text-primary-foreground shadow-elegant leading-[44px]">Verify & continue</Link>
        <div className="text-center text-sm text-muted-foreground">Didn't receive code? <button className="text-primary">Resend in 0:32</button></div>
      </div>
    </AuthShell>);
}
