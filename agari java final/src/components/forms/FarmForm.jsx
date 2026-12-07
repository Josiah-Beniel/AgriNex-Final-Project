export default function FarmForm({ data, setData }) {
    const handleChange = (e) => {
        setData({
            ...data,
            [e.target.name]: e.target.value,
        });
    };
    return (<div className="max-w-6xl mx-auto glass rounded-2xl p-8">

      <h2 className="text-3xl font-bold gradient-text mb-2">
        Farm Information
      </h2>

      <p className="text-muted-foreground mb-8">
        Enter complete details about your agricultural land.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Farm Name */}

        <div>
          <label className="block mb-2 font-medium">
            Farm Name
          </label>

          <input type="text" name="farmName" value={data.farmName} onChange={handleChange} placeholder="Green Valley Farm" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        {/* Survey Number */}

        <div>
          <label className="block mb-2 font-medium">
            Survey Number
          </label>

          <input type="text" name="surveyNumber" value={data.surveyNumber} onChange={handleChange} placeholder="123/4A" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        {/* Land Area */}

        <div>
          <label className="block mb-2 font-medium">
            Total Land Area
          </label>

          <input type="number" name="landArea" value={data.landArea} onChange={handleChange} placeholder="10" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        {/* Unit */}

        <div>
          <label className="block mb-2 font-medium">
            Area Unit
          </label>

          <select name="areaUnit" value={data.areaUnit} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option value="">Select Unit</option>
            <option>Acres</option>
            <option>Hectares</option>
            <option>Square Meter</option>
            <option>Square Feet</option>
          </select>
        </div>

        {/* Ownership */}

        <div>
          <label className="block mb-2 font-medium">
            Land Ownership
          </label>

          <select name="ownership" value={data.ownership} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option value="">Select</option>
            <option>Owned</option>
            <option>Leased</option>
            <option>Shared</option>
            <option>Government Lease</option>
          </select>
        </div>

        {/* Fields */}

        <div>
          <label className="block mb-2 font-medium">
            Number of Fields
          </label>

          <input type="number" name="numberOfFields" value={data.numberOfFields} onChange={handleChange} placeholder="2" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        {/* State */}

        <div>
          <label className="block mb-2 font-medium">
            State
          </label>

          <input type="text" name="state" value={data.state} onChange={handleChange} placeholder="Tamil Nadu" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        {/* District */}

        <div>
          <label className="block mb-2 font-medium">
            District
          </label>

          <input type="text" name="district" value={data.district} onChange={handleChange} placeholder="Coimbatore" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        {/* Village */}

        <div>
          <label className="block mb-2 font-medium">
            Village
          </label>

          <input type="text" name="village" value={data.village} onChange={handleChange} placeholder="Village Name" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        {/* Pincode */}

        <div>
          <label className="block mb-2 font-medium">
            Pincode
          </label>

          <input type="text" name="pincode" value={data.pincode} onChange={handleChange} placeholder="641001" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        {/* Latitude */}

        <div>
          <label className="block mb-2 font-medium">
            Latitude
          </label>

          <input type="text" name="latitude" value={data.latitude} onChange={handleChange} placeholder="11.0168" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        {/* Longitude */}

        <div>
          <label className="block mb-2 font-medium">
            Longitude
          </label>

          <input type="text" name="longitude" value={data.longitude} onChange={handleChange} placeholder="76.9558" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        {/* Elevation */}

        <div className="md:col-span-2">
          <label className="block mb-2 font-medium">
            Elevation (meters)
          </label>

          <input type="number" name="elevation" value={data.elevation} onChange={handleChange} placeholder="420" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

      </div>

    </div>);
}
