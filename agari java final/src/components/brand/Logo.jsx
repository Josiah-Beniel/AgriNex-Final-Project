import { Link } from "@tanstack/react-router";
export function Logo({ to = "/" }) {
    return (<Link to={to} className="group flex items-center gap-2.5">
      <div className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-primary-glow shadow-elegant">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-primary-foreground" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v20"/>
          <path d="M12 8c-3 0-6-1.5-6-5 4 0 6 2 6 5Z"/>
          <path d="M12 13c-3 0-6-1.5-6-5" opacity=".55"/>
          <path d="M12 8c3 0 6-1.5 6-5-4 0-6 2-6 5Z"/>
          <path d="M12 13c3 0 6-1.5 6-5" opacity=".55"/>
        </svg>
        <div className="absolute inset-0 rounded-xl ring-1 ring-white/20"/>
      </div>
      <div className="leading-tight">
        <div className="font-display text-[15px] font-bold tracking-tight">AgriNex<span className="text-primary">.</span>AI</div>
        <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Digital Twin</div>
      </div>
    </Link>);
}
