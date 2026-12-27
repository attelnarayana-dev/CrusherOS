import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";

import Login from "./pages/Login";
import DashboardLayout from "./layouts/DashboardLayout";
import ResetPassword from "./auth-recovery/ResetPassword";
import SuperAdminLogin from "./pages/SuperAdminLogin";

function App() {

  const [session, setSession] = useState<any>(undefined);

  const isResetPassword =
    window.location.pathname === "/reset-password";

  const isSuperAdmin =
    window.location.pathname === "/super-admin";

  useEffect(() => {

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
      }
    );

    return () => {
      subscription.unsubscribe();
    };

  }, []);


  if (session === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="text-sm text-gray-500">
          Loading...
        </div>
      </div>
    );
  }


  // Super Admin area
  if (isSuperAdmin) {
    if (!session) {
      return (
        <SuperAdminLogin
          openAdmin={() => {
            window.location.href = "/super-admin";
          }}
        />
      );
    }

    return (
      <div className="min-h-screen bg-zinc-100 p-8">
        <div className="mx-auto max-w-7xl">
          <div className="rounded-2xl bg-white p-8 shadow-xl">
            <h1 className="text-3xl font-black text-zinc-900">
              Super Admin Dashboard
            </h1>

            <p className="mt-2 text-zinc-500">
              CrusherOS SaaS Administration
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Password recovery page
  if (isResetPassword) {
    return (
      <ResetPassword
        onCompleted={() => {
          window.location.href = "/";
        }}
      />
    );
  }


  // Not logged in
  if (!session) {
    return (
      <Login
        goDashboard={() => {}}
      />
    );
  }


  // Logged in
  return <DashboardLayout />;
}

export default App;
