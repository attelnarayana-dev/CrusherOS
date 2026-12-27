import { useEffect, useState } from "react";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import Dashboard from "../pages/Dashboard";
import Production from "../pages/Production";
import Dispatch from "../pages/Dispatch";
import Stock from "../pages/Stock";
import Sales from "../pages/Sales";
import Expenses from "../pages/Expenses";
import Diesel from "../pages/Diesel";
import VoiceAITest from "../pages/VoiceAITest";

import SpareInventory from "../pages/SpareInventory";
import SpareUsageHistory from "../pages/SpareUsageHistory";

import CustomerManagement from "../pages/CustomerManagement";
import Reports from "../pages/Reports";
import CustomerDailyReport from "../customer-report/CustomerDailyReport";

import { supabase } from "../lib/supabase";

import MobileHeader from "../mobile/MobileHeader";
import MobileBottomNav from "../mobile/MobileBottomNav";

import "../mobile/mobile.css";


function DashboardLayout() {

  const [activeMenu, setActiveMenu] = useState("డాష్‌బోర్డ్");

  const [organizationId, setOrganizationId] = useState("");

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);


  useEffect(() => {

    async function loadOrganization() {

      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!user) return;


      const { data: profile, error } = await supabase
        .from("profiles")
        .select("organization_id")
        .eq("id", user.id)
        .single();


      if (error) {

        console.error(
          "Organization lookup failed:",
          error
        );

        return;
      }


      if (profile?.organization_id) {

        setOrganizationId(
          profile.organization_id
        );

      }

    }


    loadOrganization();

  }, []);


  function handleMobileMenu(item: string) {

    setActiveMenu(item);

    setMobileSidebarOpen(false);

  }


  function renderPage() {


    if (activeMenu === "voice-test") {

      return <VoiceAITest />;

    }


    switch (activeMenu) {


      case "ఉత్పత్తి":
        return <Production />;


      case "డిస్పాచ్":
        return <Dispatch />;


      case "స్టాక్":
        return <Stock />;


      case "అమ్మకాలు":
        return <Sales />;


      case "ఖర్చులు":
        return <Expenses />;


      case "డీజిల్":
        return <Diesel />;


      case "స్పేర్ ఇన్వెంటరీ":
        return <SpareInventory />;


      case "స్పేర్ హిస్టరీ":
        return <SpareUsageHistory />;


      case "కస్టమర్స్":
        return <CustomerManagement />;


      case "కస్టమర్ డైలీ రిపోర్ట్స్":

        if (!organizationId) {

          return (

            <div className="rounded-2xl bg-white p-8 shadow-xl">

              <h1 className="text-2xl font-bold">
                Customer Daily Reports
              </h1>

              <p className="mt-3 text-gray-600">
                Loading organization...
              </p>

            </div>

          );

        }


        return (

          <CustomerDailyReport
            organizationId={organizationId}
          />

        );


      case "రిపోర్ట్స్":
        return <Reports />;


      case "సెట్టింగ్స్":

        return (

          <div className="rounded-2xl bg-white p-8 shadow-xl">

            <h1 className="text-3xl font-bold">
              Settings
            </h1>

            <p className="mt-3 text-gray-600">
              System settings
            </p>

          </div>

        );


      default:
        return <Dashboard />;

    }

  }


  async function handleLogout() {

    const confirmed = window.confirm("లాగ్ అవుట్ చేయాలా?");

    if (!confirmed) return;

    await supabase.auth.signOut();

    window.location.href = "/";

  }


  return (

    <div className="crusher-app-shell flex min-h-screen bg-[#1f2937]">


      {/* =================================================
          DESKTOP SIDEBAR
          ================================================= */}

      <div className="hidden md:block">

        <Sidebar
          activeMenu={activeMenu}
          setActiveMenu={setActiveMenu}
        />

      </div>


      {/* =================================================
          MOBILE OVERLAY
          ================================================= */}

      {mobileSidebarOpen && (

        <div
          className="crusher-mobile-sidebar-overlay md:hidden"
          onClick={() =>
            setMobileSidebarOpen(false)
          }
        />

      )}


      {/* =================================================
          MOBILE SLIDE SIDEBAR
          ================================================= */}

      <aside
        className={`crusher-mobile-sidebar md:hidden ${
          mobileSidebarOpen
            ? "open"
            : ""
        }`}
      >


        {/* Sidebar Header */}

        <div className="crusher-mobile-sidebar-header">

          <div>

            <div className="crusher-mobile-sidebar-logo">
              CrusherOS
            </div>

            <div className="crusher-mobile-sidebar-subtitle">
              స్టోన్ క్రషర్ మేనేజ్‌మెంట్
            </div>

          </div>


          <button
            type="button"
            className="crusher-mobile-sidebar-close"
            onClick={() =>
              setMobileSidebarOpen(false)
            }
          >
            ×
          </button>

        </div>


        {/* Sidebar Menu */}

        <nav className="crusher-mobile-sidebar-menu">


          {[
            "డాష్‌బోర్డ్",
            "ఉత్పత్తి",
            "స్టాక్",
            "అమ్మకాలు",
            "ఖర్చులు",
            "డీజిల్",
            "స్పేర్ ఇన్వెంటరీ",
            "స్పేర్ హిస్టరీ",
            "కస్టమర్స్",
            "కస్టమర్ డైలీ రిపోర్ట్స్",
            "రిపోర్ట్స్",
            "సెట్టింగ్స్"
          ].map((item) => (

            <button
              key={item}
              type="button"

              onClick={() =>
                handleMobileMenu(item)
              }

              className={`crusher-mobile-sidebar-item ${
                activeMenu === item
                  ? "active"
                  : ""
              }`}
            >

              {item}

            </button>

          ))}


        </nav>


        {/* Sidebar Logout */}

        <div className="crusher-mobile-sidebar-bottom">

          <button
            type="button"
            className="crusher-mobile-sidebar-logout"
            onClick={handleLogout}
          >
            <span className="crusher-logout-icon">↪</span>
            <span>Logout</span>
          </button>

        </div>


      </aside>


      {/* =================================================
          MAIN CONTENT
          ================================================= */}

      <div className="flex-1 min-w-0">


        {/* MOBILE HEADER */}

        <div className="md:hidden">

          <MobileHeader
            title={activeMenu}
            onMenuClick={() =>
              setMobileSidebarOpen(true)
            }
          />

        </div>


        {/* DESKTOP HEADER */}

        <div className="hidden md:block">

          <Header />

        </div>


        {/* PAGE */}

        <main className="p-8">

          {renderPage()}

        </main>


        {/* MOBILE BOTTOM NAV */}

        <div className="md:hidden">

          <MobileBottomNav
            activeMenu={activeMenu}
            setActiveMenu={handleMobileMenu}
            onMore={() =>
              handleMobileMenu("సెట్టింగ్స్")
            }
          />

        </div>


      </div>


    </div>

  );

}


export default DashboardLayout;
