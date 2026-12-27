import { useState } from "react";
import { startCustomerReportVoice } from "./CustomerReportVoice";

export type CustomerReportEntryData = {
  id?: string;
  organization_id: string;
  source_sale_id?: string | null;
  customer_name: string;
  customer_phone: string;
  vehicle_number: string;
  material: string;
  quantity: string;
  rate: string;
  amount: string;
  paid_amount: string;
  pending_amount: string;
  entry_time: string;
};

type Props = {
  organizationId: string;
  initialData?: Partial<CustomerReportEntryData>;
  onSave: (data: CustomerReportEntryData) => Promise<void>;
  onCancel?: () => void;
  editing?: boolean;
};

type FieldProps = {
  label: string;
  field: keyof CustomerReportEntryData;
  type?: string;
  form: CustomerReportEntryData;
  updateField: (
    field: keyof CustomerReportEntryData,
    value: string,
  ) => void;
  listeningField: string;
  voice: (field: keyof CustomerReportEntryData) => void;
};

const emptyData: CustomerReportEntryData = {
  organization_id: "",
  customer_name: "",
  customer_phone: "",
  vehicle_number: "",
  material: "",
  quantity: "",
  rate: "",
  amount: "",
  paid_amount: "",
  pending_amount: "",
  entry_time: new Date().toISOString(),
};

/**
 * IMPORTANT:
 * Field is intentionally outside CustomerReportEntry.
 * This prevents the input component from being recreated
 * on every keystroke and losing focus.
 */
function Field({
  label,
  field,
  type = "text",
  form,
  updateField,
  listeningField,
  voice,
}: FieldProps) {
  return (
    <div>
      <label className="cr-label">{label}</label>

      <div className="cr-input-row">
        <input
          type={type}
          value={String(form[field] ?? "")}
          onChange={(event) =>
            updateField(field, event.target.value)
          }
          className="cr-input"
        />

        <button
          type="button"
          className={`cr-voice ${
            listeningField === field ? "listening" : ""
          }`}
          onClick={() => voice(field)}
          title="Voice input"
        >
          {listeningField === field ? "🔴" : "🎤"}
        </button>
      </div>
    </div>
  );
}

export default function CustomerReportEntry({
  organizationId,
  initialData,
  onSave,
  onCancel,
  editing = false,
}: Props) {
  const [form, setForm] =
    useState<CustomerReportEntryData>({
      ...emptyData,
      organization_id: organizationId,
      ...initialData,
    });

  const [saving, setSaving] = useState(false);
  const [listeningField, setListeningField] =
    useState("");

  function updateField(
    field: keyof CustomerReportEntryData,
    value: string,
  ) {
    setForm((current) => {
      const next = {
        ...current,
        [field]: value,
      };

      if (field === "quantity" || field === "rate") {
        const quantity = Number(next.quantity || 0);
        const rate = Number(next.rate || 0);
        const amount = quantity * rate;

        next.amount = String(amount);
        next.pending_amount = String(
          Math.max(
            amount - Number(next.paid_amount || 0),
            0,
          ),
        );
      }

      if (field === "paid_amount") {
        next.pending_amount = String(
          Math.max(
            Number(next.amount || 0) -
              Number(value || 0),
            0,
          ),
        );
      }

      return next;
    });
  }

  function voice(
    field: keyof CustomerReportEntryData,
  ) {
    setListeningField(field);

    startCustomerReportVoice(
      (text) => {
        updateField(field, text);
      },
      (value) => {
        setListeningField(value ? field : "");
      },
    );
  }

  async function submit() {
    if (!form.customer_name.trim()) {
      alert("Customer name is required.");
      return;
    }

    if (!form.vehicle_number.trim()) {
      alert("Vehicle number is required.");
      return;
    }

    if (!form.material.trim()) {
      alert("Material is required.");
      return;
    }

    if (!form.quantity) {
      alert("Quantity is required.");
      return;
    }

    setSaving(true);

    try {
      await onSave({
        ...form,
        organization_id: organizationId,
        amount: String(
          Number(form.quantity || 0) *
            Number(form.rate || 0),
        ),
        pending_amount: String(
          Math.max(
            Number(form.amount || 0) -
              Number(form.paid_amount || 0),
            0,
          ),
        ),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="cr-entry-card">
      <div className="cr-entry-header">
        <div>
          <h3>
            {editing ? "Edit Trip" : "Add Customer Trip"}
          </h3>

          <p>
            Enter trip details using keyboard or voice.
          </p>
        </div>
      </div>

      <div className="cr-grid">
        <Field
          label="Customer Name"
          field="customer_name"
          form={form}
          updateField={updateField}
          listeningField={listeningField}
          voice={voice}
        />

        <Field
          label="Customer Phone"
          field="customer_phone"
          form={form}
          updateField={updateField}
          listeningField={listeningField}
          voice={voice}
        />

        <Field
          label="Vehicle Number"
          field="vehicle_number"
          form={form}
          updateField={updateField}
          listeningField={listeningField}
          voice={voice}
        />

        <Field
          label="Material"
          field="material"
          form={form}
          updateField={updateField}
          listeningField={listeningField}
          voice={voice}
        />

        <Field
          label="Quantity / Tons"
          field="quantity"
          type="number"
          form={form}
          updateField={updateField}
          listeningField={listeningField}
          voice={voice}
        />

        <Field
          label="Rate"
          field="rate"
          type="number"
          form={form}
          updateField={updateField}
          listeningField={listeningField}
          voice={voice}
        />

        <Field
          label="Paid Amount"
          field="paid_amount"
          type="number"
          form={form}
          updateField={updateField}
          listeningField={listeningField}
          voice={voice}
        />

        <Field
          label="Time"
          field="entry_time"
          form={form}
          updateField={updateField}
          listeningField={listeningField}
          voice={voice}
        />
      </div>

      <div className="cr-calculation">
        <div>
          <span>Amount</span>
          <strong>
            ₹{Number(form.amount || 0).toLocaleString()}
          </strong>
        </div>

        <div>
          <span>Pending</span>
          <strong>
            ₹
            {Number(
              form.pending_amount || 0,
            ).toLocaleString()}
          </strong>
        </div>
      </div>

      <div className="cr-actions">
        {onCancel && (
          <button
            type="button"
            className="cr-btn secondary"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>
        )}

        <button
          type="button"
          className="cr-btn primary"
          onClick={submit}
          disabled={saving}
        >
          {saving
            ? "Saving..."
            : editing
              ? "Update Trip"
              : "Save Trip"}
        </button>
      </div>
    </div>
  );
}
