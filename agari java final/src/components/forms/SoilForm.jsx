export default function SoilForm({ data, setData }) {
    const handleChange = (e) => {
        setData({
            ...data,
            [e.target.name]: e.target.value,
        });
    };
    return (<div className="max-w-6xl mx-auto glass rounded-2xl p-8">

      <h2 className="text-3xl font-bold gradient-text mb-2">
        Soil Information
      </h2>

      <p className="text-muted-foreground mb-8">
        Enter the latest soil details and soil test values.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <div>
          <label className="block mb-2 font-medium">Soil Type</label>
          <select name="soilType" value={data.soilType} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option value="">Select</option>
            <option>Black Soil</option>
            <option>Red Soil</option>
            <option>Clay Soil</option>
            <option>Loamy Soil</option>
            <option>Sandy Soil</option>
            <option>Laterite Soil</option>
            <option>Alluvial Soil</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">Soil Texture</label>
          <select name="soilTexture" value={data.soilTexture} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option value="">Select</option>
            <option>Fine</option>
            <option>Medium</option>
            <option>Coarse</option>
        </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">Soil Color</label>
          <input type="text" name="soilColor" value={data.soilColor} onChange={handleChange} placeholder="Dark Brown" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Soil Depth (cm)</label>
          <input type="number" name="soilDepth" value={data.soilDepth} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Drainage</label>
          <select name="drainage" value={data.drainage} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option value="">Select</option>
            <option>Poor</option>
            <option>Moderate</option>
            <option>Good</option>
            <option>Excellent</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">Water Holding Capacity</label>
          <select name="waterHoldingCapacity" value={data.waterHoldingCapacity} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option value="">Select</option>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </div>

        <div>
          <label className="block mb-2 font-medium">Soil pH</label>
          <input type="number" step="0.1" name="soilPH" value={data.soilPH} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Nitrogen (N)</label>
          <input type="number" name="nitrogen" value={data.nitrogen} onChange={handleChange} placeholder="kg/ha" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Phosphorus (P)</label>
          <input type="number" name="phosphorus" value={data.phosphorus} onChange={handleChange} placeholder="kg/ha" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Potassium (K)</label>
          <input type="number" name="potassium" value={data.potassium} onChange={handleChange} placeholder="kg/ha" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Organic Carbon (%)</label>
          <input type="number" step="0.1" name="organicCarbon" value={data.organicCarbon} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Electrical Conductivity (EC)</label>
          <input type="number" step="0.1" name="electricalConductivity" value={data.electricalConductivity} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Salinity</label>
          <input type="text" name="salinity" value={data.salinity} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Soil Moisture (%)</label>
          <input type="number" name="moisture" value={data.moisture} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Soil Temperature (°C)</label>
          <input type="number" name="temperature" value={data.temperature} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        {[
            ["zinc", "Zinc (Zn)"],
            ["iron", "Iron (Fe)"],
            ["copper", "Copper (Cu)"],
            ["manganese", "Manganese (Mn)"],
            ["boron", "Boron (B)"],
            ["sulfur", "Sulfur (S)"],
            ["calcium", "Calcium (Ca)"],
            ["magnesium", "Magnesium (Mg)"],
        ].map(([name, label]) => (<div key={name}>
            <label className="block mb-2 font-medium">{label}</label>
            <input type="number" name={name} value={data[name]} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3"/>
          </div>))}

      </div>

    </div>);
}
