import { useState } from "react";
import { supabase } from "../lib/supabase";


function CrusherSetup({ goDashboard }: { goDashboard: () => void }) {


  const [form, setForm] = useState({
    owner_name: "",
    crusher_name: "",
    mobile: "",
    location: "",
    crusher_type: "",
    capacity: "",
  });



  async function handleSubmit() {


    console.log("BUTTON CLICKED", form);



    if (
      !form.owner_name ||
      !form.crusher_name ||
      !form.mobile
    ) {

      alert("దయచేసి అవసరమైన వివరాలు నమోదు చేయండి");
      return;

    }



    const { error } = await supabase
      .from("crusher_profiles")
      .insert([
        form
      ]);



    if (error) {

      console.log(error);

      alert(error.message);
      return;

    }



    alert("క్రషర్ వివరాలు సేవ్ అయ్యాయి ✅");


    goDashboard();


  }





  return (

    <div className="min-h-screen flex items-center justify-center bg-zinc-100">


      <div className="w-full max-w-lg bg-white rounded-2xl p-8 shadow">


        <h1 className="text-3xl font-bold">
          మీ క్రషర్ వివరాలు
        </h1>


        <p className="mt-2 text-zinc-500">
          మీ క్రషర్ వ్యాపార వివరాలు నమోదు చేయండి
        </p>



        <div className="mt-6 space-y-4">


          <input
            placeholder="యజమాని పేరు"
            value={form.owner_name}
            className="w-full border rounded-xl p-3"
            onChange={(e)=>
              setForm({
                ...form,
                owner_name:e.target.value
              })
            }
          />



          <input
            placeholder="క్రషర్ పేరు"
            value={form.crusher_name}
            className="w-full border rounded-xl p-3"
            onChange={(e)=>
              setForm({
                ...form,
                crusher_name:e.target.value
              })
            }
          />



          <input
            placeholder="మొబైల్ నంబర్"
            value={form.mobile}
            className="w-full border rounded-xl p-3"
            onChange={(e)=>
              setForm({
                ...form,
                mobile:e.target.value
              })
            }
          />



          <input
            placeholder="ప్రాంతం"
            value={form.location}
            className="w-full border rounded-xl p-3"
            onChange={(e)=>
              setForm({
                ...form,
                location:e.target.value
              })
            }
          />



          <input
            placeholder="క్రషర్ రకం"
            value={form.crusher_type}
            className="w-full border rounded-xl p-3"
            onChange={(e)=>
              setForm({
                ...form,
                crusher_type:e.target.value
              })
            }
          />



          <input
            placeholder="రోజువారీ సామర్థ్యం (టన్నులు)"
            value={form.capacity}
            className="w-full border rounded-xl p-3"
            onChange={(e)=>
              setForm({
                ...form,
                capacity:e.target.value
              })
            }
          />



          <button
            type="button"
            onClick={() => {
              console.log("SAVE BUTTON CLICKED");
              handleSubmit();
            }}
            className="w-full bg-orange-500 text-white rounded-xl py-3 font-semibold"
          >
            సేవ్ చేసి కొనసాగించండి
          </button>



        </div>


      </div>


    </div>

  );

}


export default CrusherSetup;