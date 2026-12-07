
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  CloudRain,
  Sun,
  Droplets,
  Wind,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  Wheat,
  Loader2,
  RefreshCw,
} from "lucide-react";
import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Line,
} from "recharts";
import { useCallback, useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";

export const Route = createFileRoute("/app/")({
  head: () => ({
    meta: [{ title: "Dashboard · AgriNex AI" }],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { t } = useLanguage();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const token = localStorage.getItem(
          "agrinex_access_token"
        );

        if (!token) {
          throw new Error(
            t("dashboardAuthenticationRequired")
          );
        }

        console.log(
          "Dashboard API URL:",
          "/api/v1/dashboard"
        );

        console.log(
          "Dashboard token present:",
          Boolean(token)
        );

        const controller = new AbortController();

        const timeoutId = setTimeout(() => {
          controller.abort();
        }, 10000);

        let response;

        try {
          response = await apiFetch(
            "/api/v1/dashboard",
            {
              method: "GET",
              signal: controller.signal,
            },
            "core"
          );
        } finally {
          clearTimeout(timeoutId);
        }

        console.log(
          "Dashboard response body:",
          response
        );

        const dashboardData =
          response?.success && response?.data
            ? response.data
            : response?.data
              ? response.data
              : response;

        if (!dashboardData) {
          throw new Error(
            t("invalidDashboardResponse")
          );
        }

        setDashboard(dashboardData);
      } catch (err) {
        console.error(
          "Dashboard loading failed:",
          err
        );

        if (err?.name === "AbortError") {
          setError(
            t("dashboardTimeout")
          );
        } else if (
          err instanceof Error &&
          err.message === "UNAUTHORIZED"
        ) {
          setError(
            t("dashboardUnauthorized")
          );
        } else {
          setError(
            err instanceof Error
              ? err.message
              : t("dashboardLoadFailed")
          );
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [t]
  );

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />

          <span>
            {t("loadingDashboard")}
          </span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl py-16">
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-center">
          <AlertTriangle className="mx-auto h-10 w-10 text-destructive" />

          <h2 className="mt-4 font-display text-xl font-semibold">
            {t("unableToLoadDashboard")}
          </h2>

          <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
            {error}
          </p>

          <button
            type="button"
            onClick={() => loadDashboard(true)}
            disabled={refreshing}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                refreshing ? "animate-spin" : ""
              }`}
            />

            {t("tryAgain")}
          </button>
        </div>
      </div>
    );
  }

  const {
    farmerGreetingName = t("farmer"),
    farmName = t("yourFarm"),
    kpis = {},
    yieldTrend = [],
    rainfallTrend = [],
    resourceUsage = [],
    weather = null,
  } = dashboard || {};

  const formattedYieldTrend =
    Array.isArray(yieldTrend)
      ? yieldTrend.map((item) => ({
          m: item.period,
          actual: Number(item.actual || 0),
          predicted: Number(item.predicted || 0),
        }))
      : [];

  const formattedRainfallTrend =
    Array.isArray(rainfallTrend)
      ? rainfallTrend.map((item) => ({
          m: item.period,
          mm: Number(item.mm || 0),
        }))
      : [];

  const formattedResourceUsage =
    Array.isArray(resourceUsage)
      ? resourceUsage.map((item) => ({
          k: item.key,
          v: Number(item.usagePct || 0),
        }))
      : [];

  const predictedYield =
    Number(kpis?.predictedYieldTPerAcre || 0);

  const farmHealth =
    Number(kpis?.farmHealthScore || 0);

  const riskLevel =
    kpis?.riskLevel || t("unknown");

  const profitForecast =
    Number(kpis?.profitForecastInr || 0);

  const overallTemperature =
    Number(weather?.temperatureC ?? 0);

  const feelsLike =
    Number(weather?.feelsLikeC ?? 0);

  const humidity =
    Number(weather?.humidityPct ?? 0);

  const wind =
    Number(weather?.windKmh ?? 0);

  const uvIndex =
    Number(weather?.uvIndex ?? 0);

  const weatherCondition =
    weather?.condition || t("unavailable");

  const forecast =
    Array.isArray(weather?.forecast)
      ? weather.forecast
      : [];

  const forecastDays =
    forecast.slice(0, 7);

  const riskIsLow =
    String(riskLevel).toLowerCase() === "low";

  return (
    <div className="space-y-6">

      {/* Hero */}
      <motion.section
        initial={{
          opacity: 0,
          y: 12,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        className="relative overflow-hidden rounded-3xl glass-strong p-6 md:p-8"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 aurora-bg opacity-60" />

        <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-primary">
              {t("greeting")},{" "}
              {farmerGreetingName}
            </div>

            <h1 className="mt-1 font-display text-3xl font-bold md:text-4xl">
              {t("yourFarmIsIn")}{" "}
              <span
                className={
                  riskIsLow
                    ? "text-success"
                    : "text-amber-500"
                }
              >
                {riskIsLow
                  ? t("goodShape")
                  : t("needsAttention")}
              </span>
              .
            </h1>

            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              {farmName}{" "}
              {t("farmMonitoringDescription")}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                loadDashboard(true)
              }
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card/60 px-4 py-2.5 text-sm font-medium backdrop-blur disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${
                  refreshing
                    ? "animate-spin"
                    : ""
                }`}
              />

              {t("refresh")}
            </button>
          </div>
        </div>
      </motion.section>

      {/* KPIs */}
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">

        <Kpi
          i={0}
          label={t("predictedYield")}
          value={`${predictedYield.toFixed(2)} t/acre`}
          icon={Wheat}
          tone="primary"
        />

        <Kpi
          i={1}
          label={t("farmHealth")}
          value={`${farmHealth} / 100`}
          icon={ShieldCheck}
          tone="success"
        />

        <Kpi
          i={2}
          label={t("riskLevel")}
          value={riskLevel}
          icon={AlertTriangle}
          tone="amber"
        />

        <Kpi
          i={3}
          label={t("profitForecast")}
          value={formatCurrency(profitForecast)}
          icon={TrendingUp}
          tone="sky"
        />
      </section>

      {/* Yield + Weather */}
      <section className="grid gap-4 lg:grid-cols-3">

        <Card
          title={t("yieldTrend")}
          subtitle={t("actualVsAiPrediction")}
          className="lg:col-span-2"
        >
          <div className="h-72">
            {formattedYieldTrend.length > 0 ? (
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <AreaChart
                  data={formattedYieldTrend}
                >
                  <defs>
                    <linearGradient
                      id="yield-area"
                      x1="0"
                      x2="0"
                      y1="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="oklch(0.78 0.21 148)"
                        stopOpacity={0.5}
                      />

                      <stop
                        offset="100%"
                        stopColor="oklch(0.78 0.21 148)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke="oklch(1 0 0 / 0.05)"
                  />

                  <XAxis
                    dataKey="m"
                    stroke="currentColor"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />

                  <YAxis
                    stroke="currentColor"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      background:
                        "var(--color-card)",
                      border:
                        "1px solid var(--color-border)",
                      borderRadius: 12,
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="actual"
                    stroke="oklch(0.78 0.21 148)"
                    strokeWidth={2.5}
                    fill="url(#yield-area)"
                  />

                  <Line
                    type="monotone"
                    dataKey="predicted"
                    stroke="oklch(0.78 0.16 230)"
                    strokeDasharray="4 4"
                    strokeWidth={2}
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                text={t("noYieldHistory")}
              />
            )}
          </div>
        </Card>

        <Card
          title={`${t("weather")} · ${
            weather?.locationName ||
            farmName
          }`}
          subtitle={t("currentConditions")}
        >
          <div className="flex items-end justify-between">
            <div>
              <div className="font-display text-5xl font-bold">
                {Math.round(
                  overallTemperature
                )}°
              </div>

              <div className="mt-1 text-sm capitalize text-muted-foreground">
                {weatherCondition} · {t("feels")}{" "}
                {Math.round(feelsLike)}°
              </div>
            </div>

            <CloudRain
              className="h-14 w-14 text-sky"
              strokeWidth={1.4}
            />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
            <Pill
              icon={Droplets}
              label={t("humidity")}
              value={`${humidity}%`}
            />

            <Pill
              icon={Wind}
              label={t("wind")}
              value={`${wind.toFixed(1)} km/h`}
            />

            <Pill
              icon={Sun}
              label={t("uv")}
              value={uvIndex.toFixed(1)}
            />
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1">
            {forecastDays.length > 0 ? (
              forecastDays.map(
                (item, index) => (
                  <div
                    key={`${item.day}-${index}`}
                    className="rounded-lg border border-border bg-card/40 p-2 text-center"
                  >
                    <div className="text-[10px] text-muted-foreground">
                      {shortDay(item.day)}
                    </div>

                    <div className="text-sm font-semibold">
                      {Math.round(
                        Number(item.maxC || 0)
                      )}°
                    </div>

                    <div className="text-[10px] text-muted-foreground">
                      {Number(
                        item.rainfallMm || 0
                      ).toFixed(1)}{" "}
                      mm
                    </div>
                  </div>
                )
              )
            ) : (
              <div className="col-span-7">
                <EmptyState
                  text={t("forecastUnavailable")}
                />
              </div>
            )}
          </div>
        </Card>
      </section>

      {/* Rainfall + Resource + Insights */}
      <section className="grid gap-4 lg:grid-cols-3">

        <Card
          title={t("rainfallTrend")}
          subtitle={t("recordedRainfall")}
        >
          <div className="h-56">
            {formattedRainfallTrend.length > 0 ? (
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart
                  data={formattedRainfallTrend}
                >
                  <CartesianGrid
                    stroke="oklch(1 0 0 / 0.05)"
                  />

                  <XAxis
                    dataKey="m"
                    stroke="currentColor"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />

                  <YAxis
                    stroke="currentColor"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      background:
                        "var(--color-card)",
                      border:
                        "1px solid var(--color-border)",
                      borderRadius: 12,
                    }}
                  />

                  <Bar
                    dataKey="mm"
                    radius={[
                      8,
                      8,
                      0,
                      0,
                    ]}
                    fill="oklch(0.78 0.16 230)"
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                text={t("noRainfallHistory")}
              />
            )}
          </div>
        </Card>

        <Card
          title={t("resourceUsage")}
          subtitle={t("seasonToDate")}
        >
          <div className="space-y-3">
            {formattedResourceUsage.length > 0 ? (
              formattedResourceUsage.map(
                (item) => (
                  <div key={item.k}>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">
                        {item.k}
                      </span>

                      <span className="font-medium">
                        {item.v}%
                      </span>
                    </div>

                    <div className="mt-1 h-2 rounded-full bg-muted">
                      <motion.div
                        initial={{
                          width: 0,
                        }}
                        animate={{
                          width: `${Math.min(
                            100,
                            Math.max(
                              0,
                              item.v
                            )
                          )}%`,
                        }}
                        transition={{
                          duration: 0.8,
                        }}
                        className="h-full rounded-full bg-gradient-to-r from-primary to-primary-glow"
                      />
                    </div>
                  </div>
                )
              )
            ) : (
              <EmptyState
                text={t("noResourceData")}
              />
            )}
          </div>
        </Card>

        <Card title={t("dashboardStatus")}>
          <ul className="space-y-3 text-sm">
            <Insight
              icon={Sparkles}
              tone="primary"
              text={t("liveDashboardLoaded", {
                farmName,
              })}
            />

            <Insight
              icon={ShieldCheck}
              tone="success"
              text={t("farmHealthCurrently", {
                farmHealth,
              })}
            />

            <Insight
              icon={AlertTriangle}
              tone="amber"
              text={t("overallRiskCurrently", {
                riskLevel,
              })}
            />
          </ul>
        </Card>
      </section>
    </div>
  );
}

