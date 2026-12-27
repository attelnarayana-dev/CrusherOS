import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

type Sale = {
  id: string;

  customer_name: string;

  customer_phone: string;

  vehicle_number: string;

  material: string;

  quantity: number;

  rate: number;

  amount: number;

  paid_amount: number;

  created_at: string;
};

function SalesHistory() {
  const [sales, setSales] = useState<Sale[]>([]);

  const [search, setSearch] = useState("");

  const [date, setDate] = useState("");

  const [paymentId, setPaymentId] = useState<string | null>(null);

  const [payment, setPayment] = useState("");

  useEffect(() => {
    loadSales();
  }, []);

  async function loadSales() {
    const { data, error } = await supabase

      .from("sales_records")

      .select("*")

      .order(
        "created_at",

        {
          ascending: false,
        },
      );

    if (error) {
      console.log(error);

      return;
    }

    setSales(data || []);
  }

  async function updatePayment(
    id: string,

    current: number,
  ) {
    const addPayment = Number(payment);

    if (!addPayment) return;

    const { error } = await supabase

      .from("sales_records")

      .update({
        paid_amount: current + addPayment,
      })

      .eq(
        "id",

        id,
      );

    if (error) {
      alert(error.message);

      return;
    }

    setPayment("");

    setPaymentId(null);

    loadSales();
  }

  function sendWhatsApp(sale: Sale) {
    const pending = Number(sale.amount || 0) - Number(sale.paid_amount || 0);

    const message = `నమస్కారం ${sale.customer_name} గారు 🙏

మీరు తీసుకున్న మెటీరియల్: ${sale.material}
పరిమాణం: ${sale.quantity} Tons

మొత్తం బిల్: ₹${sale.amount}
చెల్లించినది: ₹${sale.paid_amount || 0}
ఇంకా చెల్లించాల్సింది: ₹${pending}

ధన్యవాదాలు 🙏`;

    let phone = String(sale.customer_phone || "").replace(/\D/g, "");

    if (phone.length === 10) {
      phone = "91" + phone;
    } else if (phone.length === 12 && phone.startsWith("91")) {
      phone = phone;
    } else {
      alert("సరైన 10 digit mobile number నమోదు చేయండి ❌");
      return;
    }

    if (!phone) {
      alert("Customer phone number లేదు ❌");
      return;
    }

    const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, "_blank");
  }

  async function deleteSale(id: string) {
    const confirmDelete = window.confirm("ఈ అమ్మకం delete చేయాలా?");

    if (!confirmDelete) return;

    const { error } = await supabase

      .from("sales_records")

      .delete()

      .eq("id", id);

    if (error) {
      alert(error.message);

      return;
    }

    setSales((prev) => prev.filter((item) => item.id !== id));

    alert("అమ్మకం delete అయింది 🗑️");
  }

  const filteredSales = sales.filter((sale) => {
    const nameMatch = sale.customer_name

      .toLowerCase()

      .includes(search.toLowerCase());

    const dateMatch = date ? sale.created_at.startsWith(date) : true;

    return nameMatch && dateMatch;
  });

  const totalSales = filteredSales.reduce(
    (sum, sale) => sum + Number(sale.amount || 0),

    0,
  );

  const totalPaid = filteredSales.reduce(
    (sum, sale) => sum + Number(sale.paid_amount || 0),

    0,
  );

  const totalPending = totalSales - totalPaid;

  return (
    <div className="mt-8 rounded-2xl bg-white p-6 shadow">
      <h2 className="mb-5 text-xl font-bold">📋 అమ్మకాల చరిత్ర</h2>

      <div className="mb-6 flex flex-wrap gap-4">
        <input
          value={search}

          onChange={(e) => setSearch(e.target.value)}

          placeholder="🔍 Customer Search"

          className="rounded-xl border p-3"
        />

        <input
          type="date"

          value={date}

          onChange={(e) => setDate(e.target.value)}

          className="rounded-xl border p-3"
        />
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl bg-blue-100 p-4">
          <p>Total Sales</p>

          <h3 className="text-2xl font-bold">₹{totalSales}</h3>
        </div>

        <div className="rounded-xl bg-green-100 p-4">
          <p>Total Paid</p>

          <h3 className="text-2xl font-bold">₹{totalPaid}</h3>
        </div>

        <div className="rounded-xl bg-red-100 p-4">
          <p>Total Pending</p>

          <h3 className="text-2xl font-bold">₹{totalPending}</h3>
        </div>
      </div>

      <div className="space-y-4">
        {filteredSales.map((sale) => (
          <div
            key={sale.id}

            className="rounded-xl border p-4"
          >
            <div className="flex flex-wrap gap-4 text-sm">
              <span className="font-semibold">👤 {sale.customer_name}</span>

              <span>📞 {sale.customer_phone}</span>

              <span>🚚 {sale.vehicle_number}</span>

              <span>🪨 {sale.material}</span>

              <span>⚖️ {sale.quantity} Tons</span>

              <span>💰 ₹{sale.rate}</span>
            </div>

            <div className="mt-3 flex flex-wrap gap-4 text-sm">
              <span className="font-semibold">బిల్: ₹{sale.amount}</span>

              <span className="text-green-600">
                Paid: ₹{sale.paid_amount || 0}
              </span>

              <span className="text-red-600">
                Pending: ₹{sale.amount - (sale.paid_amount || 0)}
              </span>
            </div>

            {paymentId === sale.id ? (
              <div className="mt-4 flex gap-3">
                <input
                  type="number"

                  value={payment}

                  onChange={(e) => setPayment(e.target.value)}

                  placeholder="Payment Amount"

                  className="rounded-lg border p-2"
                />

                <button
                  onClick={() =>
                    updatePayment(
                      sale.id,

                      sale.paid_amount || 0,
                    )
                  }

                  className="rounded-lg bg-green-600 px-4 py-2 text-white"
                >
                  Save
                </button>
              </div>
            ) : (
              <button
                onClick={() => setPaymentId(sale.id)}

                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white"
              >
                💰 Payment Update
              </button>
            )}

            <button
              onClick={() => deleteSale(sale.id)}

              className="ml-3 mt-4 rounded-lg bg-red-500 px-4 py-2 text-white"
            >
              🗑 Delete
            </button>

            <button
              onClick={() => sendWhatsApp(sale)}

              className="ml-3 mt-4 rounded-lg bg-green-600 px-4 py-2 text-white"
            >
              📱 WhatsApp
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default SalesHistory;
