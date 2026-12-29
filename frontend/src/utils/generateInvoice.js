import jsPDF from "jspdf";

const generateInvoice = (booking, customer = {}) => {
  const doc = new jsPDF();

  const primaryColor = [118, 87, 246];

  // Header
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, 210, 42, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(25);
  doc.setFont("helvetica", "bold");
  doc.text("NEXORA", 20, 22);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("HOME SERVICES", 20, 30);

  doc.text("BOOKING INVOICE", 145, 23);

  // Invoice information
  doc.setTextColor(30, 30, 30);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("INVOICE", 20, 60);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");

  doc.text(`Invoice No: INV-${booking.bookingId}`, 20, 72);
  doc.text(`Booking ID: ${booking.bookingId}`, 20, 80);
  doc.text(`Booking Date: ${booking.date}`, 20, 88);
  doc.text(`Time: ${booking.time}`, 20, 96);

  // Customer details
  doc.setFont("helvetica", "bold");
  doc.text("BILL TO", 20, 116);

  doc.setFont("helvetica", "normal");
  doc.text(`Name: ${booking.customerName || customer.name || "Customer"}`, 20, 126);
  doc.text(`Email: ${customer.email || "N/A"}`, 20, 134);
  doc.text(`Phone: ${booking.phone || "N/A"}`, 20, 142);

  const addressLines = doc.splitTextToSize(
    `Address: ${booking.address || "N/A"}`,
    165
  );

  doc.text(addressLines, 20, 150);

  // Service table
  const tableY = 178;

  doc.setFillColor(...primaryColor);
  doc.rect(20, tableY, 170, 12, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.text("DESCRIPTION", 25, tableY + 8);
  doc.text("AMOUNT", 160, tableY + 8);

  doc.setTextColor(30, 30, 30);
  doc.setFont("helvetica", "normal");
  doc.text(booking.serviceName, 25, tableY + 25);
  doc.text(`Rs. ${Number(booking.price).toFixed(2)}`, 160, tableY + 25);

  doc.line(20, tableY + 32, 190, tableY + 32);

  doc.setFont("helvetica", "bold");
  doc.text(
    `TOTAL: Rs. ${Number(booking.price).toFixed(2)}`,
    130,
    tableY + 48
  );

  // Status
  doc.setTextColor(22, 163, 74);
  doc.text(`Status: ${booking.status}`, 20, tableY + 48);

  // Footer
  doc.setTextColor(100, 100, 100);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Thank you for choosing NEXORA!", 105, 265, {
    align: "center",
  });

  doc.text("This is a computer-generated invoice.", 105, 273, {
    align: "center",
  });

  doc.save(`NEXORA_Invoice_${booking.bookingId}.pdf`);
};

export default generateInvoice;