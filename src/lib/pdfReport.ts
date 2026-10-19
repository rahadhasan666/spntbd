import { jsPDF } from 'jspdf';
import { ActivityLog } from './activityLogger';

export function generateActivityLogPdf(logs: ActivityLog[]): void {
  const doc = new jsPDF();

  // Header Banner
  doc.setFillColor(21, 128, 61); // Forest green (#15803D)
  doc.rect(0, 0, 210, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Scout Protective Network (SPN)', 14, 12);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Administrative Security Audit & Activity Log Report', 14, 20);

  // Metadata
  doc.setTextColor(51, 65, 85);
  doc.setFontSize(9);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 36);
  doc.text(`Total Recorded Entries: ${logs.length}`, 14, 42);

  doc.setDrawColor(226, 232, 240);
  doc.line(14, 46, 196, 46);

  // Table Header
  let y = 54;
  doc.setFillColor(241, 245, 249);
  doc.rect(14, y - 5, 182, 8, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.text('Date & Time', 16, y);
  doc.text('User Email', 56, y);
  doc.text('Client IP', 105, y);
  doc.text('Action Type', 135, y);
  doc.text('Details', 168, y);

  y += 7;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);

  logs.forEach((log, index) => {
    // Check if new page is needed
    if (y > 275) {
      doc.addPage();
      y = 20;

      // Repeat Header on new page
      doc.setFillColor(241, 245, 249);
      doc.rect(14, y - 5, 182, 8, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text('Date & Time', 16, y);
      doc.text('User Email', 56, y);
      doc.text('Client IP', 105, y);
      doc.text('Action Type', 135, y);
      doc.text('Details', 168, y);
      y += 7;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
    }

    // Strip/shade alternate rows
    if (index % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y - 4, 182, 6.5, 'F');
    }

    const timeStr = log.timestamp ? new Date(log.timestamp).toLocaleString().slice(0, 19) : '-';
    const emailStr = (log.user_email || 'anonymous').slice(0, 24);
    const ipStr = (log.ip_address || '127.0.0.1').slice(0, 16);
    const actionStr = (log.action_type || '-').slice(0, 18);
    const detailsStr = (log.details || '-').slice(0, 28);

    doc.setTextColor(71, 85, 105);
    doc.text(timeStr, 16, y);
    doc.text(emailStr, 56, y);
    doc.setTextColor(37, 99, 235); // Blue for IP
    doc.text(ipStr, 105, y);
    doc.setTextColor(21, 128, 61); // Green for action
    doc.text(actionStr, 135, y);
    doc.setTextColor(30, 41, 59);
    doc.text(detailsStr, 168, y);

    y += 6.5;
  });

  // Footer on current page
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text('Confidential Document — Scout Protective Network Internal Systems Registry', 14, 290);

  // Save the PDF
  const filename = `SPN_Security_Activity_Log_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
}
