import { Logo } from "@/components/brand/Logo";
export function Footer() {
    return (<footer className="border-t border-border/50 bg-background/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-5 md:px-8">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm text-muted-foreground">
            Empowering every farmer through artificial intelligence. Predict, simulate, optimize, and grow — in your language.
          </p>
        </div>
        {[
            { title: "Product", items: ["Digital Twin", "Voice AI", "Risk Analytics", "Officer View"] },
            { title: "Company", items: ["About", "Customers", "Careers", "Press"] },
            { title: "Resources", items: ["Docs", "API", "Blog", "Contact"] },
        ].map((col) => (<div key={col.title}>
            <div className="text-sm font-semibold">{col.title}</div>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {col.items.map((i) => <li key={i}><a href="#" className="hover:text-foreground">{i}</a></li>)}
            </ul>
          </div>))}
      </div>
      <div className="border-t border-border/50">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-muted-foreground md:flex-row md:px-8">
          <div>© {new Date().getFullYear()} AgriNex AI. All rights reserved.</div>
          <div className="flex gap-5"><a href="#">Privacy</a><a href="#">Terms</a><a href="#">Security</a></div>
        </div>
      </div>
    </footer>);
}
