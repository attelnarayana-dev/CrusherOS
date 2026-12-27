import { useState } from "react";
import { supabase } from "../lib/supabase";
import ForgotPassword from "../auth-recovery/ForgotPassword";

function Login({ goDashboard }: { goDashboard: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  if (showForgotPassword) {
    return (
      <ForgotPassword
        onBack={() => setShowForgotPassword(false)}
      />
    );
  }

  async function handleLogin() {
    if (!email || !password) {
      alert("Email మరియు password enter చేయండి");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Login Success ✅");
    goDashboard();
  }

  return (
    <div
      className="min-h-screen bg-zinc-950 
lg:grid lg:grid-cols-2"
    >
      {/* LEFT - CRUSHER HERO */}

      <div
        className="relative hidden min-h-screen 
overflow-hidden bg-cover bg-center lg:block"
        style={{
          backgroundImage: "url('/crusher-login.jpg')",
        }}
      >
        {/* Dark overlay */}

        <div
          className="absolute inset-0 
bg-black/55"
        />

        {/* Orange cinematic glow */}

        <div
          className="absolute inset-0 
bg-gradient-to-r from-black/70 via-black/30 
to-orange-950/30"
        />

        <div
          className="relative z-10 flex 
min-h-screen flex-col justify-between p-12"
        >
          {/* Brand */}

          <div>
            <div
              className="flex items-center 
gap-3"
            >
              <div
                className="flex h-12 w-12 
items-center justify-center rounded-xl 
bg-orange-500 text-2xl shadow-lg"
              >
                🏭
              </div>

              <div>
                <h1
                  className="text-3xl font-black 
tracking-tight text-white"
                >
                  CrusherOS
                </h1>

                <p
                  className="text-sm 
text-orange-300"
                >
                  క్రషర్ బిజినెస్ మేనేజ్‌మెంట్
                </p>
              </div>
            </div>
          </div>

          {/* Main Hook */}

          <div className="max-w-xl">
            <div
              className="mb-5 inline-flex 
rounded-full border border-orange-300/30 
bg-black/30 px-4 py-2 text-sm font-semibold 
text-orange-200 backdrop-blur"
            >
              ⚡ మీ క్రషర్ వ్యాపారం — మరింత స్మార్ట్‌గా
            </div>

            <h2
              className="text-5xl font-black 
leading-tight text-white xl:text-6xl"
            >
              మీ క్రషర్‌ను
              <span
                className="block 
text-orange-400"
              >
                స్మార్ట్‌గా నిర్వహించండి.
              </span>
            </h2>

            <p
              className="mt-6 max-w-lg text-lg 
leading-8 text-zinc-200"
            >
              ఉత్పత్తి నుంచి అమ్మకాల వరకు, స్టాక్ నుంచి ఖర్చుల వరకు — మీ మొత్తం
              క్రషర్ వ్యాపారాన్ని ఒకే చోట సులభంగా నిర్వహించండి.
            </p>

            {/* Feature Cards */}

            <div
              className="mt-8 grid max-w-xl 
grid-cols-2 gap-3"
            >
              <div
                className="rounded-2xl border 
border-white/10 bg-black/35 p-4 backdrop-blur-md"
              >
                <div className="text-xl">📊</div>
                <p
                  className="mt-2 font-bold 
text-white"
                >
                  ఉత్పత్తి
                </p>
                <p
                  className="text-xs 
text-zinc-300"
                >
                  రోజువారీ Production Tracking
                </p>
              </div>

              <div
                className="rounded-2xl border 
border-white/10 bg-black/35 p-4 backdrop-blur-md"
              >
                <div className="text-xl">👥</div>
                <p
                  className="mt-2 font-bold 
text-white"
                >
                  కస్టమర్ అమ్మకాలు
                </p>
                <p
                  className="text-xs 
text-zinc-300"
                >
                  Sales & Pending Payments
                </p>
              </div>

              <div
                className="rounded-2xl border 
border-white/10 bg-black/35 p-4 backdrop-blur-md"
              >
                <div className="text-xl">🔧</div>
                <p
                  className="mt-2 font-bold 
text-white"
                >
                  స్పేర్ ఇన్వెంటరీ
                </p>
                <p
                  className="text-xs 
text-zinc-300"
                >
                  Spare Stock Management
                </p>
              </div>

              <div
                className="rounded-2xl border 
border-white/10 bg-black/35 p-4 backdrop-blur-md"
              >
                <div className="text-xl">📄</div>
                <p
                  className="mt-2 font-bold 
text-white"
                >
                  రిపోర్ట్స్
                </p>
                <p
                  className="text-xs 
text-zinc-300"
                >
                  Professional PDF Reports
                </p>
              </div>
            </div>
          </div>

          {/* Footer */}

          <div className="text-sm text-zinc-300">
            🔒 సురక్షితమైన • సులభమైన • క్లౌడ్ ఆధారిత క్రషర్ మేనేజ్‌మెంట్
          </div>
        </div>
      </div>

      {/* RIGHT - LOGIN */}

      <div
        className="flex min-h-screen 
items-center justify-center bg-zinc-50 px-5 
py-10"
      >
        <div className="w-full max-w-md">
          {/* Mobile Brand */}

          <div
            className="mb-8 text-center 
lg:hidden"
          >
            <div
              className="mx-auto flex h-16 w-16 
items-center justify-center rounded-2xl 
bg-orange-500 text-3xl shadow-lg"
            >
              🏭
            </div>

            <h1
              className="mt-4 text-3xl 
font-black text-zinc-900"
            >
              CrusherOS
            </h1>

            <p
              className="mt-1 text-sm 
text-orange-600"
            >
              క్రషర్ బిజినెస్ మేనేజ్‌మెంట్
            </p>
          </div>

          {/* Login Card */}

          <div
            className="rounded-3xl border 
border-zinc-200 bg-white p-7 shadow-2xl sm:p-9"
          >
            <div className="mb-8">
              <div
                className="mb-3 inline-flex 
rounded-lg bg-orange-100 px-3 py-1.5 text-xs 
font-bold text-orange-700"
              >
                🔐 సురక్షిత లాగిన్
              </div>

              <h2
                className="text-3xl font-black 
tracking-tight text-zinc-900"
              >
                Admin Login
              </h2>

              <p
                className="mt-2 leading-6 
text-zinc-500"
              >
                మీ క్రషర్ అకౌంట్‌లోకి లాగిన్ అవ్వండి
              </p>
            </div>

            <div className="space-y-5">
              {/* Email */}

              <div>
                <label
                  className="mb-2 block 
text-sm font-semibold text-zinc-700"
                >
                  Email
                </label>

                <input
                  type="email"
                  placeholder="మీ email enter చేయండి"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-13 w-full 
rounded-xl border border-zinc-200 bg-zinc-50 px-4 
text-zinc-900 outline-none transition 
focus:border-orange-500 focus:bg-white 
focus:ring-4 focus:ring-orange-100"
                />
              </div>

              {/* Password */}

              <div>
                <label
                  className="mb-2 block 
text-sm font-semibold text-zinc-700"
                >
                  Password
                </label>

                <input
                  type="password"
                  placeholder="మీ password enter 
చేయండి"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleLogin();
                    }
                  }}
                  className="h-13 w-full 
rounded-xl border border-zinc-200 bg-zinc-50 px-4 
text-zinc-900 outline-none transition 
focus:border-orange-500 focus:bg-white 
focus:ring-4 focus:ring-orange-100"
                />
              </div>

              {/* Login Button */}

              <button
                onClick={handleLogin}
                disabled={loading}
                className="w-full rounded-xl 
bg-orange-500 py-3.5 font-bold text-white 
shadow-lg shadow-orange-200 transition 
hover:bg-orange-600 hover:shadow-xl 
disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "లాగిన్ అవుతోంది..." : "🚀 Dashboardలోకి వెళ్లండి"}
              </button>

              <button
                type="button"
                onClick={() => setShowForgotPassword(true)}
                className="mt-3 w-full text-sm font-semibold text-orange-600 transition hover:text-orange-700"
              >
                Forgot Password?
              </button>
            </div>

            {/* Bottom Trust */}

            <div
              className="mt-7 border-t 
border-zinc-100 pt-5 text-center"
            >
              <p
                className="text-xs leading-5 
text-zinc-400"
              >
                CrusherOS మీ క్రషర్ వ్యాపారంలోని
                <br />
                ప్రతి ముఖ్యమైన లెక్కను ఒకే చోట నిర్వహించడానికి రూపొందించబడింది.
              </p>
            </div>
          </div>

          <p
            className="mt-6 text-center text-xs 
text-zinc-400"
          >
            © 2026 CrusherOS • Smart Crusher Management System
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
