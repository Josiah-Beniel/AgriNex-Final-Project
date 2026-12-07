export default function CropHistoryForm({ data, setData, }) {
    const handleChange = (e) => {
        setData({
            ...data,
            [e.target.name]: e.target.value,
        });
    };
    return (<div className="max-w-6xl mx-auto glass rounded-2xl p-8">

      <h2 className="text-3xl font-bold gradient-text mb-2">
        Crop History
      </h2>

      <p className="text-muted-foreground mb-8">
        Enter information about previous, current and planned crops.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <div>
          <label className="block mb-2 font-medium">Current Crop</label>
          <input type="text" name="currentCrop" value={data.currentCrop} onChange={handleChange} placeholder="Rice" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Previous Crop</label>
          <input type="text" name="previousCrop" value={data.previousCrop} onChange={handleChange} placeholder="Groundnut" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Next Planned Crop</label>
          <input type="text" name="nextCrop" value={data.nextCrop} onChange={handleChange} placeholder="Maize" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Crop Variety</label>
          <input type="text" name="cropVariety" value={data.cropVariety} onChange={handleChange} placeholder="ADT-45" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Crop Season</label>
          <select name="cropSeason" value={data.cropSeason} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option value="">Select</option>
            <option>Kharif</option>
            <option>Rabi</option>
            <option>Zaid</option>
            <option>Summer</option>
            <option>Winter</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">Cultivation Method</label>
          <select name="cultivationMethod" value={data.cultivationMethod} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option value="">Select</option>
            <option>Direct Sowing</option>
            <option>Transplanting</option>
            <option>Raised Bed</option>
            <option>Hydroponic</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">Sowing Date</label>
          <input type="date" name="sowingDate" value={data.sowingDate} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Harvest Date</label>
          <input type="date" name="harvestDate" value={data.harvestDate} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Crop Duration (Days)</label>
          <input type="number" name="cropDuration" value={data.cropDuration} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Expected Yield</label>
          <input type="number" name="expectedYield" value={data.expectedYield} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Actual Yield</label>
          <input type="number" name="actualYield" value={data.actualYield} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Yield Unit</label>
          <select name="yieldUnit" value={data.yieldUnit} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option value="">Select</option>
            <option>Kg</option>
            <option>Ton</option>
            <option>Quintal</option>
            <option>Kg/Acre</option>
            <option>Ton/Hectare</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">Seed Source</label>
          <input type="text" name="seedSource" value={data.seedSource} onChange={handleChange} placeholder="Government Seed Center" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Seed Treatment</label>
          <input type="text" name="seedTreatment" value={data.seedTreatment} onChange={handleChange} placeholder="Carbendazim" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Seed Rate</label>
          <input type="text" name="seedRate" value={data.seedRate} onChange={handleChange} placeholder="25 Kg/Acre" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Plant Spacing</label>
          <input type="text" name="spacing" value={data.spacing} onChange={handleChange} placeholder="20 x 15 cm" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Germination (%)</label>
          <input type="number" name="germination" value={data.germination} onChange={handleChange} placeholder="95" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Intercrop</label>
          <input type="text" name="intercrop" value={data.intercrop} onChange={handleChange} placeholder="None" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div className="md:col-span-2">
          <label className="block mb-2 font-medium">
            Market Destination
          </label>

          <input type="text" name="marketDestination" value={data.marketDestination} onChange={handleChange} placeholder="Local Market / Export / FPO" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div className="md:col-span-2">
          <label className="block mb-2 font-medium">Remarks</label>

          <textarea rows={4} name="remarks" value={data.remarks} onChange={handleChange} placeholder="Additional crop information..." className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

      </div>

    </div>);
}
