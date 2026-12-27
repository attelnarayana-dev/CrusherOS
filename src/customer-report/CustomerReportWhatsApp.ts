import type { CustomerReportEntryData } from "./CustomerReportEntry";

export function createCustomerDailyReport(
  customerName: string,
  date: string,
  entries: CustomerReportEntryData[],
) {
  const totalQuantity = entries.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0,
  );

  const totalAmount = entries.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0,
  );

  const totalPaid = entries.reduce(
    (sum, item) => sum + Number(item.paid_amount || 0),
    0,
  );

  const totalPending = entries.reduce(
    (sum, item) => sum + Number(item.pending_amount || 0),
    0,
  );

  let report = `CrusherOS - Daily Customer Report\n\n`;

  report += `Customer: ${customerName}\n`;
  report += `Date: ${date}\n`;
  report += `Total Trips: ${entries.length}\n\n`;

  entries.forEach((entry, index) => {
    const time = new Date(entry.entry_time).toLocaleTimeString(
      [],
      {
        hour: "2-digit",
        minute: "2-digit",
      },
    );

    report += `Trip ${index + 1}\n`;
    report += `Time: ${time}\n`;
    report += `Vehicle: ${entry.vehicle_number}\n`;
    report += `Material: ${entry.material}\n`;
    report += `Quantity: ${entry.quantity} Tons\n`;
    report += `Amount: ₹${Number(entry.amount || 0).toLocaleString()}\n`;
    report += `Paid: ₹${Number(entry.paid_amount || 0).toLocaleString()}\n`;
    report += `Pending: ₹${Number(entry.pending_amount || 0).toLocaleString()}\n`;
    report += `-------------------------\n`;
  });

  report += `\nDAY TOTAL\n`;
  report += `Total Quantity: ${totalQuantity} Tons\n`;
  report += `Total Amount: ₹${totalAmount.toLocaleString()}\n`;
  report += `Total Paid: ₹${totalPaid.toLocaleString()}\n`;
  report += `Today's Pending: ₹${totalPending.toLocaleString()}\n`;

  return report;
}

export function sendCustomerReportWhatsApp(
  phone: string,
  report: string,
) {
  const cleanPhone = phone.replace(/\D/g, "");

  const encoded = encodeURIComponent(report);

  window.open(
    `https://wa.me/${cleanPhone}?text=${encoded}`,
    "_blank",
  );
}
