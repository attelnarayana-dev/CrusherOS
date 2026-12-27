import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

type Production = {
  id: string;
  material: string;
  quantity: string | number;
  created_at: string;
};

type Sale = {
  id: string;
  customer_name: string;
  customer_phone: string;
  material: string;
  quantity: string | number;
  amount: string | number;
  paid_amount: string | number;
  created_at: string;
};

type Diesel = {
  id: string;
  vehicle_number: string;
  driver_name: string;
  litres: string | number;
  created_at: string;
};

type SpareUsage = {
  id: string;
  item_name: string;
  unit: string;
  used_quantity: string | number;
  reason: string;
  created_at: string;
};

type Expense = {
  id: string;
  expense_name: string;
  category: string;
  amount: string | number;
  created_at: string;
};
function toTelugu(value: string | null | undefined) {
  if (!value) return "-";

  const text = value.trim();

  const map: Record<string, string> = {
    "Ravi Traders": "రవి ట్రేడర్స్",
    "Ravi Traders ": "రవి ట్రేడర్స్",

    "Bearing": "బేరింగ్",
    "Crusher": "క్రషర్",

    "Electricity": "విద్యుత్",
    "Labour": "కార్మికులు",
    "Labor": "కార్మికులు",

    "Diesel": "డీజిల్",

    "Crusher Machine": "క్రషర్ మెషిన్",
    "Jaw Crusher": "జా క్రషర్",
    "Cone Crusher": "కోన్ క్రషర్",
    "Screen": "స్క్రీన్",
    "Vibrating Screen": "వైబ్రేటింగ్ స్క్రీన్",

    "Maintenance": "మెయింటెనెన్స్",
    "Repair": "రిపేర్",
    "Transport": "రవాణా",
    "Loading": "లోడింగ్",
    "Unloading": "అన్‌లోడింగ్",

    "Driver": "డ్రైవర్",
    "Operator": "ఆపరేటర్",
    "Worker": "కార్మికుడు",
  };

  return map[text] || text;
}
function normalizeMaterial(material: string) {
  return material
    .trim()
    .replace(/\s+/g, "")
    .toUpperCase()
    .replace(/(\d+)(MM)/, "$1 MM");
}

function formatAmount(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

function getTodayRange() {
  const now = new Date();

  const start = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0
  );

  const end = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  );

  return {
    start: start.toISOString(),
    end: end.toISOString(),
  };
}

