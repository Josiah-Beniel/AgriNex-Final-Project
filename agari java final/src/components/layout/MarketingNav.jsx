import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
const links = [
    { to: "/#features", label: "Features" },
    { to: "/#how", label: "How it works" },
    { to: "/#testimonials", label: "Customers" },
    { to: "/#faq", label: "FAQ" },
];
export function MarketingNav() {
    const [open, setOpen] = useState(false);
    return (<header className="sticky top-0 z-40 border-b border-border/40 bg-background/60 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center px-4 md:px-8">
        <Logo />
        <nav className="ml-10 hidden items-center gap-7 md:flex">
          {links.map((l) => (<a key={l.to} href={l.to} className="text-sm text-muted-foreground transition-colors hover:text-foreground">{l.label}</a>))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Link to="/login" className="hidden rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground md:inline-flex">Sign in</Link>
          <Link to="/app" className="hidden rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-elegant transition-transform hover:scale-[1.03] md:inline-flex">Launch app</Link>
          <button onClick={() => setOpen(true)} className="grid h-9 w-9 place-items-center rounded-xl border border-border md:hidden" aria-label="Menu">
            <Menu className="h-4 w-4"/>
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-background/95 backdrop-blur-xl md:hidden">
            <div className="flex h-16 items-center px-4">
              <Logo />
              <button onClick={() => setOpen(false)} className="ml-auto p-2" aria-label="Close"><X /></button>
            </div>
            <div className="flex flex-col gap-1 p-4">
              {links.map((l) => <a key={l.to} href={l.to} onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 text-lg font-medium hover:bg-accent">{l.label}</a>)}
              <Link to="/login" onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 text-lg font-medium hover:bg-accent">Sign in</Link>
              <Link to="/app" onClick={() => setOpen(false)} className="mt-2 rounded-xl bg-primary px-4 py-3 text-center text-lg font-semibold text-primary-foreground">Launch app</Link>
            </div>
          </motion.div>)}
      </AnimatePresence>
    </header>);
}
