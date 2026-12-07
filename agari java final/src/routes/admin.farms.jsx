import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  LandPlot,
  MapPin,
  Sprout,
  Droplets,
  Ruler,
  User,
  Phone,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { getAdminFarms } from "@/lib/api";

export const Route = createFileRoute("/admin/farms")({
  component: Page,
});

function Page() {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadFarms() {
      try {
        setLoading(true);
        setError("");

        const data = await getAdminFarms();

        if (!cancelled) {
          setFarms(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err?.message || "Failed to load farm records."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadFarms();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-primary">
          Admin
        </div>

        <h1 className="font-display text-3xl font-bold">
          Land & Farms
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Farm and land records for registered farmers.
        </p>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex min-h-48 items-center justify-center rounded-2xl glass">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading farm records...
          </div>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-5">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 text-red-400" />

            <div>
              <p className="font-medium text-red-300">
                Unable to load farm records
              </p>

              <p className="mt-1 text-sm text-red-200/80">
                {error}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && farms.length === 0 && (
        <div className="rounded-2xl glass p-8 text-center">
          <LandPlot className="mx-auto h-8 w-8 text-muted-foreground" />

          <p className="mt-3 font-medium">
            No farm records found
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            There are currently no registered farms.
          </p>
        </div>
      )}

      {/* Farm Records */}
      {!loading && !error && farms.length > 0 && (
        <div className="space-y-5">
          {farms.map((farm) => (
            <FarmCard
              key={farm.farmId}
              farm={farm}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FarmCard({ farm }) {
  return (
    <section className="overflow-hidden rounded-2xl glass">
      {/* Farmer Header */}
      <div className="flex flex-col gap-3 border-b border-border/60 p-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10">
            <User className="h-5 w-5 text-primary" />
          </div>

          <div>
            <p className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
              Farmer
            </p>

            <h2 className="font-display text-xl font-semibold">
              {farm.farmerName || "Unknown farmer"}
            </h2>
          </div>
        </div>

        {farm.phone && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Phone className="h-4 w-4" />
            <span>{farm.phone}</span>
          </div>
        )}
      </div>

      {/* Farm Details */}
      <div className="p-5">
        <div className="mb-4 flex items-center gap-2">
          <LandPlot className="h-5 w-5 text-primary" />

          <h3 className="font-semibold">
            Farm Details
          </h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Detail
            label="Farm Name"
            value={farm.farmName}
          />

          <Detail
            label="Village"
            value={farm.village}
            icon={MapPin}
          />

          <Detail
            label="District"
            value={farm.district}
          />

          <Detail
            label="State"
            value={farm.state}
          />

          <Detail
            label="Country"
            value={farm.country}
          />

          <Detail
            label="Area (acres)"
            value={formatArea(farm.areaAcres)}
            icon={Ruler}
          />

          <Detail
            label="Primary Crop"
            value={farm.primaryCrop}
            icon={Sprout}
          />

          <Detail
            label="Soil Type"
            value={farm.soilType}
          />

          <Detail
            label="Irrigation"
            value={farm.irrigationType}
            icon={Droplets}
          />

          <Detail
            label="Latitude"
            value={formatCoordinate(farm.latitude)}
          />

          <Detail
            label="Longitude"
            value={formatCoordinate(farm.longitude)}
          />
        </div>
      </div>
    </section>
  );
}

function Detail({ label, value, icon: Icon }) {
  return (
    <div className="rounded-xl border border-border/60 bg-background/30 p-4">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        {Icon && <Icon className="h-3.5 w-3.5" />}

        <span>{label}</span>
      </div>

      <p className="mt-2 break-words text-sm font-medium">
        {value !== null &&
        value !== undefined &&
        String(value).trim() !== ""
          ? String(value)
          : "Not provided"}
      </p>
    </div>
  );
}

function formatArea(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  return `${value} acres`;
}

function formatCoordinate(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  return Number(value).toFixed(4);
}