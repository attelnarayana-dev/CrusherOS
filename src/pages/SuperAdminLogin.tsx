import { useState } from "react";
import { supabase } from "../lib/supabase";

function SuperAdminLogin({
  openAdmin,
}: {
  openAdmin: () => void;
}) {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);


  async function login() {

    if (!email || !password) {
      alert("Email and password required");
      return;
    }


    setLoading(true);


    const { data, error } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });


    if (error) {
      setLoading(false);
      alert(error.message);
      return;
    }


    const user = data.user;


    const { data: profile, error: profileError } =
      await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();



    setLoading(false);


    if (profileError) {
      alert(profileError.message);
      return;
    }



    if (profile.role !== "super_admin") {

      alert("Not a Super Admin account");
      await supabase.auth.signOut();
      return;

    }


    openAdmin();

  }



  return (

    <div className="flex min-h-screen items-center 
justify-center bg-zinc-100">

      <div className="w-full max-w-md rounded-2xl 
bg-white p-8 shadow-xl">

        <h1 className="text-3xl font-bold">
          Super Admin Login
        </h1>


        <input
          className="mt-6 h-12 w-full rounded-xl 
border px-4"
          placeholder="Admin Email"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
        />


        <input
          className="mt-4 h-12 w-full rounded-xl 
border px-4"
          placeholder="Password"
          type="password"
          value={password}
          
onChange={(e)=>setPassword(e.target.value)}
        />


        <button
          onClick={login}
          disabled={loading}
          className="mt-6 w-full rounded-xl 
bg-orange-500 py-3 font-bold text-white"
        >

          {loading ? "Checking..." : "Login"}

        </button>


      </div>

    </div>

  );

}


export default SuperAdminLogin;
