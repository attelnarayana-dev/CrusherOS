import { useEffect, useRef, useState } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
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
  litres: number;
  rate: number;
  total_amount: number;
  created_at: string;
};

type SpareUsage = {
  id: string;
  item_name: string;
  unit: string;
  used_quantity: string | number;
  reason: string;
  created_at: string;

  spare_items?: {
    size: string;
  };
};

type Expense = {
  id: string;
  expense_name: string;
  category: string;
  amount: string | number;
  created_at: string;
};
function toTelugu(
  value: string | null | undefined,
  translations: Record<string, string>,
) {
  if (!value) return "-";

  const text = value.trim();

  if (!text) return "-";

  return translations[text] || text;
}

function normalizeMaterial(material: string) {
  return material
    .trim()
    .replace(/\s+/g, "")
    .toUpperCase()
    .replace(/(\d+)(MM)/, "$1 MM");
}

function groupProductions(records: Production[]) {
  const normalized = records.map((item) => ({
    ...item,

    material: normalizeMaterial(item.material),
  }));

  return Object.values(
    normalized.reduce<Record<string, Production>>(
      (acc, item) => {
        const key = item.material;

        if (!acc[key]) {
          acc[key] = {
            ...item,

            quantity: 0,
          };
        }

        acc[key].quantity =
          Number(acc[key].quantity || 0) + Number(item.quantity || 0);

        return acc;
      },

      {},
    ),
  );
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
    0,
  );

  const end = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999,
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
  const reportRef = useRef<HTMLDivElement>(null);

  const [productions, setProductions] = useState<Production[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [diesel, setDiesel] = useState<Diesel[]>([]);
  const [spareUsage, setSpareUsage] = useState<SpareUsage[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  const [translations, setTranslations] = useState<Record<string, string>>({});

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
          .select(
            `
    *,
    spare_items(
      size
    )
  `,
          )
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

      const productionData = groupProductions(productionResult.data || []);
      const salesData = salesResult.data || [];
      const dieselData = dieselResult.data || [];
      const spareData = spareResult.data || [];
      const expenseData = expenseResult.data || [];

      setProductions(productionData);
      setSales(salesData);
      setDiesel(dieselData);
      setSpareUsage(spareData);
      setExpenses(expenseData);

      // Collect only text fields that should appear in Telugu.
      const texts = new Set<string>();

      salesData.forEach((item) => {
        if (item.customer_name?.trim()) {
          texts.add(item.customer_name.trim());
        }
      });

      dieselData.forEach((item) => {
        if (item.driver_name?.trim()) {
          texts.add(item.driver_name.trim());
        }
      });

      spareData.forEach((item) => {
        if (item.item_name?.trim()) {
          texts.add(item.item_name.trim());
        }

        if (item.reason?.trim()) {
          texts.add(item.reason.trim());
        }
      });

      expenseData.forEach((item) => {
        if (item.expense_name?.trim()) {
          texts.add(item.expense_name.trim());
        }

        if (item.category?.trim()) {
          texts.add(item.category.trim());
        }
      });

      const translationEntries = await Promise.all(
        Array.from(texts).map(async (text) => {
          try {
            const { data, error } = await supabase.functions.invoke(
              "transliterate-telugu",
              {
                body: { text },
              },
            );

            if (error) {
              console.error("TELUGU TRANSLITERATION ERROR:", text, error);

              return [text, text] as const;
            }

            return [text, data?.telugu || text] as const;
          } catch (translationError) {
            console.error(
              "TELUGU TRANSLITERATION FAILED:",
              text,
              translationError,
            );

            return [text, text] as const;
          }
        }),
      );

      setTranslations(Object.fromEntries(translationEntries));
    } catch (error: any) {
      console.error("DAILY REPORT ERROR:", error);

      setErrorMessage(error?.message || "Daily report data load కాలేదు");
    } finally {
      setLoading(false);
    }
  }

  async function downloadReport() {
    try {
      const today = new Date();
      const dateFile = today.toISOString().slice(0, 10);
      const dateLabel = today.toLocaleDateString("te-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

      const money = (value: number) => `₹${value.toLocaleString("en-IN")}`;

      const report = document.createElement("div");

      report.style.position = "fixed";
      report.style.left = "-100000px";
      report.style.top = "0";
      report.style.width = "794px";
      report.style.background = "#ffffff";
      report.style.color = "#172033";
      report.style.padding = "38px";
      report.style.boxSizing = "border-box";
      report.style.fontFamily = "Arial, Noto Sans, sans-serif";

      const productionRows =
        productions.length > 0
          ? productions
              .map(
                (item) => `
                <tr>
                  <td>${normalizeMaterial(item.material)}</td>
                  <td class="right">${Number(item.quantity || 0)} టన్నులు</td>
                </tr>
              `,
              )
              .join("")
          : `
            <tr>
              <td colspan="2" class="empty">
                ఈరోజు ఉత్పత్తి నమోదు లేదు
              </td>
            </tr>
          `;

      const salesRows =
        sales.length > 0
          ? sales
              .map((item) => {
                const amount = Number(item.amount || 0);
                const paid = Number(item.paid_amount || 0);
                const pending = Math.max(amount - paid, 0);

                return `
                  <tr>
                    <td>${toTelugu(item.customer_name, translations)}</td>

                    <td>${item.customer_phone || "-"}</td>

                    <td>${normalizeMaterial(item.material)}</td>

                    <td class="right">
                      ${Number(item.quantity || 0)}
                    </td>

                    <td class="right">
                      ${money(amount)}
                    </td>

                    <td class="right green">
                      ${money(paid)}
                    </td>

                    <td class="right red">
                      ${money(pending)}
                    </td>
                  </tr>
                `;
              })
              .join("")
          : `
            <tr>
              <td colspan="7" class="empty">
                ఈరోజు అమ్మకాలు నమోదు కాలేదు
              </td>
            </tr>
          `;

      const dieselRows =
        diesel.length > 0
          ? diesel
              .map(
                (item) => `
                <tr>
                  <td>
                    ${item.vehicle_number || "-"}
                  </td>

                  <td>
                    ${toTelugu(item.driver_name, translations)}
                  </td>

                  <td class="right">
                    ${Number(item.litres || 0)} L
                  </td>

                  <td class="right">
                    ₹${Number(item.rate || 0)}
                  </td>

                  <td class="right">
                    ₹${Number(item.total_amount || 0)}
                  </td>

                </tr>
              `,
              )
              .join("")
          : `
            <tr>
              <td colspan="5" class="empty">
                ఈరోజు డీజిల్ నమోదు లేదు
              </td>
            </tr>
          `;

      const spareRows =
        spareUsage.length > 0
          ? spareUsage
              .map(
                (item) => `
                <tr>
                  <td>
                    ${toTelugu(item.item_name, translations)}
                  </td>

                  <td>
                    ${item.spare_items?.size || "-"}
                  </td>

                  <td class="right">
                    ${Number(item.used_quantity || 0)}
                  </td>

                  <td>
                    ${toTelugu(item.reason, translations)}
                  </td>

                </tr>
              `,
              )
              .join("")
          : `
            <tr>
              <td colspan="4" class="empty">
                ఈరోజు స్పేర్ వినియోగం లేదు
              </td>
            </tr>
          `;

      const expenseRows =
        expenses.length > 0
          ? expenses
              .map(
                (item) => `
      <tr>
        <td>${toTelugu(item.expense_name, translations)}</td>
        <td>${toTelugu(item.category, translations)}</td>
        <td class="right">${money(Number(item.amount || 0))}</td>
      </tr>
    `,
              )
              .join("")
          : `
      <tr>
        <td colspan="3" class="empty">
          ఈరోజు ఖర్చులు నమోదు కాలేదు
        </td>
      </tr>
    `;
      diesel.length > 0
        ? diesel
            .map(
              (item) => `
          <tr>
            <td>${item.vehicle_number || "-"}</td>

            <td>
              ${toTelugu(item.driver_name, translations)}
            </td>

            <td class="right">
              ${Number(item.litres || 0)} L
            </td>

            <td class="right">
              ₹${Number(item.rate || 0)}
            </td>

            <td class="right">
              ₹${Number(item.total_amount || 0)}
            </td>

          </tr>
        `,
            )
            .join("")
        : `
      <tr>
        <td colspan="5" class="empty">
          ఈరోజు డీజిల్ నమోదు లేదు
        </td>
      </tr>
    `;

      const salesQuantity = sales.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0,
      );

      report.innerHTML = `
        <div class="paper">

          <div class="header">

            <div>
              <div class="brand">
                CRUSHEROS
              </div>

              <div class="brand-sub">
                క్రషర్ వ్యాపార నివేదిక
              </div>
            </div>

            <div class="header-right">

              <div class="report-title">
                DAILY BUSINESS REPORT
              </div>

              <div class="report-telugu">
                రోజువారీ వ్యాపార నివేదిక
              </div>

              <div class="date">
                తేదీ: ${dateLabel}
              </div>

            </div>

          </div>


          <div class="overview-title">
            TODAY'S OVERVIEW
          </div>

          <div class="cards">

            <div class="card">
              <div class="card-label">
                PRODUCTION
              </div>
              <div class="card-value">
                ${totalProduction} T
              </div>
            </div>

            <div class="card">
              <div class="card-label">
                SALES
              </div>
              <div class="card-value">
                ${money(totalSales)}
              </div>
            </div>

            <div class="card">
              <div class="card-label">
                EXPENSES
              </div>
              <div class="card-value">
                ${money(totalExpenses)}
              </div>
            </div>

            <div class="card profit-card">
              <div class="card-label">
                EST. PROFIT
              </div>
              <div class="card-value profit">
                ${money(estimatedProfit)}
              </div>
            </div>

          </div>


          <div class="section">

            <div class="section-title">
              <span>01</span>
              🏭 ఈరోజు ఉత్పత్తి
            </div>

            <table>
              <thead>
                <tr>
                  <th>మెటీరియల్</th>
                  <th class="right">పరిమాణం</th>
                </tr>
              </thead>

              <tbody>

                ${productionRows}

                <tr class="total">
                  <td>
                    మొత్తం ఉత్పత్తి
                  </td>

                  <td class="right">
                    ${totalProduction} టన్నులు
                  </td>
                </tr>

              </tbody>
            </table>

          </div>


          <div class="section">

            <div class="section-title">
              <span>02</span>
              👥 కస్టమర్ అమ్మకాలు
            </div>

            <table>

              <thead>
                <tr>
                  <th style="width:18%">
కస్టమర్ పేరు
</th>
                  <th style="width:14%">
ఫోన్
</th>
                  <th style="width:18%">
మెటీరియల్
</th>
                  <th style="width:10%" class="right">
టన్నులు
</th>
                  <th style="width:13%" class="right">
మొత్తం
</th>

<th style="width:13%" class="right">
చెల్లించినది
</th>

<th style="width:14%" class="right">
బాకీ
</th>
                  
                </tr>
              </thead>

              <tbody>

                ${salesRows}

                <tr class="total">

                  <td colspan=3">
                    మొత్తం
                  </td>

                  <td class="right">
                    ${salesQuantity}
                  </td>

                  <td class="right">
                    ${money(totalSales)}
                  </td>

                  <td class="right green">
                    ${money(totalPaid)}
                  </td>

                  <td class="right red">
                    ${money(totalPending)}
                  </td>

                </tr>

              </tbody>

            </table>

          </div>


          <div class="section">

<div class="section-title">
<span>03</span>
⛽ డీజిల్ వినియోగం
</div>

<table>

<thead>
<tr>
<th>వాహనం</th>
<th>డ్రైవర్</th>
<th class="right">లీటర్లు</th>
<th class="right">Rate</th>
<th class="right">Amount</th>
</tr>
</thead>

<tbody>

${dieselRows}

<tr class="total">

<td colspan="2">
మొత్తం డీజిల్
</td>

<td class="right">
${totalDiesel} L
</td>

<td></td>

<td class="right">
${money(totalDieselCost)}
</td>

</tr>

</tbody>

</table>

</div>


          <div class="section">

            <div class="section-title">
              <span>04</span>
              🔧 స్పేర్ వినియోగం
            </div>

            <table>

              <thead>
                <tr>
                  <th>వస్తువు పేరు</th>
                  <th>సైజు</th>
                  <th class="right">పరిమాణం</th>
                  <th>యంత్రం / ఉపయోగం</th>
                </tr>
              </thead>

              <tbody>
                ${spareRows}
              </tbody>

            </table>

          </div>


          <div class="section">

            <div class="section-title">
              <span>05</span>
              💸 ఖర్చులు
            </div>

            <table>

              <thead>
                <tr>
                  <th>ఖర్చు వివరాలు</th>
                  <th>వర్గం</th>
                  <th class="right">మొత్తం</th>
                </tr>
              </thead>

              <tbody>

                ${expenseRows}

                <tr class="total">

                  <td colspan="2">
                    మొత్తం ఖర్చులు
                  </td>

                  <td class="right">
                    ${money(totalExpenses)}
                  </td>

                </tr>

              </tbody>

            </table>

          </div>


          <div class="section">

            <div class="section-title">
              <span>06</span>
              📈 రోజువారీ సారాంశం
            </div>

            <div class="summary">

  <div>
    <span>ఈరోజు ఉత్పత్తి</span>
    <strong>
      ${totalProduction} టన్నులు
    </strong>
  </div>


  <div>
    <span>మొత్తం అమ్మకాలు</span>
    <strong>
      ${money(totalSales)}
    </strong>
  </div>


  <div>
    <span>చెల్లించిన మొత్తం</span>
    <strong>
      ${money(totalPaid)}
    </strong>
  </div>


  <div>
    <span>రావాల్సిన బాకీ</span>
    <strong>
      ${money(totalPending)}
    </strong>
  </div>


  <div>
    <span>డీజిల్ వినియోగం</span>
    <strong>
      ${totalDiesel} లీటర్లు
    </strong>
  </div>


  <div>
    <span>డీజిల్ ఖర్చు</span>
    <strong>
      ${money(totalDieselCost)}
    </strong>
  </div>


  <div>
    <span>ఖర్చులు</span>
    <strong>
      ${money(totalExpenses)}
    </strong>
  </div>

</div>

            </div>

            <div class="profit-box">
              <span>
                అంచనా నికర లాభం
              </span>

              <strong>
                ${money(estimatedProfit)}
              </strong>

            </div>

          </div>


          <div class="footer">

            <strong>
              CRUSHEROS
            </strong>

            <div>
              మీ క్రషర్ వ్యాపార నివేదిక
            </div>

            <div>
              This is a computer-generated daily business report.
            </div>

          </div>

        </div>
      `;

      const style = document.createElement("style");

      style.textContent = `

        * {
          box-sizing: border-box;
        }

        .paper {
          width: 100%;
          background: #ffffff;
          color: #172033;
        }

        .header {
          display: flex;
          justify-content: space-between;
          padding: 26px 28px 20px;
          border-bottom: 4px solid #f97316;
        }

        .brand {
          font-size: 30px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .brand-sub {
          margin-top: 4px;
          color: #667085;
          font-size: 11px;
        }

        .header-right {
          text-align: right;
        }

        .report-title {
          font-size: 19px;
          font-weight: 800;
        }

        .report-telugu {
          color: #667085;
          font-size: 11px;
          margin-top: 3px;
        }

        .date {
          color: #667085;
          font-size: 10px;
          margin-top: 5px;
        }

        .overview-title {
          font-size: 13px;
          font-weight: 800;
          margin: 20px 0 10px;
        }

        .cards {
          display: flex;
          gap: 8px;
        }

        .card {
          flex: 1;
          border: 1px solid #dfe3ea;
          background: #f8fafc;
          padding: 11px;
        }

        .profit-card {
          background: #fff7ed;
          border-color: #fed7aa;
        }

        .card-label {
          font-size: 8px;
          font-weight: 700;
          color: #667085;
        }

        .card-value {
          font-size: 16px;
          font-weight: 800;
          margin-top: 4px;
        }

        .profit {
          color: #ea580c;
        }

        .section {
          margin-top: 18px;
          break-inside: avoid;
          page-break-inside: avoid;
        }

        table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

th {
  border: 1px solid #dfe3ea;
  padding: 5px;
  background: #172033;
  color: white;
  word-break: break-word;
}

td {
  border: 1px solid #dfe3ea;
  padding: 5px;
  word-break: break-word;
}

        .section-title {
          font-size: 12px;
          font-weight: 800;
          padding-bottom: 6px;
          border-bottom: 2px solid #f97316;
          margin-bottom: 7px;
        }

        .section-title span {
          background: #f97316;
          color: #ffffff;
          padding: 2px 5px;
          border-radius: 3px;
          margin-right: 6px;
          font-size: 8px;
        }

        table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 9px;
}

        th {
          background: #172033;
          color: #ffffff;
          padding: 7px;
          text-align: left;
        }

        td {
          border-bottom: 1px solid #e7eaf0;
          padding: 7px;
          color: #344054;
        }

        tr:nth-child(even) td {
          background: #fafbfc;
        }

        .right {
          text-align: right;
        }

        .total td {
          background: #f3f5f7 !important;
          font-weight: 800;
          color: #172033;
        }

        .green {
          color: #15803d !important;
          font-weight: 700;
        }

        .red {
          color: #dc2626 !important;
          font-weight: 700;
        }

        .empty {
          text-align: center;
          color: #98a2b3;
          padding: 12px;
        }

        .summary {
          border: 1px solid #dfe3ea;
        }

        .summary div {
          display: flex;
          justify-content: space-between;
          padding: 8px 14px;
          border-bottom: 1px solid #edf0f3;
          font-size: 10px;
        }

        .summary strong {
          color: #172033;
        }

        .profit-box {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px;
          background: #fff7ed;
          border: 1px solid #fed7aa;
          border-top: 0;
          font-size: 12px;
          font-weight: 800;
        }

        .profit-box strong {
          color: #ea580c;
          font-size: 18px;
        }

        .footer {
          text-align: center;
          margin-top: 22px;
          padding-top: 16px;
          border-top: 1px solid #dfe3ea;
          color: #667085;
          font-size: 8px;
          line-height: 1.7;
        }

        .footer strong {
          color: #172033;
          font-size: 11px;
        }
      `;

      report.appendChild(style);
      document.body.appendChild(report);

      const canvas = await html2canvas(report, {
        scale: 2,
        backgroundColor: "#ffffff",
        logging: false,
        useCORS: false,
      });

      document.body.removeChild(report);

      const pdf = new jsPDF("p", "mm", "a4");

      const pageWidth = pdf.internal.pageSize.getWidth();

      const pageHeight = pdf.internal.pageSize.getHeight();

      const margin = 8;

      const imgWidth = pageWidth - margin * 2;

      const usableHeight = pageHeight - margin * 2;

      /*
       * Clean page slicing:
       * Each PDF page gets its own canvas slice.
       * This prevents the last line of page 1
       * from appearing again at the top of page 2.
       */

      const pagePixelHeight = Math.floor(
        (usableHeight * canvas.width) / imgWidth,
      );

      let sourceY = 0;
      let pageNumber = 0;

      while (sourceY < canvas.height) {
        const sliceHeight = Math.min(pagePixelHeight, canvas.height - sourceY);

        const pageCanvas = document.createElement("canvas");

        pageCanvas.width = canvas.width;
        pageCanvas.height = sliceHeight;

        const pageContext = pageCanvas.getContext("2d");

        if (!pageContext) {
          throw new Error("PDF page canvas could not be created");
        }

        pageContext.fillStyle = "#ffffff";

        pageContext.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

        pageContext.drawImage(
          canvas,
          0,
          sourceY,
          canvas.width,
          sliceHeight,
          0,
          0,
          canvas.width,
          sliceHeight,
        );

        const pageImage = pageCanvas.toDataURL("image/png");

        if (pageNumber > 0) {
          pdf.addPage();
        }

        const renderedHeight = (sliceHeight * imgWidth) / canvas.width;

        pdf.addImage(
          pageImage,
          "PNG",
          margin,
          margin,
          imgWidth,
          renderedHeight,
        );

        sourceY += sliceHeight;
        pageNumber++;
      }

      pdf.save(`CrusherOS-Corporate-Daily-Report-${dateFile}.pdf`);
    } catch (error) {
      console.error("PDF DOWNLOAD ERROR:", error);

      alert("రిపోర్ట్ డౌన్‌లోడ్ కాలేదు");
    }
  }

  const totalProduction = productions.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0,
  );

  const totalSales = sales.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );

  const totalPaid = sales.reduce(
    (sum, item) => sum + Number(item.paid_amount || 0),
    0,
  );

  const totalPending = sales.reduce(
    (sum, item) =>
      sum +
      Math.max(Number(item.amount || 0) - Number(item.paid_amount || 0), 0),
    0,
  );

  const totalDiesel = diesel.reduce(
    (sum, item) => sum + Number(item.litres || 0),
    0,
  );

  const totalDieselCost = diesel.reduce(
    (sum, item) => sum + Number(item.total_amount || 0),
    0,
  );

  const totalExpenses = expenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );

  const estimatedProfit = totalPaid - (totalExpenses + totalDieselCost);

  return (
    <div ref={reportRef} className="mx-auto max-w-6xl p-6">
      <div className="rounded-2xl bg-white p-8 shadow-xl">
        {/* HEADER */}

        <div className="border-b-4 border-orange-500 pb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-extrabold">CRUSHEROS</h1>

              <p className="mt-1 text-sm text-zinc-500">
                క్రషర్ వ్యాపార నిర్వహణ వ్యవస్థ
              </p>
            </div>

            <div className="text-right">
              <h2 className="text-2xl font-bold">రోజువారీ వ్యాపార నివేదిక</h2>

              <button
                onClick={downloadReport}
                className="mt-4 rounded-lg bg-orange-600 px-5 py-2.5 font-semibold text-white shadow hover:bg-orange-700"
              >
                📥 రిపోర్ట్ డౌన్‌లోడ్
              </button>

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
            <p className="font-bold">Report load కాలేదు</p>

            <p className="mt-1 text-sm">{errorMessage}</p>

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
                    <th className="p-3 text-left">మెటీరియల్</th>

                    <th className="p-3 text-right">పరిమాణం</th>
                  </tr>
                </thead>

                <tbody>
                  {productions.length === 0 ? (
                    <tr>
                      <td colSpan={2} className="p-5 text-center text-zinc-500">
                        ఈరోజు ఉత్పత్తి నమోదు లేదు
                      </td>
                    </tr>
                  ) : (
                    productions.map((item) => (
                      <tr key={item.id} className="border-b">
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
                    <td className="p-3">మొత్తం ఉత్పత్తి</td>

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
                      <th className="p-3 text-left">కస్టమర్ పేరు</th>

                      <th className="p-3 text-left">ఫోన్</th>

                      <th className="p-3 text-left">మెటీరియల్</th>

                      <th className="p-3 text-right">టన్నులు</th>

                      <th className="p-3 text-right">మొత్తం</th>

                      <th className="p-3 text-right">చెల్లించినది</th>

                      <th className="p-3 text-right">బాకీ</th>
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
                        const amount = Number(item.amount || 0);

                        const paid = Number(item.paid_amount || 0);

                        const pending = Math.max(amount - paid, 0);

                        return (
                          <tr key={item.id} className="border-b">
                            <td className="p-3">
                              {toTelugu(item.customer_name, translations)}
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
                      <td colSpan={3} className="p-3">
                        మొత్తం
                      </td>

                      <td className="p-3 text-right">
                        {sales.reduce(
                          (sum, item) => sum + Number(item.quantity || 0),
                          0,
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
                    <th className="p-3 text-left">వాహనం</th>

                    <th className="p-3 text-left">డ్రైవర్</th>

                    <th className="p-3 text-right">లీటర్లు</th>

                    <th className="p-3 text-right">Rate</th>

                    <th className="p-3 text-right">Amount</th>
                  </tr>
                </thead>

                <tbody>
                  {diesel.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="p-5 text-center text-zinc-500">
                        ఈరోజు డీజిల్ నమోదు లేదు
                      </td>
                    </tr>
                  ) : (
                    diesel.map((item) => (
                      <tr key={item.id} className="border-b">
                        <td className="p-3">{item.vehicle_number}</td>

                        <td className="p-3">
                          {toTelugu(item.driver_name, translations)}
                        </td>

                        <td className="p-3 text-right">
                          {Number(item.litres || 0)} లీటర్లు
                        </td>

                        <td className="p-3 text-right">
                          ₹{Number(item.rate || 0)}
                        </td>

                        <td className="p-3 text-right">
                          ₹{Number(item.total_amount || 0)}
                        </td>
                      </tr>
                    ))
                  )}

                  <tr className="bg-zinc-50 font-bold">
                    <td colSpan={2} className="p-3">
                      మొత్తం డీజిల్
                    </td>

                    <td className="p-3 text-right">{totalDiesel} లీటర్లు</td>

                    <td className="p-3 text-right"></td>

                    <td className="p-3 text-right">
                      ₹{totalDieselCost.toLocaleString()}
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
                    <th className="p-3 text-left">వస్తువు పేరు</th>

                    <th className="p-3 text-left">సైజు</th>

                    <th className="p-3 text-right">పరిమాణం</th>

                    <th className="p-3 text-left">యంత్రం / ఉపయోగం</th>
                  </tr>
                </thead>

                <tbody>
                  {spareUsage.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-5 text-center text-zinc-500">
                        ఈరోజు స్పేర్ వినియోగం లేదు
                      </td>
                    </tr>
                  ) : (
                    spareUsage.map((item) => (
                      <tr key={item.id} className="border-b">
                        <td className="p-3">
                          {toTelugu(item.item_name, translations)}
                        </td>

                        <td className="p-3">{item.spare_items?.size || "-"}</td>

                        <td className="p-3 text-right">
                          {Number(item.used_quantity || 0)}
                        </td>

                        <td className="p-3">
                          {toTelugu(item.reason, translations)}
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
                    <th className="p-3 text-left">ఖర్చు వివరాలు</th>

                    <th className="p-3 text-left">వర్గం</th>

                    <th className="p-3 text-right">మొత్తం</th>
                  </tr>
                </thead>

                <tbody>
                  {expenses.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="p-5 text-center text-zinc-500">
                        ఈరోజు ఖర్చులు నమోదు కాలేదు
                      </td>
                    </tr>
                  ) : (
                    expenses.map((item) => (
                      <tr key={item.id} className="border-b">
                        <td className="p-3">
                          {toTelugu(item.expense_name, translations)}
                        </td>

                        <td className="p-3">
                          {toTelugu(item.category, translations)}
                        </td>

                        <td className="p-3 text-right">
                          {formatAmount(Number(item.amount || 0))}
                        </td>
                      </tr>
                    ))
                  )}

                  <tr className="bg-zinc-50 font-bold">
                    <td colSpan={2} className="p-3">
                      మొత్తం ఖర్చులు
                    </td>

                    <td className="p-3 text-right">
                      {formatAmount(totalExpenses)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </section>

            {/* 6. SUMMARY */}

            <section className="mt-8">
              <h2 className="mb-4 border-b pb-3 text-xl font-bold">
                📈 6. రోజువారీ సారాంశం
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

                <SummaryRow
                  label="డీజిల్ ఖర్చు"
                  value={formatAmount(totalDieselCost)}
                />

                <div className="flex justify-between bg-orange-50 px-5 py-5">
                  <span className="font-bold">అంచనా లాభం</span>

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
          <div className="font-bold">CRUSHEROS</div>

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
      <span className="text-sm font-medium text-zinc-600">{label}</span>

      <span
        className={
          danger ? "font-bold text-red-600" : "font-bold text-zinc-900"
        }
      >
        {value}
      </span>
    </div>
  );
}

export default DailyReport;
