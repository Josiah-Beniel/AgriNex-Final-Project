
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";

import PersonalForm from "./PersonalForm";
import FarmForm from "./FarmForm";
import SoilForm from "./SoilForm";
import LandHistoryForm from "./LandHistoryForm";
import CropHistoryForm from "./CropHistoryForm";
import IrrigationForm from "./IrrigationForm";
import UploadForm from "./UploadForm";
import ReviewForm from "./ReviewForm";

import { createFarm } from "@/lib/api";

export default function FormWizard() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // -----------------------------
  // Personal Information
  // -----------------------------

  const [personalData, setPersonalData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    state: "",
    district: "",
    village: "",
    language: "",
  });

  // -----------------------------
  // Farm Information
  // -----------------------------

  const [farmData, setFarmData] = useState({
    farmName: "",
    surveyNumber: "",
    landArea: "",
    areaUnit: "",
    ownership: "",
    numberOfFields: "",
    state: "",
    district: "",
    village: "",
    pincode: "",
    latitude: "",
    longitude: "",
    elevation: "",
  });

  // -----------------------------
  // Soil Information
  // -----------------------------

  const [soilData, setSoilData] = useState({
    soilType: "",
    soilTexture: "",
    soilColor: "",
    soilDepth: "",
    drainage: "",
    waterHoldingCapacity: "",
    soilPH: "",
    nitrogen: "",
    phosphorus: "",
    potassium: "",
    organicCarbon: "",
    electricalConductivity: "",
    salinity: "",
    moisture: "",
    temperature: "",
    zinc: "",
    iron: "",
    copper: "",
    manganese: "",
    boron: "",
    sulfur: "",
    calcium: "",
    magnesium: "",
  });

  // -----------------------------
  // Land History
  // -----------------------------

  const [landHistoryData, setLandHistoryData] = useState({
    previousLandUse: "",
    yearsCultivated: "",
    previousCrop1: "",
    previousCrop2: "",
    previousCrop3: "",
    cropRotation: "",
    farmingMethod: "",
    fertilizerHistory: "",
    pesticideHistory: "",
    residueManagement: "",
    floodHistory: "",
    droughtHistory: "",
    pestHistory: "",
    diseaseHistory: "",
    soilProblems: "",
    remarks: "",
  });

  // -----------------------------
  // Crop History
  // -----------------------------

  const [cropHistoryData, setCropHistoryData] = useState({
    currentCrop: "",
    previousCrop: "",
    nextCrop: "",
    cropVariety: "",
    cropSeason: "",
    sowingDate: "",
    harvestDate: "",
    cropDuration: "",
    expectedYield: "",
    actualYield: "",
    yieldUnit: "",
    seedSource: "",
    seedTreatment: "",
    seedRate: "",
    spacing: "",
    germination: "",
    intercrop: "",
    cultivationMethod: "",
    marketDestination: "",
    remarks: "",
  });

  // -----------------------------
  // Irrigation
  // -----------------------------

  const [irrigationData, setIrrigationData] = useState({
    waterSource: "",
    irrigationMethod: "",
    irrigationFrequency: "",
    waterQuality: "",
    pumpType: "",
    pumpCapacity: "",
    electricityAvailable: "",
    borewellDepth: "",
    borewellCount: "",
    canalAvailable: "",
    pondAvailable: "",
    rainwaterHarvesting: "",
    storageTankCapacity: "",
    dripInstalled: "",
    sprinklerInstalled: "",
    moistureSensor: "",
    smartIrrigation: "",
    annualRainfall: "",
    waterAvailability: "",
    remarks: "",
  });

  // -----------------------------
  // Upload
  // -----------------------------

  const [uploadData, setUploadData] = useState({
    farmPhoto: null,
    soilReport: null,
    landDocument: null,
    satelliteImage: null,
    cropPhoto: null,
    irrigationLayout: null,
    equipmentPhoto: null,
    gpsCoordinates: "",
    farmVideo: null,
  });

  // -----------------------------
  // Step Titles
  // -----------------------------

  const steps = [
    "Personal",
    "Farm",
    "Soil",
    "Land",
    "Crop",
    "Irrigation",
    "Upload",
    "Review",
  ];

  // -----------------------------
  // Navigation
  // -----------------------------

  const nextStep = () => {
    if (step < steps.length) {
      setStep(step + 1);
    }
  };

  const prevStep = () => {
    if (step > 1 && !submitting) {
      setStep(step - 1);
    }
  };

  // -----------------------------
  // FINAL SUBMIT
  // -----------------------------

  const handleSubmit = async () => {
    if (submitting) {
      return;
    }

    // -----------------------------
    // Basic validation
    // -----------------------------

    if (!farmData.farmName.trim()) {
      alert("Please enter your farm name.");
      setStep(2);
      return;
    }

    if (!farmData.district.trim()) {
      alert("Please enter your district.");
      setStep(2);
      return;
    }

    if (!farmData.landArea) {
      alert("Please enter your land area.");
      setStep(2);
      return;
    }

    if (!cropHistoryData.currentCrop.trim()) {
      alert("Please enter your current crop.");
      setStep(5);
      return;
    }

    setSubmitting(true);

    try {
      // ------------------------------------------
      // Convert the existing wizard data into the
      // FarmRequest expected by Core Service.
      // ------------------------------------------

      const farmRequest = {
        farmName: farmData.farmName.trim(),

        village:
          farmData.village?.trim() || null,

        district:
          farmData.district.trim(),

        state:
          farmData.state?.trim() ||
          "Tamil Nadu",

        latitude:
          farmData.latitude !== "" &&
          farmData.latitude !== null &&
          farmData.latitude !== undefined
            ? Number(farmData.latitude)
            : null,

        longitude:
          farmData.longitude !== "" &&
          farmData.longitude !== null &&
          farmData.longitude !== undefined
            ? Number(farmData.longitude)
            : null,

        areaAcres:
          Number(farmData.landArea),

        primaryCrop:
          cropHistoryData.currentCrop.trim(),

        soilType:
          soilData.soilType?.trim() || null,

        irrigationType:
          irrigationData.irrigationMethod?.trim() ||
          null,
      };

      console.log(
        "Sending farm data to Core Service:",
        farmRequest
      );

      // ------------------------------------------
      // CREATE FARM
      // ------------------------------------------

      const createdFarm =
        await createFarm(farmRequest);

      console.log(
        "Farm created successfully:",
        createdFarm
      );

      alert(
        "Farm registration completed successfully!"
      );

      // ------------------------------------------
      // Dashboard
      // ------------------------------------------

      await navigate({
        to: "/app",
      });

    } catch (error) {
      console.error(
        "Farm registration error:",
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : "Failed to save farm details."
      );

    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-10 px-4">

      <div className="max-w-6xl mx-auto">

        {/* Header */}

        <div className="text-center mb-10">

          <h1 className="text-4xl font-bold gradient-text">
            AgriNex AI Registration
          </h1>

          <p className="text-muted-foreground mt-2">
            Complete your Agricultural Digital Twin Profile
          </p>

        </div>

        {/* Progress Bar */}

        <div className="mb-8">

          <div className="flex justify-between mb-2">

            {steps.map((item, index) => (
              <div
                key={index}
                className={`text-sm font-medium ${
                  step >= index + 1
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              >
                {item}
              </div>
            ))}

          </div>

          <div className="w-full bg-muted rounded-full h-3">

            <div
              className="bg-primary h-3 rounded-full transition-all duration-500"
              style={{
                width: `${(step / steps.length) * 100}%`,
              }}
            />

          </div>

        </div>

        {/* Current Form */}

        {step === 1 && (
          <PersonalForm
            data={personalData}
            setData={setPersonalData}
          />
        )}

        {step === 2 && (
          <FarmForm
            data={farmData}
            setData={setFarmData}
          />
        )}

        {step === 3 && (
          <SoilForm
            data={soilData}
            setData={setSoilData}
          />
        )}

        {step === 4 && (
          <LandHistoryForm
            data={landHistoryData}
            setData={setLandHistoryData}
          />
        )}

        {step === 5 && (
          <CropHistoryForm
            data={cropHistoryData}
            setData={setCropHistoryData}
          />
        )}

        {step === 6 && (
          <IrrigationForm
            data={irrigationData}
            setData={setIrrigationData}
          />
        )}

        {step === 7 && (
          <UploadForm
            data={uploadData}
            setData={setUploadData}
          />
        )}

        {step === 8 && (
          <ReviewForm
            personal={personalData}
            farm={farmData}
            soil={soilData}
            landHistory={landHistoryData}
            cropHistory={cropHistoryData}
            irrigation={irrigationData}
            upload={uploadData}
            onSubmit={handleSubmit}
          />
        )}

        {/* Navigation */}

        <div className="flex justify-between mt-10">

          <button
            onClick={prevStep}
            disabled={step === 1 || submitting}
            className={`px-6 py-3 rounded-xl border ${
              step === 1 || submitting
                ? "opacity-40 cursor-not-allowed"
                : "hover:bg-muted"
            }`}
          >
            ← Previous
          </button>

          {step < 8 ? (
            <button
              onClick={nextStep}
              disabled={submitting}
              className="px-8 py-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-60"
            >
              Next →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="px-8 py-3 rounded-xl bg-green-600 text-white hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting
                ? "Creating Farm..."
                : "Create Account"}
            </button>
          )}

        </div>

      </div>

    </div>
  );
}
