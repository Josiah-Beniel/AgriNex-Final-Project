export default function UploadForm({ data, setData }) {
    const handleFileChange = (e) => {
        const { name, files } = e.target;
        setData({
            ...data,
            [name]: files ? files[0] : null,
        });
    };
    const handleInputChange = (e) => {
        setData({
            ...data,
            [e.target.name]: e.target.value,
        });
    };
    return (<div className="max-w-6xl mx-auto glass rounded-2xl p-8">

      <h2 className="text-3xl font-bold gradient-text mb-2">
        Upload Documents
      </h2>

      <p className="text-muted-foreground mb-8">
        Upload important farm documents and images for AI analysis.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <div>
          <label className="block mb-2 font-medium">
            Farm Photo
          </label>

          <input type="file" name="farmPhoto" accept="image/*" onChange={handleFileChange} className="w-full border border-border rounded-xl p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Soil Test Report
          </label>

          <input type="file" name="soilReport" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} className="w-full border border-border rounded-xl p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Land Ownership Document
          </label>

          <input type="file" name="landDocument" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} className="w-full border border-border rounded-xl p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Satellite Image
          </label>

          <input type="file" name="satelliteImage" accept="image/*" onChange={handleFileChange} className="w-full border border-border rounded-xl p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Crop Image
          </label>

          <input type="file" name="cropPhoto" accept="image/*" onChange={handleFileChange} className="w-full border border-border rounded-xl p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Irrigation Layout
          </label>

          <input type="file" name="irrigationLayout" accept=".jpg,.jpeg,.png,.pdf" onChange={handleFileChange} className="w-full border border-border rounded-xl p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Farm Equipment Photo
          </label>

          <input type="file" name="equipmentPhoto" accept="image/*" onChange={handleFileChange} className="w-full border border-border rounded-xl p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            GPS Coordinates
          </label>

          <input type="text" name="gpsCoordinates" value={data.gpsCoordinates} onChange={handleInputChange} placeholder="11.1271, 78.6569" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div className="md:col-span-2">
          <label className="block mb-2 font-medium">
            Farm Video (Optional)
          </label>

          <input type="file" name="farmVideo" accept="video/*" onChange={handleFileChange} className="w-full border border-border rounded-xl p-3"/>
        </div>

      </div>

      <div className="mt-8 rounded-xl border border-green-500 bg-green-500/10 p-4">
        <h3 className="font-semibold text-green-400">
          Recommended Uploads
        </h3>

        <ul className="list-disc ml-6 mt-3 space-y-2 text-sm text-muted-foreground">
          <li>Latest soil test report</li>
          <li>Current crop photograph</li>
          <li>Farm boundary image</li>
          <li>Land ownership proof</li>
          <li>Irrigation system image</li>
          <li>Satellite image (if available)</li>
        </ul>
      </div>

    </div>);
}
