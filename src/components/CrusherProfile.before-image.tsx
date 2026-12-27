import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";


type Profile = {

  crusher_name: string;
  owner_name: string;
  location: string;

};




function CrusherProfile() {


  const [profile, setProfile] = useState<Profile | null>(null);

  const [loading, setLoading] = useState(true);







  useEffect(() => {

    loadProfile();

  }, []);








  async function loadProfile() {


    setLoading(true);



    const {

      data: { user }

    } = await supabase.auth.getUser();





    if (!user) {

      setLoading(false);

      return;

    }








    const { data, error } = await supabase

      .from("crusher_profiles")

      .select(

        "crusher_name, owner_name, location"

      )

      .eq(

        "user_id",

        user.id

      )

      .single();







    if (error) {


      console.log("Profile Error:", error.message);


      setLoading(false);

      return;


    }







    setProfile(data);



    setLoading(false);


  }









  if (loading) {


    return (

      <div className="mt-6 rounded-2xl bg-white p-6 shadow">


        Loading profile...


      </div>

    );


  }








  if (!profile) {


    return null;


  }








  return (


    <div className="mt-6 rounded-2xl bg-white p-6 shadow">





      <div className="flex items-center justify-between">


        <div>


          <h2 className="text-xl font-bold">

            🏭 క్రషర్ వివరాలు

          </h2>



          <p className="mt-1 text-sm text-zinc-500">

            మీ క్రషర్ వ్యాపార సమాచారం

          </p>


        </div>





        <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700">

          🟢 Active

        </span>



      </div>









      <div className="mt-6 grid gap-4 md:grid-cols-3">





        <div className="rounded-xl bg-zinc-100 p-4">


          <p className="text-sm text-zinc-500">

            క్రషర్ పేరు

          </p>


          <h3 className="mt-2 font-bold">

            {profile.crusher_name}

          </h3>


        </div>








        <div className="rounded-xl bg-zinc-100 p-4">


          <p className="text-sm text-zinc-500">

            యజమాని

          </p>


          <h3 className="mt-2 font-bold">

            {profile.owner_name}

          </h3>


        </div>








        <div className="rounded-xl bg-zinc-100 p-4">


          <p className="text-sm text-zinc-500">

            ప్రాంతం

          </p>


          <h3 className="mt-2 font-bold">

            {profile.location}

          </h3>


        </div>






      </div>





    </div>


  );


}



export default CrusherProfile;