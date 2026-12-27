import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";


function Header() {

  const [email, setEmail] = useState("");



  useEffect(() => {

    supabase.auth.getUser()
      .then(({ data }) => {

        setEmail(
          data.user?.email || ""
        );

      });

  }, []);




  async function logout() {

    await supabase.auth.signOut();

  }




  return (

    <header className="flex h-20 items-center justify-between 
border-b bg-white px-8">


      <div>

        <h2 className="text-xl font-bold text-zinc-900">
          స్వాగతం 👋
        </h2>


        <p className="text-sm text-zinc-500">
          మీ క్రషర్ బిజినెస్ వివరాలు
        </p>


      </div>





      <div className="flex items-center gap-4">


        <button
          className="rounded-xl bg-orange-50 px-4 py-2 
text-orange-600"
        >
          🔔
        </button>





        <div className="rounded-xl bg-zinc-100 px-4 py-2 text-sm 
font-medium">
          {email || "ఓనర్"}
        </div>





        <button
          onClick={logout}
          className="rounded-xl bg-red-500 px-4 py-2 text-sm 
font-semibold text-white"
        >
          Logout
        </button>



      </div>



    </header>

  );

}


export default Header;
