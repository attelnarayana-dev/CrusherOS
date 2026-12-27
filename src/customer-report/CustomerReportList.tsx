import type { CustomerReportEntryData } from "./CustomerReportEntry";

type Props = {
  entries: CustomerReportEntryData[];
  onEdit: (entry: CustomerReportEntryData) => void;
  onDelete: (id: string) => void;
};

export default function CustomerReportList({
  entries,
  onEdit,
  onDelete,
}: Props) {
  if (!entries.length) {
    return (
      <div className="cr-empty">
        No trips found for this customer/date.
      </div>
    );
  }

  return (
    <div className="cr-table-wrap">
      <table className="cr-table">
        <thead>
          <tr>
            <th>Time</th>
            <th>Vehicle</th>
            <th>Material</th>
            <th>Qty</th>
            <th>Amount</th>
            <th>Paid</th>
            <th>Pending</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {entries.map((entry) => (
            <tr key={entry.id}>
              <td>
                {new Date(entry.entry_time).toLocaleTimeString(
                  [],
                  {
                    hour: "2-digit",
                    minute: "2-digit",
                  },
                )}
              </td>

              <td>{entry.vehicle_number}</td>
              <td>{entry.material}</td>
              <td>{entry.quantity}</td>

              <td>
                ₹{Number(entry.amount || 0).toLocaleString()}
              </td>

              <td>
                ₹{Number(entry.paid_amount || 0).toLocaleString()}
              </td>

              <td>
                ₹{Number(entry.pending_amount || 0).toLocaleString()}
              </td>

              <td>
                <div className="cr-row-actions">
                  <button
                    type="button"
                    onClick={() => onEdit(entry)}
                    className="cr-small-btn"
                  >
                    ✏️
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (
                        confirm(
                          "Delete this report entry?",
                        )
                      ) {
                        if (entry.id) {
                          onDelete(entry.id);
                        }
                      }
                    }}
                    className="cr-small-btn delete"
                  >
                    🗑️
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
