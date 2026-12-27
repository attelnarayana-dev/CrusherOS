import { useState } from "react";
import { supabase } from "../lib/supabase";


type Props = {
  onSave: () => void;
};



function CustomerForm({onSave}: Props){


  const [name,setName] = useState("");

  const [phone,setPhone] = useState("");

  const [address,setAddress] = useState("");

  const [loading,setLoading] = useState(false);





  async function handleSave(){


    if(!name){

      alert("Customer name enter చేయండి");

      return;

    }





    setLoading(true);



    const {

      data:{user}

    } = await supabase.auth.getUser();





    if(!user){

      alert("Login required");

      setLoading(false);

      return;

    }






    const {error}=await supabase

      .from("customers")

      .insert([

        {

          user_id:user.id,

          name,

          phone,

          address

        }

      ]);







    setLoading(false);





    if(error){

      console.log(error);

      alert(error.message);

      return;

    }






    alert("Customer save అయింది ✅");



    setName("");

    setPhone("");

    setAddress("");



    onSave();



  }







  return (

    <div className="rounded-2xl bg-white p-6 shadow">


      <h2 className="text-xl font-bold">

        👤 Customer నమోదు

      </h2>



      <div className="mt-5 space-y-4">



        <input

          value={name}

          onChange={(e)=>setName(e.target.value)}

          placeholder="Customer పేరు"

          className="w-full rounded-xl border p-3"

        />





        <input

          value={phone}

          onChange={(e)=>setPhone(e.target.value)}

          placeholder="Mobile Number"

          className="w-full rounded-xl border p-3"

        />





        <input

          value={address}

          onChange={(e)=>setAddress(e.target.value)}

          placeholder="Address"

          className="w-full rounded-xl border p-3"

        />





        <button

          onClick={handleSave}

          disabled={loading}

          className="w-full rounded-xl bg-orange-500 py-3 font-semibold text-white"

        >

          {loading ? "Saving..." : "Customer Save"}

        </button>



      </div>


    </div>

  );


}


export default CustomerForm;