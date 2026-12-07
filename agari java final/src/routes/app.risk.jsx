import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Droplets,
  CloudRain,
  Bug,
  Wheat,
  AlertTriangle,
  RefreshCw,
  Loader2,
  Upload,
  X,
  Image as ImageIcon,
  Sparkles,
} from "lucide-react";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { apiFetch } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";

export const Route = createFileRoute("/app/risk")({
  head: () => ({
    meta: [{ title: "Risk Analytics · AgriNex AI" }],
  }),
  component: RiskPage,
});

const riskConfig = {
  DROUGHT: {
    labelKey: "drought",
    color: "amber",
    icon: Droplets,
  },
  FLOOD: {
    labelKey: "flood",
    color: "sky",
    icon: CloudRain,
  },
  LOW_YIELD: {
    labelKey: "lowYield",
    color: "primary",
    icon: Wheat,
  },
  PEST: {
    labelKey: "pest",
    color: "danger",
    icon: Bug,
  },
};

function RiskPage() {
  const { t } = useLanguage();

  const [riskData, setRiskData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // AI Crop Health Diagnosis state
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [diagnosisLoading, setDiagnosisLoading] = useState(false);
  const [diagnosisError, setDiagnosisError] = useState("");
  const [diagnosisResult, setDiagnosisResult] = useState(null);

  const loadRiskAnalysis = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiFetch(
        "/api/v1/risk/overview",
        {
          method: "GET",
        },
        "core"
      );

      if (!response?.success) {
        throw new Error(
          response?.message ||
            t("unableToLoadRiskAnalysis")
        );
      }

      setRiskData(response.data);
    } catch (err) {
      console.error(
        "Risk analysis error:",
        err
      );

      if (
        err instanceof Error &&
        err.message === "UNAUTHORIZED"
      ) {
        setError(
          t("riskUnauthorized")
        );
      } else {
        setError(
          err?.message ||
            t("unableToLoadRiskAnalysis")
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRiskAnalysis();
  }, []);

  // Create image preview
  const handleImageSelect = (event) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith("image/")) {
      setDiagnosisError(
        "Please select a valid image file."
      );
      return;
    }

    // 32 MB maximum
    if (file.size > 32 * 1024 * 1024) {
      setDiagnosisError(
        "Image size must be less than 32 MB."
      );
      return;
    }

    setDiagnosisError("");
    setDiagnosisResult(null);
    setSelectedImage(file);

    const previewUrl =
      URL.createObjectURL(file);

    setImagePreview(previewUrl);
  };

  const removeSelectedImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setSelectedImage(null);
    setImagePreview("");
    setDiagnosisResult(null);
    setDiagnosisError("");
  };

  // Send image to backend
  const analyzeCropImage = async () => {
    if (!selectedImage) {
      setDiagnosisError(
        "Please select a crop image first."
      );
      return;
    }

    try {
      setDiagnosisLoading(true);
      setDiagnosisError("");
      setDiagnosisResult(null);

      const formData = new FormData();

      formData.append(
        "file",
        selectedImage
      );

      const response = await apiFetch(
        "/api/v1/risk/agrio/diagnose",
        {
          method: "POST",
          body: formData,
        },
        "core"
      );

      if (!response?.success) {
        throw new Error(
          response?.message ||
            "Unable to analyze the crop image."
        );
      }

      setDiagnosisResult(
        response.data
      );
    } catch (err) {
      console.error(
        "Crop diagnosis error:",
        err
      );

      if (
        err instanceof Error &&
        err.message === "UNAUTHORIZED"
      ) {
        setDiagnosisError(
          "Your session has expired. Please log in again."
        );
      } else {
        setDiagnosisError(
          err?.message ||
            "Unable to analyze the crop image."
        );
      }
    } finally {
      setDiagnosisLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(
          imagePreview
        );
      }
    };
  }, [imagePreview]);

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          {t("loadingRiskAnalysis")}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <header>
          <div className="text-xs uppercase tracking-[0.2em] text-primary">
            {t("riskAnalytics")}
          </div>

          <h1 className="font-display text-3xl font-bold md:text-4xl">
            {t("anticipateDeRiskDecide")}
          </h1>
        </header>

        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 text-red-400" />

            <div>
              <div className="font-semibold text-red-300">
                {t("unableToLoadRiskAnalysis")}
              </div>

              <p className="mt-1 text-sm text-red-200/80">
                {error}
              </p>

              <button
                type="button"
                onClick={loadRiskAnalysis}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-red-400/30 px-4 py-2 text-sm hover:bg-red-500/10"
              >
                <RefreshCw className="h-4 w-4" />
                {t("retry")}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const risks = Array.isArray(
    riskData?.risks
  )
    ? riskData.risks
    : [];

  const trend = Array.isArray(
    riskData?.weeklyTrend
  )
    ? riskData.weeklyTrend
        .filter((item) => item)
        .map((item) => ({
          w: item.week,
          drought: item.drought,
          flood: item.flood,
          pest: item.pest,
        }))
    : [];

  const overallScore = Number(
    riskData?.overallScore ?? 0
  );

  const overallLevel =
    riskData?.overallLevel || "LOW";

  return (
    <div className="space-y-6">

      {/* Header */}
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-primary">
            {t("riskAnalytics")}
          </div>

          <h1 className="font-display text-3xl font-bold md:text-4xl">
            {t("anticipateDeRiskDecide")}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            {t("multiModelRiskForecast")}
          </p>
        </div>

        <button
          type="button"
          onClick={loadRiskAnalysis}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm hover:bg-card"
        >
          <RefreshCw className="h-4 w-4" />
          {t("refresh")}
        </button>
      </header>

      {/* Overall Risk */}
      <section className="rounded-3xl glass p-6">
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              {t("overallFarmRisk")}
            </div>

            <div className="mt-2 flex items-baseline gap-3">
              <div className="font-display text-5xl font-bold">
                {overallScore}%
              </div>

              <div className="rounded-full border border-border px-3 py-1 text-xs font-semibold">
                {translateRiskLevel(
                  overallLevel,
                  t
                )}
              </div>
            </div>

            <p className="mt-2 text-sm text-muted-foreground">
              {t("combinedRiskAssessment")}
            </p>
          </div>

          <div className="min-w-[180px]">
            <div className="mb-2 flex justify-between text-xs text-muted-foreground">
              <span>
                {t("riskLevel")}
              </span>

              <span>
                {overallScore}%
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-muted">
              <motion.div
                initial={{
                  width: 0,
                }}
                animate={{
                  width: `${Math.min(
                    100,
                    Math.max(
                      0,
                      overallScore
                    )
                  )}%`,
                }}
                transition={{
                  duration: 0.8,
                }}
                className="h-full rounded-full bg-primary"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Risk Cards */}
      <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {risks.map((risk, index) => {
          const config =
            riskConfig[risk.type];

          if (!config) {
            return null;
          }

          return (
            <RiskCard
              key={risk.type}
              type={risk.type}
              label={t(config.labelKey)}
              value={risk.score}
              confidence={risk.confidence}
              description={risk.description}
              color={config.color}
              Icon={config.icon}
              index={index}
              t={t}
            />
          );
        })}
      </section>

      {/* Weekly Trend */}
      <section className="rounded-3xl glass p-6">
        <div className="flex items-end justify-between">
          <div>
            <div className="font-display text-lg font-semibold">
              {t("twelveWeekRiskTrend")}
            </div>

            <div className="text-xs text-muted-foreground">
              {t("storedRiskAssessments")}
            </div>
          </div>
        </div>

        <div className="mt-4 h-80">
          {trend.length > 0 ? (
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <LineChart data={trend}>
                <CartesianGrid
                  stroke="oklch(1 0 0 / 0.05)"
                />

                <XAxis
                  dataKey="w"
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
                  domain={[0, 100]}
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

                <Line
                  type="monotone"
                  dataKey="drought"
                  name={t("drought")}
                  stroke="oklch(0.82 0.17 75)"
                  strokeWidth={2.5}
                  dot={false}
                  connectNulls={false}
                />

                <Line
                  type="monotone"
                  dataKey="flood"
                  name={t("flood")}
                  stroke="oklch(0.78 0.16 230)"
                  strokeWidth={2.5}
                  dot={false}
                  connectNulls={false}
                />

                <Line
                  type="monotone"
                  dataKey="pest"
                  name={t("pest")}
                  stroke="oklch(0.65 0.24 25)"
                  strokeWidth={2.5}
                  dot={false}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              {t("noHistoricalRiskTrend")}
            </div>
          )}
        </div>
      </section>

      {/* Risk Details */}
      <section className="rounded-3xl glass p-6">
        <div className="font-display text-lg font-semibold">
          {t("riskAssessmentDetails")}
        </div>

        <div className="mt-4 space-y-3">
          {risks.map((risk) => {
            const config =
              riskConfig[risk.type];

            if (!config) {
              return null;
            }

            return (
              <div
                key={risk.type}
                className="rounded-2xl border border-border bg-card/40 p-4"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="font-medium">
                      {t(config.labelKey)}{" "}
                      {t("risk")}
                    </div>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {risk.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground">
                        {t("risk")}
                      </div>

                      <div className="font-display text-xl font-bold">
                        {risk.score}%
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs text-muted-foreground">
                        {t("confidence")}
                      </div>

                      <div className="font-display text-xl font-bold">
                        {risk.confidence}%
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================================
          AI CROP HEALTH DIAGNOSIS
          ========================================================= */}
      <section className="rounded-3xl glass p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary">
                <Sparkles className="h-5 w-5" />
              </div>

              <div>
                <div className="font-display text-lg font-semibold">
                  AI Crop Health Diagnosis
                </div>

                <div className="text-xs text-muted-foreground">
                  Upload a crop leaf image for AI-powered disease analysis
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Upload area */}
        {!selectedImage ? (
          <label
            htmlFor="crop-health-image"
            className="mt-6 flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/30 p-8 text-center transition hover:border-primary/50 hover:bg-card/50"
          >
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary">
              <Upload className="h-7 w-7" />
            </div>

            <div className="mt-4 font-medium">
              Upload Crop Image
            </div>

            <div className="mt-1 text-sm text-muted-foreground">
              Select a clear image of a crop leaf
            </div>

            <div className="mt-2 text-xs text-muted-foreground">
              JPG, JPEG, PNG · Maximum 32 MB
            </div>

            <input
              id="crop-health-image"
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              onChange={handleImageSelect}
              className="hidden"
            />
          </label>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]">

            {/* Image Preview */}
            <div className="relative overflow-hidden rounded-2xl border border-border bg-card/30">
              <img
                src={imagePreview}
                alt="Selected crop"
                className="h-72 w-full object-cover"
              />

              <button
                type="button"
                onClick={removeSelectedImage}
                disabled={diagnosisLoading}
                className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/60 text-white backdrop-blur transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-50"
                title="Remove image"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-3 py-2 text-xs text-white backdrop-blur">
                {selectedImage.name}
              </div>
            </div>

            {/* Analysis Controls */}
            <div className="flex flex-col justify-center">
              <div className="flex items-center gap-3 rounded-2xl border border-border bg-card/30 p-4">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <ImageIcon className="h-5 w-5" />
                </div>

                <div className="min-w-0">
                  <div className="text-sm font-medium">
                    Image ready for analysis
                  </div>

                  <div className="mt-1 truncate text-xs text-muted-foreground">
                    {selectedImage.name}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={analyzeCropImage}
                disabled={diagnosisLoading}
                className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {diagnosisLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing Image...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Analyze Image
                  </>
                )}
              </button>

              <p className="mt-3 text-xs text-muted-foreground">
                The image will be securely sent to the AgriNex AI backend for analysis.
              </p>
            </div>
          </div>
        )}

        {/* Diagnosis Error */}
        {diagnosisError && (
          <div className="mt-4 rounded-2xl border border-red-500/30 bg-red-500/10 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />

              <div>
                <div className="font-medium text-red-300">
                  Image Analysis Error
                </div>

                <p className="mt-1 text-sm text-red-200/80">
                  {diagnosisError}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Diagnosis Result */}
        {diagnosisResult && (
          <div className="mt-6 rounded-2xl border border-primary/20 bg-primary/5 p-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />

              <div className="font-display text-lg font-semibold">
                AI Diagnosis Result
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-3">

              {/* Crop */}
              <div className="rounded-2xl border border-border bg-card/40 p-4">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  Crop
                </div>

                <div className="mt-2 font-display text-xl font-bold">
                  {formatCropName(
                    diagnosisResult?.crop
                  )}
                </div>

                {diagnosisResult?.cropConfidence != null && (
                  <div className="mt-1 text-xs text-muted-foreground">
                    Crop confidence:{" "}
                    {formatConfidence(
                      diagnosisResult.cropConfidence
                    )}
                  </div>
                )}
              </div>

              {/* Disease */}
              <div className="rounded-2xl border border-border bg-card/40 p-4">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  Disease / Health
                </div>

                <div className="mt-2 font-display text-xl font-bold">
                  {getDiagnosisDisease(
                    diagnosisResult
                  )}
                </div>
              </div>

              {/* Confidence */}
              <div className="rounded-2xl border border-border bg-card/40 p-4">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  Confidence
                </div>

                <div className="mt-2 font-display text-xl font-bold">
                  {formatDiagnosisConfidence(
                    diagnosisResult
                  )}
                </div>
              </div>
            </div>

            {/* Prediction details */}
            {Array.isArray(
              diagnosisResult?.predictions
            ) &&
              diagnosisResult.predictions.length > 0 && (
                <div className="mt-5">
                  <div className="text-sm font-semibold">
                    Prediction Details
                  </div>

                  <div className="mt-3 space-y-2">
                    {diagnosisResult.predictions
                      .slice(0, 3)
                      .map(
                        (prediction, index) => (
                          <div
                            key={
                              prediction?.id ||
                              index
                            }
                            className="flex items-center justify-between rounded-xl border border-border bg-card/30 px-4 py-3"
                          >
                            <div className="text-sm">
                              {prediction?.commonName ||
                                prediction?.disease ||
                                prediction?.id ||
                                "Unknown"}
                            </div>

                            <div className="text-sm font-semibold">
                              {formatConfidence(
                                prediction?.confidence
                              )}
                            </div>
                          </div>
                        )
                      )}
                  </div>
                </div>
              )}
          </div>
        )}
      </section>
    </div>
  );
}

