import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import CustomerReportEntry, {
  type CustomerReportEntryData,
} from "./CustomerReportEntry";
import CustomerReportList from "./CustomerReportList";
import {
  createCustomerDailyReport,
  sendCustomerReportWhatsApp,
} from "./CustomerReportWhatsApp";
import "./customer-report.css";

type SaleRecord = {
  id: string;
  organization_id: string;
  customer_name: string;
  customer_phone: string | null;
  vehicle_number: string;
  material: string;
  quantity: number;
  rate: number;
  amount: number;
  paid_amount: number;
  created_at: string;
};

type Props = {
  organizationId: string;
};

export default function CustomerDailyReport({
  organizationId,
}: Props) {
  const today = new Date().toISOString().slice(0, 10);

  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedCustomer, setSelectedCustomer] =
    useState("");

  const [customers, setCustomers] = useState<
    { name: string; phone: string }[]
  >([]);

  const [entries, setEntries] = useState<
    CustomerReportEntryData[]
  >([]);

  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [showEntry, setShowEntry] = useState(false);
  const [editingEntry, setEditingEntry] =
    useState<CustomerReportEntryData | null>(null);

  useEffect(() => {
    loadCustomers();
  }, [organizationId]);

  useEffect(() => {
    if (selectedCustomer && selectedDate) {
      loadEntries();
    } else {
      setEntries([]);
    }
  }, [
    organizationId,
    selectedCustomer,
    selectedDate,
  ]);

  async function loadCustomers() {
    const { data, error } = await supabase
      .from("sales_records")
      .select("customer_name, customer_phone")
      .eq("organization_id", organizationId)
      .order("customer_name");

    if (error) {
      console.error(error);
      return;
    }

    const map = new Map<
      string,
      { name: string; phone: string }
    >();

    (data || []).forEach((item) => {
      const name = String(item.customer_name || "").trim();

      if (!name) return;

      if (!map.has(name)) {
        map.set(name, {
          name,
          phone: String(item.customer_phone || ""),
        });
      }
    });

    setCustomers(Array.from(map.values()));
  }

  async function loadEntries() {
  setLoading(true);

  try {
    const start = 
`${selectedDate}T00:00:00+05:30`;
    const end = 
`${selectedDate}T23:59:59.999+05:30`;

    const { data, error } = await supabase
      .from("customer_daily_report_entries")
      .select("*")
      .eq("organization_id", organizationId)
      .eq("customer_name", selectedCustomer)
      .gte("entry_time", start)
      .lte("entry_time", end)
      .order("entry_time", {
        ascending: true,
      });

    if (error) {
      console.error(
        "Customer report load error:",
        error,
      );
      setEntries([]);
      return;
    }

    setEntries(
      (data || []) as CustomerReportEntryData[],
    );
  } finally {
    setLoading(false);
  }
}
    
      

  async function importSales() {
    if (!selectedCustomer) {
      alert("Please select a customer first.");
      return;
    }

    if (!selectedDate) {
      alert("Please select a date.");
      return;
    }

    setImporting(true);

    try {
      const start = `${selectedDate}T00:00:00`;
      const end = `${selectedDate}T23:59:59.999`;

      const { data: sales, error } = await supabase
        .from("sales_records")
        .select("*")
        .eq("organization_id", organizationId)
        .eq("customer_name", selectedCustomer)
        .gte("created_at", start)
        .lte("created_at", end)
        .order("created_at", {
          ascending: true,
        });

      if (error) {
        throw error;
      }

      if (!sales?.length) {
        alert(
          "No sales records found for this customer/date.",
        );
        return;
      }

      const sourceIds = sales.map(
        (sale: SaleRecord) => sale.id,
      );

      const { data: existing, error: existingError } =
        await supabase
          .from("customer_daily_report_entries")
          .select("source_sale_id")
          .eq("organization_id", organizationId)
          .in("source_sale_id", sourceIds);

      if (existingError) {
        throw existingError;
      }

      const existingIds = new Set(
        (existing || []).map(
          (item) => item.source_sale_id,
        ),
      );

      const newEntries = sales
        .filter(
          (sale: SaleRecord) =>
            !existingIds.has(sale.id),
        )
        .map((sale: SaleRecord) => ({
          organization_id: organizationId,
          source_sale_id: sale.id,
          customer_name: sale.customer_name,
          customer_phone: sale.customer_phone || "",
          vehicle_number: sale.vehicle_number || "",
          material: sale.material || "",
          quantity: Number(sale.quantity || 0),
          rate: Number(sale.rate || 0),
          amount: Number(sale.amount || 0),
          paid_amount: Number(sale.paid_amount || 0),
          pending_amount: Math.max(
            Number(sale.amount || 0) -
              Number(sale.paid_amount || 0),
            0,
          ),
          entry_time: sale.created_at,
        }));

      if (!newEntries.length) {
        alert(
          "Today's sales are already imported.",
        );
        await loadEntries();
        return;
      }

      const { error: insertError } = await supabase
        .from("customer_daily_report_entries")
        .insert(newEntries);

      if (insertError) {
        throw insertError;
      }

      alert(
        `${newEntries.length} trip(s) imported successfully.`,
      );

      await loadEntries();
    } catch (error) {
      console.error(error);
      alert(
        "Unable to import sales records. Please try again.",
      );
    } finally {
      setImporting(false);
    }
  }

  async function saveEntry(
    data: CustomerReportEntryData,
  ) {
    const payload = {
      organization_id: organizationId,
      source_sale_id: data.source_sale_id || null,
      customer_name: data.customer_name.trim(),
      customer_phone: data.customer_phone.trim(),
      vehicle_number: data.vehicle_number.trim(),
      material: data.material.trim(),
      quantity: Number(data.quantity || 0),
      rate: Number(data.rate || 0),
      amount: Number(data.amount || 0),
      paid_amount: Number(data.paid_amount || 0),
      pending_amount: Number(
        data.pending_amount || 0,
      ),
      entry_time: data.entry_time || new Date().toISOString(),
    };

    if (data.id) {
      const { error } = await supabase
        .from("customer_daily_report_entries")
        .update(payload)
        .eq("id", data.id)
        .eq("organization_id", organizationId);

      if (error) {
        console.error(error);
        alert("Update failed.");
        return;
      }

      alert("Report entry updated successfully.");
    } else {
      const { error } = await supabase
        .from("customer_daily_report_entries")
        .insert(payload);

      if (error) {
        console.error(error);
        alert("Unable to add report entry.");
        return;
      }

      alert("Report entry added successfully.");
    }

    setShowEntry(false);
    setEditingEntry(null);

    await loadEntries();
  }

  async function deleteEntry(id: string) {
    const { error } = await supabase
      .from("customer_daily_report_entries")
      .delete()
      .eq("id", id)
      .eq("organization_id", organizationId);

    if (error) {
      console.error(error);
      alert("Delete failed.");
      return;
    }

    await loadEntries();
  }

  const totals = useMemo(() => {
    return entries.reduce(
      (result, entry) => {
        result.quantity += Number(
          entry.quantity || 0,
        );

        result.amount += Number(
          entry.amount || 0,
        );

        result.paid += Number(
          entry.paid_amount || 0,
        );

        result.pending += Number(
          entry.pending_amount || 0,
        );

        return result;
      },
      {
        quantity: 0,
        amount: 0,
        paid: 0,
        pending: 0,
      },
    );
  }, [entries]);

  const customerPhone =
    customers.find(
      (customer) =>
        customer.name === selectedCustomer,
    )?.phone || "";

  function sendWhatsApp() {
    if (!entries.length) {
      alert("No entries available for this report.");
      return;
    }

    if (!customerPhone) {
      alert(
        "Customer phone number is not available.",
      );
      return;
    }

    const report = createCustomerDailyReport(
      selectedCustomer,
      selectedDate,
      entries,
    );

    sendCustomerReportWhatsApp(
      customerPhone,
      report,
    );
  }

  return (
    <div className="cr-page">
      <div>
        <h1 className="cr-title">
          Customer Daily Reports
        </h1>

        <p className="cr-subtitle">
          View, manage and send complete daily
          customer trip statements.
        </p>
      </div>

      <div className="cr-report-card">
        <div className="cr-grid">
          <div>
            <label className="cr-label">
              Customer
            </label>

            <select
              value={selectedCustomer}
              onChange={(event) =>
                setSelectedCustomer(
                  event.target.value,
                )
              }
              className="cr-input"
            >
              <option value="">
                Select Customer
              </option>

              {customers.map((customer) => (
                <option
                  key={customer.name}
                  value={customer.name}
                >
                  {customer.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="cr-label">
              Report Date
            </label>

            <input
              type="date"
              value={selectedDate}
              onChange={(event) =>
                setSelectedDate(
                  event.target.value,
                )
              }
              className="cr-input"
            />
          </div>
        </div>

        <div className="cr-actions">
          <button
            type="button"
            className="cr-btn primary"
            disabled={importing}
            onClick={importSales}
          >
            {importing
              ? "Importing..."
              : "📥 Import Today's Sales"}
          </button>

          <button
            type="button"
            className="cr-btn secondary"
            onClick={() => {
              setEditingEntry(null);
              setShowEntry(true);
            }}
          >
            ➕ Add Trip
          </button>
        </div>
      </div>

      {showEntry && (
        <CustomerReportEntry
          organizationId={organizationId}
          initialData={
            editingEntry || {
              customer_name:
                selectedCustomer,
              entry_time:
                new Date().toISOString(),
            }
          }
          editing={Boolean(editingEntry)}
          onSave={saveEntry}
          onCancel={() => {
            setShowEntry(false);
            setEditingEntry(null);
          }}
        />
      )}

      <div className="cr-report-card">
        <div className="cr-entry-header">
          <h3>
            {selectedCustomer || "Customer"} —{" "}
            {selectedDate}
          </h3>

          <p>
            {loading
              ? "Loading..."
              : `${entries.length} trip(s)`}
          </p>
        </div>

        <CustomerReportList
          entries={entries}
          onEdit={(entry) => {
            setEditingEntry(entry);
            setShowEntry(true);
          }}
          onDelete={deleteEntry}
        />
      </div>

      <div className="cr-report-card">
        <div className="cr-calculation">
          <div>
            <span>Total Trips</span>
            <strong>{entries.length}</strong>
          </div>

          <div>
            <span>Total Quantity</span>
            <strong>
              {totals.quantity.toLocaleString()} Tons
            </strong>
          </div>

          <div>
            <span>Total Amount</span>
            <strong>
              ₹{totals.amount.toLocaleString()}
            </strong>
          </div>

          <div>
            <span>Total Paid</span>
            <strong>
              ₹{totals.paid.toLocaleString()}
            </strong>
          </div>

          <div>
            <span>Today's Pending</span>
            <strong>
              ₹{totals.pending.toLocaleString()}
            </strong>
          </div>
        </div>

        <div className="cr-actions">
          <button
            type="button"
            className="cr-btn primary"
            onClick={sendWhatsApp}
          >
            📱 Send WhatsApp Report
          </button>
        </div>
      </div>
    </div>
  );
}
