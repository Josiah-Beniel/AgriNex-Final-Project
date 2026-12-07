export default function LandHistoryForm({ data, setData, }) {
    const handleChange = (e) => {
        setData({
            ...data,
            [e.target.name]: e.target.value,
        });
    };
    return (<div className="max-w-6xl mx-auto glass rounded-2xl p-8">

      <h2 className="text-3xl font-bold gradient-text mb-2">
        Previous Land History
      </h2>

      <p className="text-muted-foreground mb-8">
        Previous land use helps AgriNex AI provide better crop recommendations.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <div>
          <label className="block mb-2 font-medium">
            Previous Land Use
          </label>

          <select name="previousLandUse" value={data.previousLandUse} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option value="">Select</option>
            <option>Agricultural Land</option>
            <option>Forest</option>
            <option>Grassland</option>
            <option>Orchard</option>
            <option>Plantation</option>
            <option>Wetland</option>
            <option>Residential</option>
            <option>Industrial</option>
            <option>Fallow Land</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Years Under Cultivation
          </label>

          <input type="number" name="yearsCultivated" value={data.yearsCultivated} onChange={handleChange} placeholder="15" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Previous Crop (Last Season)
          </label>

          <input type="text" name="previousCrop1" value={data.previousCrop1} onChange={handleChange} placeholder="Rice" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Previous Crop (2 Seasons Ago)
          </label>

          <input type="text" name="previousCrop2" value={data.previousCrop2} onChange={handleChange} placeholder="Groundnut" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Previous Crop (3 Seasons Ago)
          </label>

          <input type="text" name="previousCrop3" value={data.previousCrop3} onChange={handleChange} placeholder="Maize" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Crop Rotation
          </label>

          <input type="text" name="cropRotation" value={data.cropRotation} onChange={handleChange} placeholder="Rice → Groundnut → Maize" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Farming Method
          </label>

          <select name="farmingMethod" value={data.farmingMethod} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option value="">Select</option>
            <option>Organic</option>
            <option>Conventional</option>
            <option>Natural Farming</option>
            <option>Mixed Farming</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Fertilizer History
          </label>

          <input type="text" name="fertilizerHistory" value={data.fertilizerHistory} onChange={handleChange} placeholder="Urea, DAP, Compost" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Pesticide History
          </label>

          <input type="text" name="pesticideHistory" value={data.pesticideHistory} onChange={handleChange} placeholder="Insecticide, Fungicide" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Crop Residue Management
          </label>

          <select name="residueManagement" value={data.residueManagement} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option value="">Select</option>
            <option>Burned</option>
            <option>Removed</option>
            <option>Mulched</option>
            <option>Mixed into Soil</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Flood History
          </label>

          <select name="floodHistory" value={data.floodHistory} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option>No</option>
            <option>Yes</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Drought History
          </label>

          <select name="droughtHistory" value={data.droughtHistory} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option>No</option>
            <option>Yes</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Major Pest History
          </label>

          <input type="text" name="pestHistory" value={data.pestHistory} onChange={handleChange} placeholder="Stem Borer" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Major Disease History
          </label>

          <input type="text" name="diseaseHistory" value={data.diseaseHistory} onChange={handleChange} placeholder="Leaf Blight" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div className="md:col-span-2">
          <label className="block mb-2 font-medium">
            Soil Problems
          </label>

          <input type="text" name="soilProblems" value={data.soilProblems} onChange={handleChange} placeholder="Salinity, Low Fertility, Waterlogging" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div className="md:col-span-2">
          <label className="block mb-2 font-medium">
            Additional Remarks
          </label>

          <textarea rows={4} name="remarks" value={data.remarks} onChange={handleChange} placeholder="Any important information about this land..." className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

      </div>
    </div>);
}