function formatToday() {
  return new Date().toLocaleDateString("te-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function DailyReport() {
  const [productions, setProductions] = useState<Production[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [diesel, setDiesel] = useState<Diesel[]>([]);
  const [spareUsage, setSpareUsage] = useState<SpareUsage[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    loadDailyReport();
  }, []);

  async function loadDailyReport() {
    setLoading(true);
    setErrorMessage("");

    const { start, end } = getTodayRange();

    try {
      const [
        productionResult,
        salesResult,
        dieselResult,
        spareResult,
        expenseResult,
      ] = await Promise.all([
        supabase
          .from("production_records")
          .select("*")
          .gte("created_at", start)
          .lte("created_at", end)
          .order("created_at", { ascending: true }),

        supabase
          .from("sales_records")
          .select("*")
          .gte("created_at", start)
          .lte("created_at", end)
          .order("created_at", { ascending: true }),

        supabase
          .from("diesel_records")
          .select("*")
          .gte("created_at", start)
          .lte("created_at", end)
          .order("created_at", { ascending: true }),

        supabase
          .from("spare_usage")
          .select("*")
          .gte("created_at", start)
          .lte("created_at", end)
          .order("created_at", { ascending: true }),

        supabase
          .from("expense_records")
          .select("*")
          .gte("created_at", start)
          .lte("created_at", end)
          .order("created_at", { ascending: true }),
      ]);

      if (productionResult.error) {
        throw productionResult.error;
      }

      if (salesResult.error) {
        throw salesResult.error;
      }

      if (dieselResult.error) {
        throw dieselResult.error;
      }

      if (spareResult.error) {
        throw spareResult.error;
      }

      if (expenseResult.error) {
        throw expenseResult.error;
      }

      setProductions(productionResult.data || []);
      setSales(salesResult.data || []);
      setDiesel(dieselResult.data || []);
      setSpareUsage(spareResult.data || []);
      setExpenses(expenseResult.data || []);
    } catch (error: any) {
      console.error("DAILY REPORT ERROR:", error);

      setErrorMessage(
        error?.message || "Daily report data load కాలేదు"
      );
    } finally {
      setLoading(false);
    }
  }

  const totalProduction = productions.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  const totalSales = sales.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  const totalPaid = sales.reduce(
    (sum, item) => sum + Number(item.paid_amount || 0),
    0
  );

  const totalPending = sales.reduce(
    (sum, item) =>
      sum +
      Math.max(
        Number(item.amount || 0) -
          Number(item.paid_amount || 0),
        0
      ),
    0
  );

  const totalDiesel = diesel.reduce(
    (sum, item) => sum + Number(item.litres || 0),
    0
  );

  const totalExpenses = expenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  const estimatedProfit = totalPaid - totalExpenses;

  return (
    <div className="mx-auto max-w-6xl p-6">

      <div className="rounded-2xl bg-white p-8 shadow-xl">

        {/* HEADER */}

        <div className="border-b-4 border-orange-500 pb-6">

          <div className="flex items-center justify-between">

            <div>

              <h1 className="text-3xl font-extrabold">
                CRUSHEROS
              </h1>

              <p className="mt-1 text-sm text-zinc-500">
                క్రషర్ వ్యాపార నిర్వహణ వ్యవస్థ
              </p>

            </div>

            <div className="text-right">

              <h2 className="text-2xl font-bold">
                రోజువారీ వ్యాపార నివేదిక
              </h2>

              <p className="mt-1 text-sm text-zinc-500">
                తేదీ: {formatToday()}
              </p>

            </div>

          </div>

        </div>

        {/* LOADING */}

        {loading && (
          <div className="mt-8 rounded-xl bg-orange-50 p-5 text-center">

            <p className="font-semibold">
              ఈరోజు రిపోర్ట్ డేటా లోడ్ అవుతోంది...
            </p>

          </div>
        )}

        {/* ERROR */}

        {!loading && errorMessage && (
          <div className="mt-8 rounded-xl bg-red-50 p-5 text-red-700">

            <p className="font-bold">
              Report load కాలేదు
            </p>

            <p className="mt-1 text-sm">
              {errorMessage}
            </p>

            <button
              onClick={loadDailyReport}
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-white"
            >
              Retry
            </button>

          </div>
        )}

        {!loading && !errorMessage && (

          <>

            {/* 1. PRODUCTION */}

            <section className="mt-8">

              <h2 className="mb-4 border-b pb-3 text-xl font-bold">
                🏭 1. ఈరోజు ఉత్పత్తి
              </h2>

              <table className="w-full border-collapse">

                <thead>

                  <tr className="bg-zinc-900 text-white">

                    <th className="p-3 text-left">
                      మెటీరియల్
                    </th>

                    <th className="p-3 text-right">
                      పరిమాణం
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {productions.length === 0 ? (

                    <tr>
                      <td
                        colSpan={2}
                        className="p-5 text-center text-zinc-500"
                      >
                        ఈరోజు ఉత్పత్తి నమోదు లేదు
                      </td>
                    </tr>

                  ) : (

                    productions.map((item) => (

                      <tr
                        key={item.id}
                        className="border-b"
                      >

                        <td className="p-3">
                          {normalizeMaterial(item.material)}
                        </td>

                        <td className="p-3 text-right">
                          {Number(item.quantity)} టన్నులు
                        </td>

                      </tr>

                    ))

                  )}

                  <tr className="bg-zinc-50 font-bold">

                    <td className="p-3">
                      మొత్తం ఉత్పత్తి
                    </td>

                    <td className="p-3 text-right">
                      {totalProduction} టన్నులు
                    </td>

                  </tr>

                </tbody>

              </table>

            </section>

            {/* 2. CUSTOMER SALES */}

            <section className="mt-8">

              <h2 className="mb-4 border-b pb-3 text-xl font-bold">
                👥 2. కస్టమర్ అమ్మకాలు
              </h2>

              <div className="overflow-x-auto">

                <table className="w-full min-w-[900px] border-collapse">

                  <thead>

                    <tr className="bg-zinc-900 text-white">

                      <th className="p-3 text-left">
                        కస్టమర్ పేరు
                      </th>

                      <th className="p-3 text-left">
                        ఫోన్
                      </th>

                      <th className="p-3 text-left">
                        మెటీరియల్
                      </th>

                      <th className="p-3 text-right">
                        టన్నులు
                      </th>

                      <th className="p-3 text-right">
                        మొత్తం
                      </th>

                      <th className="p-3 text-right">
                        చెల్లించినది
                      </th>

                      <th className="p-3 text-right">
                        బాకీ
                      </th>

                    </tr>

                  </thead>

                  <tbody>

                    {sales.length === 0 ? (

                      <tr>

                        <td
                          colSpan={7}
                          className="p-5 text-center text-zinc-500"
                        >
                          ఈరోజు అమ్మకాలు నమోదు కాలేదు
                        </td>

                      </tr>

                    ) : (

                      sales.map((item) => {

                        const amount =
                          Number(item.amount || 0);

                        const paid =
                          Number(item.paid_amount || 0);

                        const pending =
                          Math.max(amount - paid, 0);

                        return (

                          <tr
                            key={item.id}
                            className="border-b"
                          >

                            <td className="p-3">
                              {toTelugu(item.customer_name)}
                            </td>
                            <td className="p-3">
                              {item.customer_phone || "-"}
                            </td>

                            <td className="p-3">
                              {normalizeMaterial(item.material)}
                            </td>

                            <td className="p-3 text-right">
                              {Number(item.quantity || 0)}
                            </td>

                            <td className="p-3 text-right">
                              {formatAmount(amount)}
                            </td>

                            <td className="p-3 text-right text-green-600">
                              {formatAmount(paid)}
                            </td>

                            <td className="p-3 text-right text-red-600">
                              {formatAmount(pending)}
                            </td>

                          </tr>

                        );

                      })

                    )}

                    <tr className="bg-zinc-50 font-bold">

                      <td
                        colSpan={3}
                        className="p-3"
                      >
                        మొత్తం
                      </td>

                      <td className="p-3 text-right">
                        {sales.reduce(
                          (sum, item) =>
                            sum +
                            Number(item.quantity || 0),
                          0
                        )}
                      </td>

                      <td className="p-3 text-right">
                        {formatAmount(totalSales)}
                      </td>

                      <td className="p-3 text-right text-green-600">
                        {formatAmount(totalPaid)}
                      </td>

                      <td className="p-3 text-right text-red-600">
                        {formatAmount(totalPending)}
                      </td>

                    </tr>

                  </tbody>

                </table>

              </div>

            </section>

            {/* 3. DIESEL */}

            <section className="mt-8">

              <h2 className="mb-4 border-b pb-3 text-xl font-bold">
                ⛽ 3. డీజిల్ వినియోగం
              </h2>

              <table className="w-full border-collapse">

                <thead>

                  <tr className="bg-zinc-900 text-white">

                    <th className="p-3 text-left">
                      వాహనం
                    </th>

                    <th className="p-3 text-left">
                      డ్రైవర్
                    </th>

                    <th className="p-3 text-right">
                      లీటర్లు
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {diesel.length === 0 ? (

                    <tr>

                      <td
                        colSpan={3}
                        className="p-5 text-center text-zinc-500"
                      >
                        ఈరోజు డీజిల్ నమోదు లేదు
                      </td>

                    </tr>

                  ) : (

                    diesel.map((item) => (

                      <tr
                        key={item.id}
                        className="border-b"
                      >

                        <td className="p-3">
                          {item.vehicle_number}
                        </td>

                        <td className="p-3">
                          {toTelugu(item.driver_name)}
                        </td>

                        <td className="p-3 text-right">
                          {Number(item.litres || 0)} లీటర్లు
                        </td>

                      </tr>

                    ))

                  )}

                  <tr className="bg-zinc-50 font-bold">

                    <td
                      colSpan={2}
                      className="p-3"
                    >
                      మొత్తం డీజిల్
                    </td>

                    <td className="p-3 text-right">
                      {totalDiesel} లీటర్లు
                    </td>

                  </tr>

                </tbody>

              </table>

            </section>

            {/* 4. SPARE USAGE */}

            <section className="mt-8">

              <h2 className="mb-4 border-b pb-3 text-xl font-bold">
                🔧 4. స్పేర్ వినియోగం
              </h2>

              <table className="w-full border-collapse">

                <thead>

                  <tr className="bg-zinc-900 text-white">

                    <th className="p-3 text-left">
                      వస్తువు పేరు
                    </th>

                    <th className="p-3 text-left">
                      సైజు
                    </th>

                    <th className="p-3 text-right">
                      పరిమాణం
                    </th>

                    <th className="p-3 text-left">
                      యంత్రం / ఉపయోగం
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {spareUsage.length === 0 ? (

                    <tr>

                      <td
                        colSpan={4}
                        className="p-5 text-center text-zinc-500"
                      >
                        ఈరోజు స్పేర్ వినియోగం లేదు
                      </td>

                    </tr>

                  ) : (

                    spareUsage.map((item) => (

                      <tr
                        key={item.id}
                        className="border-b"
                      >

                        <td className="p-3">
                          {toTelugu(item.item_name)}
                        </td>

                        <td className="p-3">
                          {item.unit || "-"}
                        </td>

                        <td className="p-3 text-right">
                          {Number(item.used_quantity || 0)}
                        </td>

                        <td className="p-3">
                          {toTelugu(item.reason)}
                        </td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            </section>

            {/* 5. EXPENSES */}

            <section className="mt-8">

              <h2 className="mb-4 border-b pb-3 text-xl font-bold">
                💸 5. ఖర్చులు
              </h2>

              <table className="w-full border-collapse">

                <thead>

                  <tr className="bg-zinc-900 text-white">

                    <th className="p-3 text-left">
                      ఖర్చు వివరాలు
                    </th>

                    <th className="p-3 text-left">
                      వర్గం
                    </th>

                    <th className="p-3 text-right">
                      మొత్తం
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {expenses.length === 0 ? (

                    <tr>

                      <td
                        colSpan={3}
                        className="p-5 text-center text-zinc-500"
                      >
                        ఈరోజు ఖర్చులు నమోదు కాలేదు
                      </td>

                    </tr>

                  ) : (

                    expenses.map((item) => (

                      <tr
                        key={item.id}
                        className="border-b"
                      >

                        <td className="p-3">
                          {toTelugu(item.expense_name)}
                        </td>

                        <td className="p-3">
                          {toTelugu(item.category)}
                        </td>

                        <td className="p-3 text-right">
                          {formatAmount(
                            Number(item.amount || 0)
                          )}
                        </td>

                      </tr>

                    ))

                  )}

                  <tr className="bg-zinc-50 font-bold">

                    <td
                      colSpan={2}
                      className="p-3"
                    >
                      మొత్తం ఖర్చులు
                    </td>

                    <td className="p-3 text-right">
                      {formatAmount(totalExpenses)}
                    </td>

                  </tr>

                </tbody>

              </table>

            </section>

            {/* 6. PRODUCTION HISTORY */}

            <section className="mt-8">

              <h2 className="mb-4 border-b pb-3 text-xl font-bold">
                🏭 6. ఉత్పత్తి చరిత్ర
              </h2>

              <table className="w-full border-collapse">

                <thead>

                  <tr className="bg-zinc-900 text-white">

                    <th className="p-3 text-left">
                      మెటీరియల్
                    </th>

                    <th className="p-3 text-right">
                      టన్నులు
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {productions.length === 0 ? (

                    <tr>

                      <td
                        colSpan={2}
                        className="p-5 text-center text-zinc-500"
                      >
                        ఈరోజు ఉత్పత్తి చరిత్ర లేదు
                      </td>

                    </tr>

                  ) : (

                    productions.map((item) => (

                      <tr
                        key={item.id}
                        className="border-b"
                      >

                        <td className="p-3">
                          {normalizeMaterial(item.material)}
                        </td>

                        <td className="p-3 text-right">
                          {Number(item.quantity || 0)} టన్నులు
                        </td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            </section>

            {/* 7. SUMMARY */}

            <section className="mt-8">

              <h2 className="mb-4 border-b pb-3 text-xl font-bold">
                📈 7. రోజువారీ సారాంశం
              </h2>

              <div className="overflow-hidden rounded-xl border">

                <SummaryRow
                  label="మొత్తం అమ్మకాలు"
                  value={formatAmount(totalSales)}
                />

                <SummaryRow
                  label="చెల్లించిన మొత్తం"
                  value={formatAmount(totalPaid)}
                />

                <SummaryRow
                  label="రావాల్సిన బాకీ"
                  value={formatAmount(totalPending)}
                  danger
                />

                <SummaryRow
                  label="మొత్తం ఖర్చులు"
                  value={formatAmount(totalExpenses)}
                />

                <SummaryRow
                  label="ఈరోజు ఉత్పత్తి"
                  value={`${totalProduction} టన్నులు`}
                />

                <SummaryRow
                  label="డీజిల్ వినియోగం"
                  value={`${totalDiesel} లీటర్లు`}
                />

                <div className="flex justify-between bg-orange-50 px-5 py-5">

                  <span className="font-bold">
                    అంచనా లాభం
                  </span>

                  <span className="text-xl font-extrabold text-orange-600">
                    {formatAmount(estimatedProfit)}
                  </span>

                </div>

              </div>

            </section>

          </>

        )}

        {/* FOOTER */}

        <div className="mt-10 border-t pt-6 text-center">

          <div className="font-bold">
            CRUSHEROS
          </div>

          <div className="mt-1 text-sm text-zinc-500">
            మీ క్రషర్ వ్యాపార నిర్వహణ వ్యవస్థ
          </div>

          <div className="mt-3 text-xs text-zinc-400">
            ఈ నివేదిక CrusherOS ద్వారా రూపొందించబడింది
          </div>

        </div>

      </div>

    </div>
  );
}

function SummaryRow({
  label,
  value,
  danger = false,
}: {
  label: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <div className="flex items-center justify-between border-b px-5 py-4">

      <span className="text-sm font-medium text-zinc-600">
        {label}
      </span>

      <span
        className={
          danger
            ? "font-bold text-red-600"
            : "font-bold text-zinc-900"
        }
      >
        {value}
      </span>

    </div>
  );
}

export default DailyReport;
