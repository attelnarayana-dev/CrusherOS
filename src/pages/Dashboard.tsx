import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

import CrusherProfile from "../components/CrusherProfile";

import ProductionForm from "../components/ProductionForm";
import SalesForm from "../components/SalesForm";
import ExpenseForm from "../components/ExpenseForm";

import ProductionHistory from "../components/ProductionHistory";
import SalesHistory from "../components/SalesHistory";
import ExpenseHistory from "../components/ExpenseHistory";


function Dashboard() {

  const [totalProduction, setTotalProduction] = useState(0);
  const [todaySales, setTodaySales] = useState(0);
  const [todayPaid, setTodayPaid] = useState(0);
  const [todayExpenses, setTodayExpenses] = useState(0);


  useEffect(() => {
    loadDashboard();
  }, []);


  async function loadDashboard() {

    const today = new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Kolkata",
    });

    console.log("Dashboard today:", today);

    // TODAY PRODUCTION
    const {
      data: production,
      error: productionError
    } = await supabase
      .from("production_records")
      .select("quantity, created_at");

    if (productionError) {
      console.error("Production query failed:", productionError);
    }

    const productionToday =
      production?.filter((item) =>
        new Date(item.created_at).toLocaleDateString("en-CA", {
          timeZone: "Asia/Kolkata",
        }) === today
      ) || [];

    const productionTotal = productionToday.reduce(
      (sum, item) => sum + Number(item.quantity || 0),
      0
    );

    setTotalProduction(productionTotal);


    // TODAY SALES
    const {
      data: sales,
      error: salesError
    } = await supabase
      .from("sales_records")
      .select("amount, paid_amount, created_at");

    if (salesError) {
      console.error("Sales query failed:", salesError);
    }

    const salesToday =
      sales?.filter((item) =>
        new Date(item.created_at).toLocaleDateString("en-CA", {
          timeZone: "Asia/Kolkata",
        }) === today
      ) || [];

    const salesTotal = salesToday.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0
    );

    const paidTotal = salesToday.reduce(
      (sum, item) => sum + Number(item.paid_amount || 0),
      0
    );

    setTodaySales(salesTotal);
    setTodayPaid(paidTotal);


    // TODAY EXPENSES
    const {
      data: expenses,
      error: expenseError
    } = await supabase
      .from("expense_records")
      .select("amount, created_at");

    if (expenseError) {
      console.error("Expense query failed:", expenseError);
    }

    const expenseToday =
      expenses?.filter((item) =>
        new Date(item.created_at).toLocaleDateString("en-CA", {
          timeZone: "Asia/Kolkata",
        }) === today
      ) || [];

    const expenseTotal = expenseToday.reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0
    );


    // TODAY DIESEL
    const {
      data: diesel,
      error: dieselError
    } = await supabase
      .from("diesel_records")
      .select("total_amount, created_at");

    if (dieselError) {
      console.error("Diesel query failed:", dieselError);
    }

    const dieselToday =
      diesel?.filter((item) =>
        new Date(item.created_at).toLocaleDateString("en-CA", {
          timeZone: "Asia/Kolkata",
        }) === today
      ) || [];

    const dieselTotal = dieselToday.reduce(
      (sum, item) => sum + Number(item.total_amount || 0),
      0
    );

    setTodayExpenses(expenseTotal + dieselTotal);

  }

  const profit =
    todayPaid - todayExpenses;


  return (

    <div className="crusher-dashboard-page">


      {/* =========================
          DASHBOARD TITLE
          ========================= */}

      <section className="crusher-dashboard-header">

        <h1>
          Dashboard
        </h1>

        <p>
          Today's crusher overview
        </p>

      </section>


      {/* =========================
          CRUSHER PROFILE
          ========================= */}

      <section className="crusher-dashboard-section">

        <CrusherProfile />

      </section>


      {/* =========================
          TODAY SUMMARY
          ========================= */}

      <section className="crusher-dashboard-section">

        <div className="crusher-dashboard-cards">


          <div className="crusher-dashboard-card">

            <p>
              మొత్తం ఉత్పత్తి
            </p>

            <h2>
              {totalProduction} టన్నులు
            </h2>

          </div>


          <div className="crusher-dashboard-card">

            <p>
              ఈరోజు అమ్మకాలు
            </p>

            <h2>
              ₹{todaySales.toLocaleString()}
            </h2>

          </div>


          <div className="crusher-dashboard-card">

            <p>
              చెల్లించిన మొత్తం
            </p>

            <h2 className="text-green-600">
              ₹{todayPaid.toLocaleString()}
            </h2>

          </div>


          <div className="crusher-dashboard-card">

            <p>
              ఈరోజు ఖర్చులు
            </p>

            <h2>
              ₹{todayExpenses.toLocaleString()}
            </h2>

          </div>


          <div className="crusher-dashboard-card">

            <p>
              అంచనా లాభం
            </p>

            <h2>
              ₹{profit.toLocaleString()}
            </h2>

          </div>


        </div>

      </section>


      {/* =========================
          PRODUCTION
          ========================= */}

      <section className="crusher-dashboard-section">

        <div className="crusher-dashboard-section-title">
          <h2>ఉత్పత్తి</h2>
          <p>ఈరోజు production నమోదు చేయండి</p>
        </div>

        <ProductionForm
          onSave={loadDashboard}
        />

      </section>


      {/* =========================
          SALES
          ========================= */}

      <section className="crusher-dashboard-section">

        <div className="crusher-dashboard-section-title">
          <h2>అమ్మకాలు</h2>
          <p>Sales నమోదు చేయండి</p>
        </div>

        <SalesForm
          onSave={loadDashboard}
        />

      </section>


      {/* =========================
          EXPENSES
          ========================= */}

      <section className="crusher-dashboard-section">

        <div className="crusher-dashboard-section-title">
          <h2>ఖర్చులు</h2>
          <p>Today's expenses నమోదు చేయండి</p>
        </div>

        <ExpenseForm
          onSave={loadDashboard}
        />

      </section>


      {/* =========================
          PRODUCTION HISTORY
          ========================= */}

      <section className="crusher-dashboard-section">

        <div className="crusher-dashboard-section-title">
          <h2>ఉత్పత్తి చరిత్ర</h2>
        </div>

        <ProductionHistory />

      </section>


      {/* =========================
          SALES HISTORY
          ========================= */}

      <section className="crusher-dashboard-section">

        <div className="crusher-dashboard-section-title">
          <h2>అమ్మకాల చరిత్ర</h2>
        </div>

        <SalesHistory />

      </section>


      {/* =========================
          EXPENSE HISTORY
          ========================= */}

      <section className="crusher-dashboard-section">

        <div className="crusher-dashboard-section-title">
          <h2>ఖర్చుల చరిత్ర</h2>
        </div>

        <ExpenseHistory />

      </section>


    </div>

  );
}


export default Dashboard;