function RiskCard({
  label,
  value,
  confidence,
  description,
  color,
  Icon,
  index,
  t,
}) {
  const score = Number(
    value ?? 0
  );

  const level =
    score >= 70
      ? "high"
      : score >= 40
        ? "moderate"
        : "low";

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
        delay: index * 0.06,
      }}
      className="rounded-2xl glass p-5"
    >
      <div className="flex items-center justify-between">
        <div
          className={`grid h-10 w-10 place-items-center rounded-xl bg-${color}/15 text-${color}`}
        >
          <Icon className="h-5 w-5" />
        </div>

        <div className="text-xs text-muted-foreground">
          {confidence}% {t("confidenceShort")}
        </div>
      </div>

      <div className="mt-3 text-xs uppercase tracking-wider text-muted-foreground">
        {label} {t("risk")}
      </div>

      <div className="mt-1 flex items-baseline gap-2">
        <div className="font-display text-3xl font-bold">
          {score}%
        </div>

        <div
          className={`text-xs font-medium text-${color}`}
        >
          {translateRiskLevel(
            level,
            t
          )}
        </div>
      </div>

      <div className="mt-3 h-2 rounded-full bg-muted">
        <motion.div
          initial={{
            width: 0,
          }}
          animate={{
            width: `${Math.min(
              100,
              Math.max(
                0,
                score
              )
            )}%`,
          }}
          transition={{
            duration: 0.8,
          }}
          className={`h-full rounded-full bg-${color}`}
        />
      </div>

      <p className="mt-3 text-xs text-muted-foreground">
        {description}
      </p>
    </motion.div>
  );
}

