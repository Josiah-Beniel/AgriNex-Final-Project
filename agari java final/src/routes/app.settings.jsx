
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Languages,
  Palette,
  Accessibility,
  Shield,
  Loader2,
} from "lucide-react";

import { useTheme } from "@/components/theme/ThemeProvider";
import { useLanguage } from "@/lib/LanguageContext";
import { apiFetch } from "@/lib/api";

export const Route = createFileRoute("/app/settings")({
  head: () => ({
    meta: [{ title: "Settings · AgriNex AI" }],
  }),
  component: SettingsPage,
});

const sections = [
  {
    id: "language",
    labelKey: "language",
    icon: Languages,
  },
  {
    id: "theme",
    labelKey: "theme",
    icon: Palette,
  },
  {
    id: "a11y",
    labelKey: "accessibility",
    icon: Accessibility,
  },
  {
    id: "privacy",
    labelKey: "privacy",
    icon: Shield,
  },
];

const languageOptions = [
  { code: "en", label: "English" },
  { code: "ta", label: "தமிழ்" },
  { code: "hi", label: "हिंदी" },
  { code: "te", label: "తెలుగు" },
  { code: "ml", label: "മലയാളം" },
  { code: "kn", label: "ಕನ್ನಡ" },
];

function SettingsPage() {
  const [active, setActive] = useState("language");
  const { t } = useLanguage();

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
      <aside className="space-y-1">
        {sections.map((section) => {
          const Icon = section.icon;

          return (
            <button
              key={section.id}
              type="button"
              onClick={() => setActive(section.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                active === section.id
                  ? "bg-primary/15 text-foreground"
                  : "text-muted-foreground hover:bg-accent"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t(section.labelKey)}
            </button>
          );
        })}
      </aside>

      <div className="rounded-3xl glass p-6">
        {active === "language" && <Language />}
        {active === "theme" && <ThemeSection />}
        {active === "a11y" && <A11y />}
        {active === "privacy" && <Privacy />}
      </div>
    </div>
  );
}

