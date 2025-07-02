import { format as formatDate } from "date-fns";

// Generic export functions for different data types
export const exportToCSV = (data: any[], filename: string, headers?: string[]) => {
  if (!data.length) return;
  
  // Generate headers from first object if not provided
  const csvHeaders = headers || Object.keys(data[0]);
  
  // Create CSV content
  const csvContent = [
    csvHeaders.join(','),
    ...data.map(row => 
      csvHeaders.map(header => {
        const value = row[header];
        // Handle special characters and commas in values
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value || '';
      }).join(',')
    )
  ].join('\n');

  // Download file
  downloadFile(csvContent, filename, 'text/csv');
};

export const exportToJSON = (data: any, filename: string) => {
  const jsonContent = JSON.stringify(data, null, 2);
  downloadFile(jsonContent, filename, 'application/json');
};

export const exportToExcel = (data: any[], filename: string) => {
  // Create a simple HTML table that Excel can read
  if (!data.length) return;
  
  const headers = Object.keys(data[0]);
  const htmlContent = `
    <table>
      <thead>
        <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
      </thead>
      <tbody>
        ${data.map(row => 
          `<tr>${headers.map(h => `<td>${row[h] || ''}</td>`).join('')}</tr>`
        ).join('')}
      </tbody>
    </table>
  `;
  
  downloadFile(htmlContent, filename, 'application/vnd.ms-excel');
};

