import { useState } from "react";
import { supabase } from "../lib/supabase";

function Admin() {

  const [ownerName, setOwnerName] = useState("");
  const [crusherName, setCrusherName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);



  async function createCustomer() {


    if (!ownerName || !crusherName || !phone || !password) {

      alert("Owner Name, Crusher Name, Mobile, Password required");
      return;

    }


    setLoading(true);


    try {


      



      // Create Organization

      const { data: orgData, error: orgError } =
        await supabase
          .from("organizations")
          .insert({

  name: crusherName,

  owner_name: ownerName,

  mobile: phone,

  status: "active"

})
          .select()
          .single();



      if (orgError) throw orgError;




      // Create Crusher Profile

const { error: profileError } =
  await supabase
    .from("crusher_profiles")
    .insert({

      organization_id: orgData.id,

      crusher_name: crusherName,

      owner_name: ownerName,

      location: ""

    });


if (profileError) throw profileError;




      alert("Customer account created successfully ✅");



      setOwnerName("");
      setCrusherName("");
      setPhone("");
      setPassword("");



    } catch(error:any) {


      alert(error.message);


    }



    setLoading(false);


  }





  return (

    <div className="min-h-screen bg-zinc-100 p-10">


      <div className="max-w-xl rounded-2xl bg-white p-8 shadow">


        <h1 className="text-3xl font-bold">
          Admin Panel
        </h1>


        <p className="mt-2 text-zinc-500">
          కొత్త క్రషర్ కస్టమర్ అకౌంట్ క్రియేట్ చేయండి
        </p>



        <div className="mt-6 space-y-4">


          <input
            placeholder="Owner Name"
            value={ownerName}
            onChange={(e)=>setOwnerName(e.target.value)}
            className="h-12 w-full rounded-xl border px-4"
          />



          <input
            placeholder="Crusher Name"
            value={crusherName}
            onChange={(e)=>setCrusherName(e.target.value)}
            className="h-12 w-full rounded-xl border px-4"
          />



          <input
            placeholder="Mobile Number"
            value={phone}
            onChange={(e)=>setPhone(e.target.value)}
            className="h-12 w-full rounded-xl border px-4"
          />



          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
            className="h-12 w-full rounded-xl border px-4"
          />



          <button
            onClick={createCustomer}
            disabled={loading}
            className="w-full rounded-xl bg-orange-500 py-3 
font-bold text-white"
          >

            {loading ? "Creating..." : "Create Customer"}

          </button>


        </div>


      </div>


    </div>

  );

}


export default Admin;