function Language() {
  const {
    language,
    changeLanguage,
    loading,
    t,
  } = useLanguage();

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleLanguageChange(code) {
    if (saving || code === language) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      await changeLanguage(code);
    } catch (err) {
      console.error(
        "Failed to save language:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to save language."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <Header
        title={t("language")}
        desc={t("chooseLanguage")}
      />

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          {t("loadingSettings")}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
            {languageOptions.map((item) => {
              const selected =
                language === item.code;

              return (
                <button
                  key={item.code}
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    handleLanguageChange(
                      item.code
                    )
                  }
                  className={`rounded-xl border px-3 py-3 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                    selected
                      ? "border-primary/50 bg-primary/15"
                      : "border-border bg-card/40 hover:bg-accent"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {saving && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              {t("savingLanguage")}
            </div>
          )}

          {error && (
            <p className="text-sm text-destructive">
              {error}
            </p>
          )}

          {!error && !saving && (
            <p className="text-xs text-muted-foreground">
              {t("languageSaved")}
            </p>
          )}
        </>
      )}
    </div>
  );
}

function ThemeSection() {
  const { theme, setTheme } = useTheme();
  const { t } = useLanguage();

  return (
    <div className="space-y-5">
      <Header
        title={t("appearance")}
        desc="Choose a theme that suits your day."
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {[
          {
            id: "dark",
            labelKey: "dark",
            bg: "bg-slate-900",
          },
          {
            id: "light",
            labelKey: "light",
            bg: "bg-white",
          },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() =>
              setTheme(item.id)
            }
            className={`overflow-hidden rounded-2xl border text-left ${
              theme === item.id
                ? "border-primary/60 ring-2 ring-primary/30"
                : "border-border"
            }`}
          >
            <div
              className={`h-24 ${item.bg}`}
            />

            <div className="px-3 py-2 text-sm font-medium">
              {t(item.labelKey)}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function A11y() {
  const { t } = useLanguage();

  const [settings, setSettings] = useState({
    highContrast: false,
    largeText: false,
  });

  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadAccessibilitySettings() {
      setLoading(true);
      setError("");

      try {
        const response = await apiFetch(
          "/api/v1/settings",
          {
            method: "GET",
          },
          "core"
        );

        const data = response?.data;

        if (mounted && data) {
          const highContrast =
            Boolean(data.highContrast);

          const largeText =
            Boolean(data.largeText);

          setSettings({
            highContrast,
            largeText,
          });

          applyAccessibility(
            highContrast,
            largeText
          );
        }
      } catch (err) {
        console.error(
          "Failed to load accessibility settings:",
          err
        );

        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load accessibility settings."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadAccessibilitySettings();

    return () => {
      mounted = false;
    };
  }, []);

  async function handleAccessibilityChange(
    key,
    value
  ) {
    if (savingKey) {
      return;
    }

    const previousValue =
      settings[key];

    setSettings((current) => ({
      ...current,
      [key]: value,
    }));

    setSavingKey(key);
    setError("");

    const nextSettings = {
      ...settings,
      [key]: value,
    };

    applyAccessibility(
      nextSettings.highContrast,
      nextSettings.largeText
    );

    try {
      await apiFetch(
        "/api/v1/settings",
        {
          method: "PUT",
          body: JSON.stringify({
            highContrast:
              nextSettings.highContrast,
            largeText:
              nextSettings.largeText,
          }),
        },
        "core"
      );
    } catch (err) {
      console.error(
        "Failed to save accessibility setting:",
        err
      );

      setSettings((current) => ({
        ...current,
        [key]: previousValue,
      }));

      applyAccessibility(
        key === "highContrast"
          ? previousValue
          : nextSettings.highContrast,
        key === "largeText"
          ? previousValue
          : nextSettings.largeText
      );

      setError(
        err instanceof Error
          ? err.message
          : "Unable to save accessibility setting."
      );
    } finally {
      setSavingKey("");
    }
  }

  const items = [
    {
      key: "highContrast",
      labelKey: "highContrast",
      desc: "Boost contrast for better readability.",
      supported: true,
    },
    {
      key: "largeText",
      labelKey: "largeText",
      desc: "Increase base font size by 15%.",
      supported: true,
    },
    {
      key: "reduceMotion",
      labelKey: "reduceMotion",
      desc: "Minimize animations and transitions.",
      supported: false,
    },
    {
      key: "screenReaderHints",
      labelKey: "screenReaderHints",
      desc: "Enable extra ARIA descriptions.",
      supported: false,
    },
  ];

  return (
    <div className="space-y-5">
      <Header
        title={t("accessibility")}
        desc="Make AgriNex easier to use."
      />

      {loading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          {t("loadingAccessibility")}
        </div>
      ) : (
        <>
          {items.map((item) => (
            <AccessibilityToggle
              key={item.key}
              label={t(item.labelKey)}
              desc={item.desc}
              on={
                item.supported
                  ? settings[item.key]
                  : false
              }
              disabled={
                !item.supported ||
                savingKey === item.key
              }
              supported={item.supported}
              saving={savingKey === item.key}
              onChange={(value) =>
                item.supported &&
                handleAccessibilityChange(
                  item.key,
                  value
                )
              }
              t={t}
            />
          ))}

          {error && (
            <p className="text-sm text-destructive">
              {error}
            </p>
          )}
        </>
      )}
    </div>
  );
}

function Privacy() {
  const { t } = useLanguage();

  const items = [
    {
      key: "shareDistrictOfficer",
      labelKey: "shareDistrictOfficer",
      desc: "Allow your assigned officer to view anonymized stats.",
    },
    {
      key: "contributeModel",
      labelKey: "contributeModel",
      desc: "Help train better models for your region.",
    },
    {
      key: "marketing",
      labelKey: "marketing",
      desc: "Receive product updates and offers.",
    },
  ];

  return (
    <div className="space-y-5">
      <Header
        title={t("privacy")}
        desc="You control how your farm data is shared."
      />

      {items.map((item) => (
        <Toggle
          key={item.key}
          label={t(item.labelKey)}
          desc={item.desc}
        />
      ))}
    </div>
  );
}

function AccessibilityToggle({
  label,
  desc,
  on,
  disabled,
  supported,
  saving,
  onChange,
  t,
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card/40 p-4">
      <div>
        <div className="flex items-center gap-2 text-sm font-medium">
          {label}

          {!supported && (
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
              {t("comingSoon")}
            </span>
          )}
        </div>

        <div className="text-xs text-muted-foreground">
          {desc}
        </div>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onChange(!on)}
        aria-pressed={on}
        className={`relative h-6 w-11 rounded-full transition-colors ${
          on
            ? "bg-primary"
            : "bg-muted"
        } disabled:cursor-not-allowed disabled:opacity-50`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            on
              ? "translate-x-5"
              : "translate-x-0.5"
          }`}
        />

        {saving && (
          <span className="absolute -right-6 top-1">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </span>
        )}
      </button>
    </div>
  );
}

function Toggle({ label, desc }) {
  const [on, setOn] = useState(true);

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card/40 p-4">
      <div>
        <div className="text-sm font-medium">
          {label}
        </div>

        <div className="text-xs text-muted-foreground">
          {desc}
        </div>
      </div>

      <button
        type="button"
        onClick={() =>
          setOn((value) => !value)
        }
        aria-pressed={on}
        className={`relative h-6 w-11 rounded-full transition-colors ${
          on
            ? "bg-primary"
            : "bg-muted"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
            on
              ? "translate-x-5"
              : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

function applyAccessibility(
  highContrast,
  largeText
) {
  if (typeof document === "undefined") {
    return;
  }

  document.documentElement.classList.toggle(
    "high-contrast",
    highContrast
  );

  document.documentElement.classList.toggle(
    "large-text",
    largeText
  );
}

function Header({ title, desc }) {
  return (
    <div>
      <h2 className="font-display text-xl font-semibold">
        {title}
      </h2>

      <p className="text-sm text-muted-foreground">
        {desc}
      </p>
    </div>
  );
}
