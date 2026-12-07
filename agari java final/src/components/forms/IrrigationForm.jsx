export default function IrrigationForm({ data, setData, }) {
    const handleChange = (e) => {
        setData({
            ...data,
            [e.target.name]: e.target.value,
        });
    };
    return (<div className="max-w-6xl mx-auto glass rounded-2xl p-8">

      <h2 className="text-3xl font-bold gradient-text mb-2">
        Irrigation Information
      </h2>

      <p className="text-muted-foreground mb-8">
        Tell us about your farm's irrigation facilities.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <div>
          <label className="block mb-2 font-medium">
            Primary Water Source
          </label>

          <select name="waterSource" value={data.waterSource} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option value="">Select</option>
            <option>Borewell</option>
            <option>Open Well</option>
            <option>Canal</option>
            <option>River</option>
            <option>Pond</option>
            <option>Lake</option>
            <option>Rainwater</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Irrigation Method
          </label>

          <select name="irrigationMethod" value={data.irrigationMethod} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option value="">Select</option>
            <option>Flood Irrigation</option>
            <option>Drip Irrigation</option>
            <option>Sprinkler</option>
            <option>Micro Sprinkler</option>
            <option>Manual</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Irrigation Frequency
          </label>

          <select name="irrigationFrequency" value={data.irrigationFrequency} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option value="">Select</option>
            <option>Daily</option>
            <option>Every 2 Days</option>
            <option>Weekly</option>
            <option>As Required</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Water Quality
          </label>

          <select name="waterQuality" value={data.waterQuality} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option value="">Select</option>
            <option>Excellent</option>
            <option>Good</option>
            <option>Average</option>
            <option>Poor</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Pump Type
          </label>

          <input type="text" name="pumpType" value={data.pumpType} onChange={handleChange} placeholder="Submersible Pump" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Pump Capacity (HP)
          </label>

          <input type="number" name="pumpCapacity" value={data.pumpCapacity} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Electricity Available
          </label>

          <select name="electricityAvailable" value={data.electricityAvailable} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option>Yes</option>
            <option>No</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Borewell Depth (ft)
          </label>

          <input type="number" name="borewellDepth" value={data.borewellDepth} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Number of Borewells
          </label>

          <input type="number" name="borewellCount" value={data.borewellCount} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Canal Available
          </label>

          <select name="canalAvailable" value={data.canalAvailable} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option>No</option>
            <option>Yes</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Farm Pond Available
          </label>

          <select name="pondAvailable" value={data.pondAvailable} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option>No</option>
            <option>Yes</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Rainwater Harvesting
          </label>

          <select name="rainwaterHarvesting" value={data.rainwaterHarvesting} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option>No</option>
            <option>Yes</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Water Storage Capacity (Litres)
          </label>

          <input type="number" name="storageTankCapacity" value={data.storageTankCapacity} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Drip Irrigation Installed
          </label>

          <select name="dripInstalled" value={data.dripInstalled} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option>No</option>
            <option>Yes</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Sprinkler Installed
          </label>

          <select name="sprinklerInstalled" value={data.sprinklerInstalled} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option>No</option>
            <option>Yes</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Soil Moisture Sensor
          </label>

          <select name="moistureSensor" value={data.moistureSensor} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option>No</option>
            <option>Yes</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Smart Irrigation System
          </label>

          <select name="smartIrrigation" value={data.smartIrrigation} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option>No</option>
            <option>Yes</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Average Annual Rainfall (mm)
          </label>

          <input type="number" name="annualRainfall" value={data.annualRainfall} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Water Availability
          </label>

          <select name="waterAvailability" value={data.waterAvailability} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option>Throughout Year</option>
            <option>Seasonal</option>
            <option>Only Rainy Season</option>
            <option>Limited</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block mb-2 font-medium">
            Additional Remarks
          </label>

          <textarea rows={4} name="remarks" value={data.remarks} onChange={handleChange} placeholder="Any additional irrigation information..." className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

      </div>

    </div>);
}
