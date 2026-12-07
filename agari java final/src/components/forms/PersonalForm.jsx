export default function PersonalForm({ data, setData }) {
    const handleChange = (e) => {
        setData({
            ...data,
            [e.target.name]: e.target.value,
        });
    };
    return (<div className="max-w-5xl mx-auto glass rounded-2xl p-8 shadow-lg">
      <h2 className="text-3xl font-bold gradient-text mb-2">
        Personal Information
      </h2>

      <p className="text-muted-foreground mb-8">
        Please enter your personal details.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <div>
          <label className="block mb-2 font-medium">Full Name</label>
          <input type="text" name="fullName" value={data.fullName} onChange={handleChange} placeholder="Enter Full Name" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Email</label>
          <input type="email" name="email" value={data.email} onChange={handleChange} placeholder="Enter Email" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Phone Number</label>
          <input type="tel" name="phone" value={data.phone} onChange={handleChange} placeholder="Enter Phone Number" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Password</label>
          <input type="password" name="password" value={data.password} onChange={handleChange} placeholder="Password" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">
            Confirm Password
          </label>
          <input type="password" name="confirmPassword" value={data.confirmPassword} onChange={handleChange} placeholder="Confirm Password" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">State</label>
          <input type="text" name="state" value={data.state} onChange={handleChange} placeholder="Tamil Nadu" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">District</label>
          <input type="text" name="district" value={data.district} onChange={handleChange} placeholder="District" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div>
          <label className="block mb-2 font-medium">Village</label>
          <input type="text" name="village" value={data.village} onChange={handleChange} placeholder="Village" className="w-full rounded-xl border border-border bg-background p-3"/>
        </div>

        <div className="md:col-span-2">
          <label className="block mb-2 font-medium">
            Preferred Language
          </label>

          <select name="language" value={data.language} onChange={handleChange} className="w-full rounded-xl border border-border bg-background p-3">
            <option value="">Select Language</option>
            <option>English</option>
            <option>Tamil</option>
            <option>Hindi</option>
            <option>Telugu</option>
            <option>Kannada</option>
            <option>Malayalam</option>
          </select>
        </div>

      </div>
    </div>);
}