function Kpi({
  label,
  value,
  icon: Icon,
  tone,
  i,
}) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 12,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        delay: i * 0.06,
      }}
      className="rounded-2xl glass p-5"
    >
      <div className="flex items-center justify-between">
        <div
          className={`grid h-10 w-10 place-items-center rounded-xl bg-${tone}/15 text-${tone}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-4 text-xs uppercase tracking-wider text-muted-foreground">
        {label}
      </div>

      <div className="mt-1 font-display text-2xl font-bold">
        {value}
      </div>
    </motion.div>
  );
}

function Card({
  title,
  subtitle,
  children,
  className = "",
}) {
  return (
    <div
      className={`rounded-2xl glass p-5 ${className}`}
    >
      <div className="mb-4 flex items-end justify-between">
        <div>
          <div className="font-display text-base font-semibold">
            {title}
          </div>

          {subtitle && (
            <div className="text-xs text-muted-foreground">
              {subtitle}
            </div>
          )}
        </div>
      </div>

      {children}
    </div>
  );
}

function Pill({
  icon: Icon,
  label,
  value,
}) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-border bg-card/40 px-2.5 py-2">
      <Icon className="h-3.5 w-3.5 text-muted-foreground" />

      <div className="leading-tight">
        <div className="text-[10px] text-muted-foreground">
          {label}
        </div>

        <div className="text-xs font-semibold">
          {value}
        </div>
      </div>
    </div>
  );
}

function Insight({
  icon: Icon,
  tone,
  text,
}) {
  return (
    <li className="flex gap-3 rounded-xl border border-border bg-card/50 p-3">
      <div
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-${tone}/15 text-${tone}`}
      >
        <Icon className="h-4 w-4" />
      </div>

      <div className="text-sm">
        {text}
      </div>
    </li>
  );
}

function EmptyState({ text }) {
  return (
    <div className="flex h-full items-center justify-center text-center text-sm text-muted-foreground">
      {text}
    </div>
  );
}

function shortDay(day) {
  if (!day) {
    return "—";
  }

  const value = String(day);

  if (value.length <= 3) {
    return value;
  }

  return value.slice(0, 3);
}

function formatCurrency(value) {
  const amount = Number(value || 0);

  if (amount >= 10000000) {
    return `₹${(
      amount / 10000000
    ).toFixed(2)}Cr`;
  }

  if (amount >= 100000) {
    return `₹${(
      amount / 100000
    ).toFixed(2)}L`;
  }

  if (amount >= 1000) {
    return `₹${(
      amount / 1000
    ).toFixed(1)}k`;
  }

  return `₹${amount.toLocaleString(
    "en-IN"
  )}`;
}
