export default function ReviewForm({ personal, farm, soil, landHistory, cropHistory, irrigation, upload, onSubmit, }) {
    return (<div className="max-w-6xl mx-auto glass rounded-2xl p-8">

      <h2 className="text-3xl font-bold gradient-text mb-2">
        Review Your Information
      </h2>

      <p className="text-muted-foreground mb-8">
        Please verify all the information before creating your AgriNex AI account.
      </p>

      {/* Personal Information */}

      <section className="border rounded-xl p-6 mb-8">
        <h3 className="text-xl font-semibold mb-4">
          👤 Personal Information
        </h3>

        <div className="grid md:grid-cols-2 gap-4">
          <p><strong>Full Name:</strong> {personal.fullName}</p>
          <p><strong>Email:</strong> {personal.email}</p>
          <p><strong>Phone:</strong> {personal.phone}</p>
          <p><strong>State:</strong> {personal.state}</p>
          <p><strong>District:</strong> {personal.district}</p>
          <p><strong>Village:</strong> {personal.village}</p>
          <p><strong>Language:</strong> {personal.language}</p>
        </div>
      </section>

      {/* Farm Information */}

      <section className="border rounded-xl p-6 mb-8">
        <h3 className="text-xl font-semibold mb-4">
          🌾 Farm Information
        </h3>

        <div className="grid md:grid-cols-2 gap-4">
          <p><strong>Farm Name:</strong> {farm.farmName}</p>
          <p><strong>Survey Number:</strong> {farm.surveyNumber}</p>
          <p><strong>Land Area:</strong> {farm.landArea} {farm.areaUnit}</p>
          <p><strong>Ownership:</strong> {farm.ownership}</p>
          <p><strong>Number of Fields:</strong> {farm.numberOfFields}</p>
          <p><strong>State:</strong> {farm.state}</p>
          <p><strong>District:</strong> {farm.district}</p>
          <p><strong>Village:</strong> {farm.village}</p>
          <p><strong>Pincode:</strong> {farm.pincode}</p>
          <p><strong>Latitude:</strong> {farm.latitude}</p>
          <p><strong>Longitude:</strong> {farm.longitude}</p>
          <p><strong>Elevation:</strong> {farm.elevation} m</p>
        </div>
      </section>

      {/* Soil Information */}

      <section className="border rounded-xl p-6 mb-8">
        <h3 className="text-xl font-semibold mb-4">
          🧪 Soil Information
        </h3>

        <div className="grid md:grid-cols-2 gap-4">
          <p><strong>Soil Type:</strong> {soil.soilType}</p>
          <p><strong>Texture:</strong> {soil.soilTexture}</p>
          <p><strong>Color:</strong> {soil.soilColor}</p>
          <p><strong>Depth:</strong> {soil.soilDepth} cm</p>
          <p><strong>Drainage:</strong> {soil.drainage}</p>
          <p><strong>Water Holding:</strong> {soil.waterHoldingCapacity}</p>
          <p><strong>Soil pH:</strong> {soil.soilPH}</p>
          <p><strong>Nitrogen:</strong> {soil.nitrogen}</p>
          <p><strong>Phosphorus:</strong> {soil.phosphorus}</p>
          <p><strong>Potassium:</strong> {soil.potassium}</p>
          <p><strong>Organic Carbon:</strong> {soil.organicCarbon}</p>
          <p><strong>Electrical Conductivity:</strong> {soil.electricalConductivity}</p>
          <p><strong>Salinity:</strong> {soil.salinity}</p>
          <p><strong>Moisture:</strong> {soil.moisture}</p>
          <p><strong>Temperature:</strong> {soil.temperature}</p>
          <p><strong>Zinc:</strong> {soil.zinc}</p>
          <p><strong>Iron:</strong> {soil.iron}</p>
          <p><strong>Copper:</strong> {soil.copper}</p>
          <p><strong>Manganese:</strong> {soil.manganese}</p>
          <p><strong>Boron:</strong> {soil.boron}</p>
          <p><strong>Sulfur:</strong> {soil.sulfur}</p>
          <p><strong>Calcium:</strong> {soil.calcium}</p>
          <p><strong>Magnesium:</strong> {soil.magnesium}</p>
        </div>
      </section>

      {/* Land History */}

      <section className="border rounded-xl p-6 mb-8">
        <h3 className="text-xl font-semibold mb-4">
          🌍 Land History
        </h3>

        <div className="grid md:grid-cols-2 gap-4">
          <p><strong>Previous Land Use:</strong> {landHistory.previousLandUse}</p>
          <p><strong>Years Cultivated:</strong> {landHistory.yearsCultivated}</p>
          <p><strong>Previous Crop 1:</strong> {landHistory.previousCrop1}</p>
          <p><strong>Previous Crop 2:</strong> {landHistory.previousCrop2}</p>
          <p><strong>Previous Crop 3:</strong> {landHistory.previousCrop3}</p>
          <p><strong>Crop Rotation:</strong> {landHistory.cropRotation}</p>
          <p><strong>Farming Method:</strong> {landHistory.farmingMethod}</p>
          <p><strong>Fertilizer History:</strong> {landHistory.fertilizerHistory}</p>
          <p><strong>Pesticide History:</strong> {landHistory.pesticideHistory}</p>
          <p><strong>Residue Management:</strong> {landHistory.residueManagement}</p>
          <p><strong>Flood History:</strong> {landHistory.floodHistory}</p>
          <p><strong>Drought History:</strong> {landHistory.droughtHistory}</p>
          <p><strong>Pest History:</strong> {landHistory.pestHistory}</p>
          <p><strong>Disease History:</strong> {landHistory.diseaseHistory}</p>
          <p><strong>Soil Problems:</strong> {landHistory.soilProblems}</p>
          <p><strong>Remarks:</strong> {landHistory.remarks}</p>
        </div>
      </section>

      {/* Crop History */}

      <section className="border rounded-xl p-6 mb-8">
        <h3 className="text-xl font-semibold mb-4">
          🌱 Crop History
        </h3>

        <div className="grid md:grid-cols-2 gap-4">
          <p><strong>Current Crop:</strong> {cropHistory.currentCrop}</p>
          <p><strong>Previous Crop:</strong> {cropHistory.previousCrop}</p>
          <p><strong>Next Crop:</strong> {cropHistory.nextCrop}</p>
          <p><strong>Crop Variety:</strong> {cropHistory.cropVariety}</p>
          <p><strong>Crop Season:</strong> {cropHistory.cropSeason}</p>
          <p><strong>Sowing Date:</strong> {cropHistory.sowingDate}</p>
          <p><strong>Harvest Date:</strong> {cropHistory.harvestDate}</p>
          <p><strong>Crop Duration:</strong> {cropHistory.cropDuration}</p>
          <p><strong>Expected Yield:</strong> {cropHistory.expectedYield}</p>
          <p><strong>Actual Yield:</strong> {cropHistory.actualYield}</p>
          <p><strong>Yield Unit:</strong> {cropHistory.yieldUnit}</p>
          <p><strong>Seed Source:</strong> {cropHistory.seedSource}</p>
          <p><strong>Seed Treatment:</strong> {cropHistory.seedTreatment}</p>
          <p><strong>Seed Rate:</strong> {cropHistory.seedRate}</p>
          <p><strong>Spacing:</strong> {cropHistory.spacing}</p>
          <p><strong>Germination:</strong> {cropHistory.germination}</p>
          <p><strong>Intercrop:</strong> {cropHistory.intercrop}</p>
          <p><strong>Cultivation Method:</strong> {cropHistory.cultivationMethod}</p>
          <p><strong>Market Destination:</strong> {cropHistory.marketDestination}</p>
          <p><strong>Remarks:</strong> {cropHistory.remarks}</p>
        </div>
      </section>

      {/* Irrigation */}

      <section className="border rounded-xl p-6 mb-8">
        <h3 className="text-xl font-semibold mb-4">
          💧 Irrigation Information
        </h3>

        <div className="grid md:grid-cols-2 gap-4">
          <p><strong>Water Source:</strong> {irrigation.waterSource}</p>
          <p><strong>Irrigation Method:</strong> {irrigation.irrigationMethod}</p>
          <p><strong>Irrigation Frequency:</strong> {irrigation.irrigationFrequency}</p>
          <p><strong>Water Quality:</strong> {irrigation.waterQuality}</p>
          <p><strong>Pump Type:</strong> {irrigation.pumpType}</p>
          <p><strong>Pump Capacity:</strong> {irrigation.pumpCapacity}</p>
          <p><strong>Annual Rainfall:</strong> {irrigation.annualRainfall}</p>
          <p><strong>Water Availability:</strong> {irrigation.waterAvailability}</p>
        </div>
      </section>

      {/* Uploads */}

      <section className="border rounded-xl p-6 mb-8">
        <h3 className="text-xl font-semibold mb-4">
          📂 Uploaded Files
        </h3>

        <ul className="space-y-2">
          <li>Farm Photo: {upload.farmPhoto?.name || "Not Uploaded"}</li>
          <li>Soil Report: {upload.soilReport?.name || "Not Uploaded"}</li>
          <li>Land Document: {upload.landDocument?.name || "Not Uploaded"}</li>
          <li>Satellite Image: {upload.satelliteImage?.name || "Not Uploaded"}</li>
          <li>Crop Photo: {upload.cropPhoto?.name || "Not Uploaded"}</li>
          <li>Irrigation Layout: {upload.irrigationLayout?.name || "Not Uploaded"}</li>
          <li>Equipment Photo: {upload.equipmentPhoto?.name || "Not Uploaded"}</li>
          <li>Farm Video: {upload.farmVideo?.name || "Not Uploaded"}</li>
          <li>GPS Coordinates: {upload.gpsCoordinates || "Not Provided"}</li>
        </ul>
      </section>

      {/* Buttons */}

      <div className="flex justify-end gap-4">
        <button onClick={onSubmit} className="px-8 py-3 rounded-xl bg-green-600 text-white hover:bg-green-700">
          🚀 Create AgriNex AI Account
        </button>
      </div>

    </div>);
}