export const exportToPDF = (data: any[], filename: string, title: string) => {
  // Create a printable HTML document that can be saved as PDF
  if (!data.length) return;
  
  const headers = Object.keys(data[0]);
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${title}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { color: #333; text-align: center; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
        th { background-color: #f2f2f2; font-weight: bold; }
        tr:nth-child(even) { background-color: #f9f9f9; }
        .date { text-align: center; margin-top: 20px; color: #666; }
        @media print { body { margin: 0; } }
      </style>
    </head>
    <body>
      <h1>${title}</h1>
      <table>
        <thead>
          <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${data.map(row => 
            `<tr>${headers.map(h => `<td>${row[h] || ''}</td>`).join('')}</tr>`
          ).join('')}
        </tbody>
      </table>
      <div class="date">Report generated on ${formatDate(new Date(), 'MMMM dd, yyyy')}</div>
    </body>
    </html>
  `;

  // Open in new window for printing/saving as PDF
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  }
};

const downloadFile = (content: string, filename: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// Specific export functions for different sections
export const exportInvoices = (invoices: any[], universities: any[], exportFormat: 'csv' | 'json' | 'excel' | 'pdf') => {
  const enrichedData = invoices.map(invoice => ({
    'Invoice Number': invoice.invoiceNumber,
    'University': universities.find(u => u.id === invoice.universityId)?.name || 'Unknown',
    'Amount GBP': invoice.amountGBP,
    'Amount PKR': invoice.amountPKR,
    'Status': invoice.status,
    'Date Issued': formatDate(new Date(invoice.dateIssued), 'yyyy-MM-dd'),
    'Due Date': formatDate(new Date(invoice.dueDate), 'yyyy-MM-dd'),
    'Description': invoice.description || '',
    'Created At': formatDate(new Date(invoice.createdAt), 'yyyy-MM-dd HH:mm:ss')
  }));

  const filename = `invoices-export-${formatDate(new Date(), 'yyyy-MM-dd')}`;
  
  switch (exportFormat) {
    case 'csv':
      exportToCSV(enrichedData, `${filename}.csv`);
      break;
    case 'json':
      exportToJSON({ invoices: enrichedData, exportedAt: new Date().toISOString() }, `${filename}.json`);
      break;
    case 'excel':
      exportToExcel(enrichedData, `${filename}.xls`);
      break;
    case 'pdf':
      exportToPDF(enrichedData, filename, 'Invoices Report');
      break;
  }
};

export const exportCommissionPayments = (payments: any[], universities: any[], banks: any[], exportFormat: 'csv' | 'json' | 'excel' | 'pdf') => {
  const enrichedData = payments.map(payment => ({
    'Payment ID': payment.id,
    'University': universities.find(u => u.id === payment.universityId)?.name || 'Unknown',
    'Bank': banks.find(b => b.id === payment.bankId)?.name || 'Unknown',
    'Total Amount GBP': payment.totalAmountGBP,
    'Total Amount PKR': payment.totalAmountPKR,
    'Net Amount PKR': payment.netAmountPKR,
    'Tax Amount PKR': payment.taxAmountPKR,
    'Tax Percentage': payment.taxPercentage + '%',
    'Exchange Rate': payment.exchangeRate,
    'Payment Date': formatDate(new Date(payment.paymentDate), 'yyyy-MM-dd'),
    'Remarks': payment.remarks || '',
    'Created At': formatDate(new Date(payment.createdAt), 'yyyy-MM-dd HH:mm:ss')
  }));

  const filename = `commission-payments-export-${formatDate(new Date(), 'yyyy-MM-dd')}`;
  
  switch (exportFormat) {
    case 'csv':
      exportToCSV(enrichedData, `${filename}.csv`);
      break;
    case 'json':
      exportToJSON({ payments: enrichedData, exportedAt: new Date().toISOString() }, `${filename}.json`);
      break;
    case 'excel':
      exportToExcel(enrichedData, `${filename}.xls`);
      break;
    case 'pdf':
      exportToPDF(enrichedData, filename, 'Commission Payments Report');
      break;
  }
};

export const exportEntityMapping = (
  students: any[], 
  branches: any[], 
  universities: any[], 
  vendors: any[], 
  headOffice: any[], 
  exportFormat: 'csv' | 'json' | 'excel' | 'pdf'
) => {
  const enrichedData = [
    ...students.map(s => ({ Type: 'Student', Name: s.name, Details: s.email, University: universities.find(u => u.id === s.universityId)?.name || 'N/A' })),
    ...branches.map(b => ({ Type: 'Branch', Name: b.name, Details: b.location, University: 'N/A' })),
    ...universities.map(u => ({ Type: 'University', Name: u.name, Details: u.country, University: 'N/A' })),
    ...vendors.map(v => ({ Type: 'Vendor', Name: v.name, Details: v.type, University: 'N/A' })),
    ...headOffice.map(h => ({ Type: 'Head Office', Name: h.name, Details: h.type || 'Main Office', University: 'N/A' }))
  ];

  const filename = `entity-mapping-export-${formatDate(new Date(), 'yyyy-MM-dd')}`;
  
  switch (exportFormat) {
    case 'csv':
      exportToCSV(enrichedData, `${filename}.csv`);
      break;
    case 'json':
      exportToJSON({ entities: enrichedData, exportedAt: new Date().toISOString() }, `${filename}.json`);
      break;
    case 'excel':
      exportToExcel(enrichedData, `${filename}.xls`);
      break;
    case 'pdf':
      exportToPDF(enrichedData, filename, 'Entity Mapping Report');
      break;
  }
};

export const exportLedgerEntries = (
  ledgerEntries: any[], 
  students: any[], 
  universities: any[], 
  banks: any[], 
  branches: any[], 
  vendors: any[], 
  headOffice: any[], 
  exportFormat: 'csv' | 'json' | 'excel' | 'pdf'
) => {
  const getEntityName = (entityType: string, entityId: number) => {
    switch (entityType) {
      case 'student':
        return students.find(s => s.id === entityId)?.name || 'Unknown Student';
      case 'university':
        return universities.find(u => u.id === entityId)?.name || 'Unknown University';
      case 'bank':
        return banks.find(b => b.id === entityId)?.name || 'Unknown Bank';
      case 'branch':
        return branches.find(b => b.id === entityId)?.name || 'Unknown Branch';
      case 'vendor':
        return vendors.find(v => v.id === entityId)?.name || 'Unknown Vendor';
      case 'head_office':
        return headOffice.find(h => h.id === entityId)?.name || 'Unknown Head Office';
      default:
        return 'Unknown Entity';
    }
  };

  const enrichedData = ledgerEntries.map(entry => ({
    'Entry ID': entry.id,
    'Entity Type': entry.entityType.charAt(0).toUpperCase() + entry.entityType.slice(1),
    'Entity Name': getEntityName(entry.entityType, entry.entityId),
    'Transaction Type': entry.type.charAt(0).toUpperCase() + entry.type.slice(1),
    'Amount GBP': entry.amountGBP || '0.00',
    'Amount PKR': entry.amountPKR || '0.00',
    'Description': entry.description,
    'Reference Type': entry.referenceType || '',
    'Reference ID': entry.referenceId || '',
    'Branch': entry.branchId ? branches.find(b => b.id === entry.branchId)?.name || 'Unknown Branch' : 'N/A',
    'Date': formatDate(new Date(entry.createdAt), 'yyyy-MM-dd HH:mm:ss')
  }));

  const filename = `ledger-entries-export-${formatDate(new Date(), 'yyyy-MM-dd')}`;
  
  switch (exportFormat) {
    case 'csv':
      exportToCSV(enrichedData, `${filename}.csv`);
      break;
    case 'json':
      exportToJSON({ ledgerEntries: enrichedData, exportedAt: new Date().toISOString() }, `${filename}.json`);
      break;
    case 'excel':
      exportToExcel(enrichedData, `${filename}.xls`);
      break;
    case 'pdf':
      exportToPDF(enrichedData, filename, 'Ledger Entries Report');
      break;
  }
};

export const exportDashboardStats = (
  stats: any, 
  invoices: any[], 
  universities: any[], 
  exportFormat: 'csv' | 'json' | 'excel' | 'pdf'
) => {
  const summaryData = [
    { Metric: 'Total Invoices', Value: stats.totalInvoices },
    { Metric: 'Commission Received (PKR)', Value: stats.commissionReceived },
    { Metric: 'Pending Payments (PKR)', Value: stats.pendingPayments },
    { Metric: 'Active Students', Value: stats.activeStudents },
    { Metric: 'Unpaid Invoices', Value: stats.unpaidInvoicesCount }
  ];

  const filename = `dashboard-stats-export-${formatDate(new Date(), 'yyyy-MM-dd')}`;
  
  switch (exportFormat) {
    case 'csv':
      exportToCSV(summaryData, `${filename}.csv`);
      break;
    case 'json':
      exportToJSON({ 
        summary: summaryData, 
        invoices: invoices.map(inv => ({
          ...inv,
          university: universities.find(u => u.id === inv.universityId)?.name
        })),
        exportedAt: new Date().toISOString() 
      }, `${filename}.json`);
      break;
    case 'excel':
      exportToExcel(summaryData, `${filename}.xls`);
      break;
    case 'pdf':
      exportToPDF(summaryData, filename, 'Dashboard Statistics Report');
      break;
  }
};