function translateRiskLevel(level, t) {
  const levelKeys = {
    HIGH: "high",
    high: "high",

    MODERATE: "moderate",
    moderate: "moderate",

    LOW: "low",
    low: "low",
  };

  return t(
    levelKeys[level] || "unknown"
  );
}

/*
 * ============================================================
 * AI DIAGNOSIS DISPLAY HELPERS
 * ============================================================
 */

function formatCropName(crop) {
  if (!crop) {
    return "Unknown";
  }

  return String(crop)
    .replaceAll("_", " ")
    .trim();
}

function formatConfidence(value) {
  if (
    value === null ||
    value === undefined ||
    Number.isNaN(Number(value))
  ) {
    return "N/A";
  }

  const numericValue =
    Number(value);

  // Supports both 0-1 and 0-100 formats.
  const percentage =
    numericValue <= 1
      ? numericValue * 100
      : numericValue;

  return `${percentage.toFixed(1)}%`;
}

function getDiagnosisDisease(result) {
  if (!result) {
    return "Unknown";
  }

  if (result.disease) {
    return result.disease;
  }

  if (result.diseaseName) {
    return result.diseaseName;
  }

  if (
    Array.isArray(result.predictions) &&
    result.predictions.length > 0
  ) {
    const prediction =
      result.predictions[0];

    return (
      prediction?.commonName ||
      prediction?.disease ||
      prediction?.id ||
      "Unknown"
    );
  }

  return "Unknown";
}

function formatDiagnosisConfidence(result) {
  if (!result) {
    return "N/A";
  }

  if (
    result.confidence !==
      undefined &&
    result.confidence !== null
  ) {
    return formatConfidence(
      result.confidence
    );
  }

  if (
    Array.isArray(result.predictions) &&
    result.predictions.length > 0
  ) {
    return formatConfidence(
      result.predictions[0]
        ?.confidence
    );
  }

  return "N/A";
}