import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Droplets,
  FlaskConical,
  CloudRain,
  Wheat,
  TrendingUp,
  AlertTriangle,
  Sprout,
} from "lucide-react";

import { apiFetch } from "@/lib/api";
import { useLanguage } from "@/lib/LanguageContext";

export const Route = createFileRoute("/app/twin")({
  head: () => ({
    meta: [{ title: "Digital Twin · AgriNex AI" }],
  }),
  component: TwinPage,
});

const SUPPORTED_CROPS = [
  "Paddy",
  "Wheat",
  "Maize",
  "Cotton",
  "Sugarcane",
  "Groundnut",
  "Mango",
  "Banana",
  "Tomato",
  "Onion",
  "Potato",
  "Chilli",
  "Turmeric",
  "Coconut",
  "Millet",
];

function TwinPage() {
  const { t } = useLanguage();

  const [rain, setRain] = useState(65);
  const [fert, setFert] = useState(50);
  const [irrig, setIrrig] = useState(55);

  /*
   * The crop is now selectable.
   *
   * The backend still uses the logged-in farmer's
   * farm details for the simulation.
   */
  const [crop, setCrop] = useState("Paddy");

  const [simulation, setSimulation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /*
   * =========================================================
   * NEXT CROP
   *
   * Selecting a crop here switches the Digital Twin to that
   * crop. It does NOT calculate seed quantity or seed cost.
   * =========================================================
   */
  const [showNextCrop, setShowNextCrop] = useState(false);
  const [nextCrop, setNextCrop] = useState("Maize");
  const [nextCropLoading, setNextCropLoading] = useState(false);
  const [nextCropError, setNextCropError] = useState("");

  /*
   * =========================================================
   * RUN DIGITAL TWIN SIMULATION
   * =========================================================
   */

  const runSimulation = async (
    selectedCrop = crop,
    rainfall = rain,
    fertilizer = fert,
    irrigation = irrig
  ) => {
    if (!selectedCrop) {
      setError("Please select a crop.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await apiFetch(
        "/api/v1/twin/simulate",
        {
          method: "POST",

          /*
           * IMPORTANT:
           *
           * Crop is now included because the farmer
           * can simulate any supported crop.
           */
          body: JSON.stringify({
            crop: selectedCrop,
            rainfallPct: Number(rainfall),
            fertilizerPct: Number(fertilizer),
            irrigationPct: Number(irrigation),
          }),
        },
        "core"
      );

      const simulationResult =
        result?.data ?? result;

      if (!simulationResult) {
        throw new Error(
          t("digitalTwinEmptyResponse")
        );
      }

      console.log(
        "DIGITAL TWIN RESPONSE:",
        result
      );

      setSimulation(simulationResult);

      /*
       * Always use the normalized crop returned by backend.
       */
      setCrop(
        simulationResult.crop ||
          selectedCrop
      );

    } catch (err) {

      console.error(
        "Digital Twin Error:",
        err
      );

      if (
        err instanceof Error &&
        err.message === "UNAUTHORIZED"
      ) {
        setError(
          t("digitalTwinUnauthorized")
        );
      } else {
        setError(
          err instanceof Error
            ? err.message
            : t("digitalTwinConnectionError")
        );
      }

    } finally {

      setLoading(false);
    }
  };

  /*
   * =========================================================
   * SWITCH DIGITAL TWIN TO NEXT CROP
   * =========================================================
   */
  const switchToNextCrop = async () => {
    if (!nextCrop) {
      setNextCropError("Please select a crop.");
      return;
    }

    setNextCropLoading(true);
    setNextCropError("");
    setError("");

    try {
      const result = await apiFetch(
        "/api/v1/twin/next-crop",
        {
          method: "POST",
          body: JSON.stringify({
            crop: nextCrop,
          }),
        },
        "core"
      );

      const simulationResult =
        result?.data ?? result;

      if (!simulationResult) {
        throw new Error(
          t("digitalTwinEmptyResponse")
        );
      }

      console.log(
        "NEXT CROP DIGITAL TWIN RESPONSE:",
        result
      );

      /*
       * The backend has already simulated the selected crop.
       * Replace the current Twin with that result.
       */
      setSimulation(simulationResult);
      setCrop(
        simulationResult.crop || nextCrop
      );

      /*
       * The Next Crop endpoint starts the new Twin at the
       * standard optimal scenario values. Keep the sliders
       * synchronized with the returned simulation.
       */
      setRain(70);
      setFert(55);
      setIrrig(60);

      setShowNextCrop(false);
    } catch (err) {
      console.error(
        "Next Crop Digital Twin Error:",
        err
      );

      setNextCropError(
        err instanceof Error
          ? err.message
          : t("digitalTwinConnectionError")
      );
    } finally {
      setNextCropLoading(false);
    }
  };

  /*
   * =========================================================
   * LOAD CURRENT FARM CROP
   *
   * This only chooses the initial crop.
   * The farmer can change it afterward.
   * =========================================================
   */

  useEffect(() => {

    const loadCurrentCrop = async () => {

      try {

        const result = await apiFetch(
          "/api/v1/twin/current",
          {
            method: "GET",
          },
          "core"
        );

        const current =
          result?.data ?? result;

        const currentCrop =
          current?.crop;

        if (
          currentCrop &&
          SUPPORTED_CROPS.some(
            (item) =>
              item.toLowerCase() ===
              String(currentCrop).toLowerCase()
          )
        ) {

          setCrop(
            SUPPORTED_CROPS.find(
              (item) =>
                item.toLowerCase() ===
                String(currentCrop).toLowerCase()
            ) || "Paddy"
          );

        }

        /*
         * Run initial simulation.
         */
        await runSimulation(
          currentCrop || "Paddy"
        );

      } catch (err) {

        console.error(
          "Failed to load current Digital Twin crop:",
          err
        );

        /*
         * Even if /current fails, try a normal
         * simulation using Paddy.
         */
        runSimulation("Paddy");
      }
    };

    loadCurrentCrop();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /*
   * =========================================================
   * CROP CHANGE
   * =========================================================
   */

  const handleCropChange = (value) => {

    setCrop(value);

    runSimulation(
      value,
      rain,
      fert,
      irrig
    );
  };

  /*
   * =========================================================
   * RESET TO OPTIMAL
   * =========================================================
   */

  const resetOptimal = () => {

    const optimalRain = 70;
    const optimalFert = 55;
    const optimalIrrig = 60;

    setRain(optimalRain);
    setFert(optimalFert);
    setIrrig(optimalIrrig);

    runSimulation(
      crop,
      optimalRain,
      optimalFert,
      optimalIrrig
    );
  };

  /*
   * =========================================================
   * SLIDER CHANGE
   * =========================================================
   */

  const handleRainChange = (value) => {

    setRain(value);

    runSimulation(
      crop,
      value,
      fert,
      irrig
    );
  };

  const handleFertChange = (value) => {

    setFert(value);

    runSimulation(
      crop,
      rain,
      value,
      irrig
    );
  };

  const handleIrrigChange = (value) => {

    setIrrig(value);

    runSimulation(
      crop,
      rain,
      fert,
      value
    );
  };

  /*
   * =========================================================
   * DISPLAY VALUES
   * =========================================================
   */

  const predictedYield =
    simulation?.predictedYield ?? 0;

  const profitPerAcre =
    simulation?.profitPerAcre ?? 0;

  const totalProfit =
    simulation?.totalProfit ?? 0;

  const riskScore =
    simulation?.riskScore ?? 0;

  const confidence =
    simulation?.confidence ?? 0;

  const soilMoisture =
    simulation?.soilMoisture ?? 0;

  const ndvi =
    simulation?.ndvi ?? 0;

  const farmName =
    simulation?.farmName ??
    t("farm");

  const district =
    simulation?.district ??
    t("unknown");

  const state =
    simulation?.state ?? "";

  const areaAcres =
    simulation?.areaAcres ?? 0;

  const soilType =
    simulation?.soilType ??
    t("unknown");

  const irrigationType =
    simulation?.irrigationType ??
    t("unknown");

  const aiNarrative =
    simulation?.aiNarrative ||
    t("digitalTwinDefaultNarrative");

  const recommendation =
    simulation?.recommendation ||
    t("noRecommendation");

  return (
    <div className="space-y-6">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="flex flex-wrap items-end justify-between gap-3">

        <div>

          <div className="text-xs uppercase tracking-[0.2em] text-primary">
            {t("digitalTwin")}
          </div>

          <h1 className="font-display text-3xl font-bold md:text-4xl">
            {t("simulateSeason")}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            {farmName} · {areaAcres}{" "}
            {t("acres")} · {district}
            {state ? `, ${state}` : ""}
          </p>

        </div>

        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">

          <span
            className={`h-2 w-2 rounded-full ${
              loading
                ? "animate-pulse bg-amber-500"
                : "animate-pulse-glow bg-primary"
            }`}
          />

          {loading
            ? t("simulating")
            : t("liveTwinSynced")}

        </div>

      </header>

      {/* =====================================================
          ERROR
      ===================================================== */}

      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">

          <strong>
            {t("digitalTwinError")}:
          </strong>{" "}

          {error}

        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">

        {/* =================================================
            FARM VISUALIZATION
        ================================================= */}

        <div className="relative overflow-hidden rounded-3xl glass-strong p-6">

          <div className="pointer-events-none absolute inset-0 grid-bg opacity-40" />

          <div className="relative flex flex-wrap items-center justify-between gap-3">

            <div>

              <div className="font-display font-semibold">
                {t("farmTwin")} · {farmName}
              </div>

              <div className="mt-1 text-xs text-muted-foreground">
                {soilType} {t("soil")} ·{" "}
                {irrigationType} {t("irrigation")}
              </div>

            </div>

            {/* =================================================
                CROP SELECTOR
            ================================================= */}

            <div className="flex items-center gap-2">

              <Sprout className="h-4 w-4 text-primary" />

              <select
                value={crop}
                onChange={(e) =>
                  handleCropChange(
                    e.target.value
                  )
                }
                disabled={loading}
                aria-label={t("selectCrop")}
                className="rounded-xl border border-border bg-card/80 px-3 py-2 text-sm font-medium outline-none transition focus:ring-2 focus:ring-primary/40 disabled:opacity-50"
              >

                {SUPPORTED_CROPS.map(
                  (cropName) => (
                    <option
                      key={cropName}
                      value={cropName}
                    >
                      {translateCropName(
                        cropName,
                        t
                      )}
                    </option>
                  )
                )}

              </select>

            </div>

          </div>

          {/* =================================================
              FARM AREA
          ================================================= */}

          <div className="relative mt-5 h-80 overflow-hidden rounded-2xl bg-gradient-to-br from-primary/30 via-sky/20 to-amber/20 ring-1 ring-border">

            <div className="absolute inset-0 grid-bg opacity-50" />

            <motion.div
              key={crop}
              initial={{
                scale: 0.6,
                opacity: 0,
              }}
              animate={{
                scale: 1,
                opacity: 1,
              }}
              transition={{
                type: "spring",
              }}
              className="absolute inset-0 grid place-items-center"
            >

              <div className="grid h-32 w-32 place-items-center rounded-full bg-background/70 backdrop-blur ring-1 ring-border">

                <Wheat
                  className="h-16 w-16 text-primary"
                  strokeWidth={1.4}
                />

              </div>

            </motion.div>

            <Indicator
              pos="top-4 left-4"
              icon={CloudRain}
              label={t("rainfall")}
              value={`${rain}%`}
              tone="sky"
            />

            <Indicator
              pos="top-4 right-4"
              icon={Droplets}
              label={t("soilMoisture")}
              value={`${Number(
                soilMoisture
              ).toFixed(1)}%`}
              tone="primary"
            />

            <Indicator
              pos="bottom-4 left-4"
              icon={FlaskConical}
              label={t("fertilizer")}
              value={`${fert}%`}
              tone="amber"
            />

            <Indicator
              pos="bottom-4 right-4"
              icon={Sparkles}
              label={t("ndvi")}
              value={Number(
                ndvi
              ).toFixed(2)}
              tone="success"
            />

          </div>

          {/* =================================================
              OUTPUT CARDS
          ================================================= */}

          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">

            <Out
              label={t("predictedYield")}
              value={`${Number(
                predictedYield
              ).toFixed(2)} t`}
              sub={t("perAcre")}
              tone="primary"
              icon={Wheat}
            />

            <Out
              label={t("profitPerAcre")}
              value={`₹${Number(
                profitPerAcre
              ).toLocaleString()}`}
              sub={t("backendPrediction")}
              tone="sky"
              icon={TrendingUp}
            />

            <Out
              label={t("risk")}
              value={`${Number(
                riskScore
              ).toFixed(1)}%`}
              sub={
                riskScore > 50
                  ? t("elevated")
                  : t("low")
              }
              tone={
                riskScore > 50
                  ? "amber"
                  : "success"
              }
              icon={AlertTriangle}
            />

            <Out
              label={t("confidence")}
              value={`${Number(
                confidence
              ).toFixed(1)}%`}
              sub={t("modelCertainty")}
              tone="success"
              icon={Sparkles}
            />

          </div>

          {/* =================================================
              TOTAL PROFIT
          ================================================= */}

          <div className="mt-3 rounded-2xl border border-border bg-card/60 p-4">

            <div className="text-xs text-muted-foreground">
              {t("totalProjectedProfit")}
            </div>

            <div className="mt-1 font-display text-2xl font-bold">
              ₹{Number(
                totalProfit
              ).toLocaleString()}
            </div>

          </div>

        </div>

        {/* =================================================
            CONTROLS
        ================================================= */}

        <div className="space-y-4">

          {/* =================================================
              SELECTED CROP INFORMATION
          ================================================= */}

          <div className="rounded-2xl glass p-5">

            <div className="flex items-center gap-2">

              <Sprout className="h-5 w-5 text-primary" />

              <div>

                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  Simulation Crop
                </div>

                <div className="font-display text-xl font-bold">
                  {translateCropName(
                    crop,
                    t
                  )}
                </div>

              </div>

            </div>

            <p className="mt-2 text-xs text-muted-foreground">
              You can simulate different crops using the same
              farmer farm, soil, irrigation and weather data.
            </p>

          </div>

          <Slider
            label={t("rainfall")}
            value={rain}
            onChange={handleRainChange}
            unit={t("percentOfNormal")}
            disabled={loading}
          />

          <Slider
            label={t("fertilizer")}
            value={fert}
            onChange={handleFertChange}
            unit="%"
            disabled={loading}
          />

          <Slider
            label={t("irrigation")}
            value={irrig}
            onChange={handleIrrigChange}
            unit="%"
            disabled={loading}
          />

          {/* =================================================
              AI COMMENTARY
          ================================================= */}

          <div className="rounded-2xl glass p-5">

            <div className="flex items-center gap-2 font-display text-sm font-semibold">

              <Sparkles className="h-4 w-4 text-primary" />

              {t("aiCommentary")}

            </div>

            <p className="mt-2 text-sm text-muted-foreground">
              {aiNarrative}
            </p>

            {/* RECOMMENDATION */}

            <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-3">

              <div className="text-xs font-semibold text-primary">
                {t("recommendation")}
              </div>

              <div className="mt-1 text-sm">
                {recommendation}
              </div>

            </div>

            {/* BUTTONS */}

            <div className="mt-4 flex flex-wrap gap-2">

              <button
                type="button"
                onClick={resetOptimal}
                disabled={loading}
                className="rounded-xl border border-border bg-card/60 px-3 py-2 text-xs disabled:opacity-50"
              >
                {t("resetOptimal")}
              </button>

              <button
                type="button"
                onClick={() => {
                  console.log(
                    "SCENARIO TO SAVE:",
                    {
                      crop,
                      rainfallPct: rain,
                      fertilizerPct: fert,
                      irrigationPct: irrig,
                      simulation,
                    }
                  );
                }}
                disabled={
                  loading ||
                  !simulation
                }
                className="rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-50"
              >
                {t("saveScenario")}
              </button>

            </div>

          </div>

        </div>

      </div>

      {/* =====================================================
          NEXT CROP
      ===================================================== */}

      <div className="rounded-3xl glass-strong p-6">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>
            <div className="flex items-center gap-2">
              <Sprout className="h-5 w-5 text-primary" />
              <h2 className="font-display text-lg font-bold">
                Next Crop
              </h2>
            </div>

            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Select the crop you want to grow next. The Digital Twin
              will switch from the current crop to the selected crop
              using this farmer's existing farm, soil, irrigation,
              and weather data.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setNextCropError("");
              setShowNextCrop((value) => !value);
            }}
            disabled={loading || nextCropLoading}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"
          >
            {showNextCrop ? "Close" : "Next Crop"}
          </button>

        </div>

        {showNextCrop && (
          <div className="mt-5 rounded-2xl border border-border bg-card/60 p-5">

            <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-end">

              <div>
                <label
                  htmlFor="next-crop-select"
                  className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  Select next crop
                </label>

                <div className="mt-2 flex items-center gap-2">
                  <Sprout className="h-4 w-4 text-primary" />

                  <select
                    id="next-crop-select"
                    value={nextCrop}
                    onChange={(e) => {
                      setNextCrop(e.target.value);
                      setNextCropError("");
                    }}
                    disabled={nextCropLoading}
                    className="w-full rounded-xl border border-border bg-card/80 px-3 py-2 text-sm font-medium outline-none transition focus:ring-2 focus:ring-primary/40 disabled:opacity-50"
                  >
                    {SUPPORTED_CROPS.map((cropName) => (
                      <option
                        key={cropName}
                        value={cropName}
                      >
                        {translateCropName(cropName, t)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={switchToNextCrop}
                disabled={nextCropLoading}
                className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
              >
                {nextCropLoading
                  ? "Switching Digital Twin..."
                  : "Switch Digital Twin"}
              </button>

            </div>

            {nextCropError && (
              <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-500">
                {nextCropError}
              </div>
            )}

          </div>
        )}

      </div>

    </div>
  );
}

/* =============================================================
   SLIDER
============================================================= */

function Slider({
  label,
  value,
  onChange,
  unit,
  disabled,
}) {
  return (
    <div className="rounded-2xl glass p-5">

      <div className="flex items-baseline justify-between">

        <div className="font-display text-sm font-semibold">
          {label}
        </div>

        <div className="text-xs text-muted-foreground">
          {unit}
        </div>

      </div>

      <div className="mt-3 flex items-baseline gap-2">

        <motion.div
          key={value}
          initial={{
            scale: 0.95,
            opacity: 0.6,
          }}
          animate={{
            scale: 1,
            opacity: 1,
          }}
          className="font-display text-3xl font-bold gradient-text"
        >
          {value}
        </motion.div>

        <span className="text-sm text-muted-foreground">
          %
        </span>

      </div>

      <input
        type="range"
        min="0"
        max="100"
        value={value}
        disabled={disabled}
        onChange={(e) =>
          onChange(
            Number(
              e.target.value
            )
          )
        }
        aria-label={label}
        className="mt-3 w-full accent-[color:var(--color-primary)] disabled:opacity-50"
      />

    </div>
  );
}

/* =============================================================
   INDICATOR
============================================================= */

function Indicator({
  pos,
  icon: Icon,
  label,
  value,
  tone,
}) {
  return (
    <div
      className={`absolute ${pos} flex items-center gap-2 rounded-xl bg-background/80 px-3 py-2 backdrop-blur ring-1 ring-border`}
    >

      <Icon
        className={`h-4 w-4 text-${tone}`}
      />

      <div className="leading-tight">

        <div className="text-[10px] uppercase text-muted-foreground">
          {label}
        </div>

        <div className="text-xs font-semibold">
          {value}
        </div>

      </div>

    </div>
  );
}

/* =============================================================
   OUTPUT CARD
============================================================= */

function Out({
  label,
  value,
  sub,
  tone,
  icon: Icon,
}) {
  return (
    <motion.div
      key={value}
      initial={{
        y: 6,
        opacity: 0.6,
      }}
      animate={{
        y: 0,
        opacity: 1,
      }}
      className="rounded-2xl border border-border bg-card/60 p-4 backdrop-blur"
    >

      <div className="flex items-center gap-2 text-xs text-muted-foreground">

        <Icon
          className={`h-3.5 w-3.5 text-${tone}`}
        />

        {label}

      </div>

      <div className="mt-1 font-display text-2xl font-bold">
        {value}
      </div>

      <div className="text-[11px] text-muted-foreground">
        {sub}
      </div>

    </motion.div>
  );
}

/* =============================================================
   CROP TRANSLATION
============================================================= */

function translateCropName(
  crop,
  t
) {

  const cropKeys = {

    Paddy: "cropPaddy",

    Wheat: "cropWheat",

    Maize: "cropMaize",

    Cotton: "cropCotton",

    Sugarcane: "cropSugarcane",

    Groundnut: "cropGroundnut",

    Mango: "cropMango",

    Banana: "cropBanana",

    Tomato: "cropTomato",

    Onion: "cropOnion",

    Potato: "cropPotato",

    Chilli: "cropChilli",

    Turmeric: "cropTurmeric",

    Coconut: "cropCoconut",

    Millet: "cropMillet",

  };

  const key =
    cropKeys[crop];

  /*
   * If a translation key has not yet been
   * added to LanguageContext, return the
   * English crop name instead of showing
   * an undefined value.
   */

  if (!key) {
    return crop;
  }

  const translated =
    t(key);

  if (
    !translated ||
    translated === key
  ) {
    return crop;
  }

  return translated;
}