import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";
export function ThemeToggle() {
    const { theme, toggle } = useTheme();
    return (<button onClick={toggle} aria-label="Toggle theme" className="grid h-9 w-9 place-items-center rounded-xl border border-border bg-card/60 backdrop-blur transition-colors hover:bg-accent">
      {theme === "dark" ? <Sun className="h-4 w-4"/> : <Moon className="h-4 w-4"/>}
    </button>);
}
