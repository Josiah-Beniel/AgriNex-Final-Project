import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/brand/Logo";

export function AuthShell({
  children,
  title,
  subtitle,
  footer,
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left side */}
      <div className="relative flex flex-col px-6 py-8 lg:px-12">
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
          {/* Logo */}
          <div className="self-start">
            <Logo />
          </div>

          {/* Content */}
          <div className="flex flex-1 flex-col justify-center py-12">
            <div className="mb-8">
              <h1 className="text-3xl font-bold tracking-tight">
                {title}
              </h1>

              {subtitle && (
                <p className="mt-2 text-sm text-muted-foreground">
                  {subtitle}
                </p>
              )}
            </div>

            {children}

            {footer && (
              <div className="mt-6">
                {footer}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right side */}
      <div className="relative hidden overflow-hidden bg-muted lg:flex">
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <div className="max-w-lg text-center">
            <h2 className="text-4xl font-bold tracking-tight">
              Smart Farming.
              <br />
              Smarter Future.
            </h2>

            <p className="mt-4 text-muted-foreground">
              Agrinex AI helps farmers make smarter decisions with
              intelligent insights, predictive analytics, and
              connected agricultural technology.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}