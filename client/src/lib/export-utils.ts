import { format } from "date-fns";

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
export const exportInvoices = (invoices: any[], universities: any[], format: 'csv' | 'json' | 'excel') => {
  const enrichedData = invoices.map(invoice => ({
    'Invoice Number': invoice.invoiceNumber,
    'University': universities.find(u => u.id === invoice.universityId)?.name || 'Unknown',
    'Amount GBP': invoice.amountGBP,
    'Amount PKR': invoice.amountPKR,
    'Status': invoice.status,
    'Date Issued': format(new Date(invoice.dateIssued), 'yyyy-MM-dd'),
    'Due Date': format(new Date(invoice.dueDate), 'yyyy-MM-dd'),
    'Description': invoice.description || '',
    'Created At': format(new Date(invoice.createdAt), 'yyyy-MM-dd HH:mm:ss')
  }));

  const filename = `invoices-export-${format(new Date(), 'yyyy-MM-dd')}`;
  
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
  }
};

export const exportCommissionPayments = (payments: any[], universities: any[], banks: any[], format: 'csv' | 'json' | 'excel') => {
  const enrichedData = payments.map(payment => ({
    'Payment ID': payment.id,
    'University': universities.find(u => u.id === payment.universityId)?.name || 'Unknown',
    'Bank': banks.find(b => b.id === payment.bankId)?.name || 'Unknown',
    'Amount GBP': payment.amountGBP,
    'Amount PKR': payment.amountPKR,
    'Exchange Rate': payment.exchangeRate,
    'Tax Deducted PKR': payment.taxDeductedPKR,
    'Tax Rate': `${payment.taxRate}%`,
    'Payment Date': format(new Date(payment.paymentDate), 'yyyy-MM-dd'),
    'Reference Number': payment.referenceNumber || '',
    'Notes': payment.notes || '',
    'Created At': format(new Date(payment.createdAt), 'yyyy-MM-dd HH:mm:ss')
  }));

  const filename = `commission-payments-export-${format(new Date(), 'yyyy-MM-dd')}`;
  
  switch (format) {
    case 'csv':
      exportToCSV(enrichedData, `${filename}.csv`);
      break;
    case 'json':
      exportToJSON({ payments: enrichedData, exportedAt: new Date().toISOString() }, `${filename}.json`);
      break;
    case 'excel':
      exportToExcel(enrichedData, `${filename}.xls`);
      break;
  }
};

export const exportEntityMapping = (
  students: any[], 
  branches: any[], 
  universities: any[], 
  vendors: any[], 
  headOffice: any[], 
  ledgerEntries: any[], 
  format: 'csv' | 'json' | 'excel'
) => {
  const entitySummary = {
    students: students.map(s => ({
      'Entity Type': 'Student',
      'ID': s.id,
      'Name': s.name,
      'Email': s.email,
      'University': universities.find(u => u.id === s.universityId)?.name || 'Not Assigned',
      'Intake': s.intake || 'Not Specified',
      'Status': s.status || 'Active'
    })),
    branches: branches.map(b => ({
      'Entity Type': 'Branch',
      'ID': b.id,
      'Name': b.name,
      'Location': b.location,
      'Contact': b.contactPerson || '',
      'Phone': b.phone || '',
      'Status': 'Active'
    })),
    universities: universities.map(u => ({
      'Entity Type': 'University',
      'ID': u.id,
      'Name': u.name,
      'Country': u.country,
      'Commission Rate': `${u.commissionRate}%`,
      'Contact Email': u.contactEmail || '',
      'Status': 'Active'
    })),
    vendors: vendors.map(v => ({
      'Entity Type': 'Vendor',
      'ID': v.id,
      'Name': v.name,
      'Type': v.type,
      'Contact': v.contactPerson || '',
      'Email': v.email || '',
      'Status': 'Active'
    })),
    headOffice: headOffice.map(h => ({
      'Entity Type': 'Head Office',
      'ID': h.id,
      'Name': h.name,
      'Address': h.address || '',
      'Contact': h.contactPerson || '',
      'Status': 'Active'
    }))
  };

  const filename = `entity-mapping-export-${format(new Date(), 'yyyy-MM-dd')}`;
  
  switch (format) {
    case 'csv':
      // Combine all entities into one CSV
      const allEntities = [
        ...entitySummary.students,
        ...entitySummary.branches,
        ...entitySummary.universities,
        ...entitySummary.vendors,
        ...entitySummary.headOffice
      ];
      exportToCSV(allEntities, `${filename}.csv`);
      break;
    case 'json':
      exportToJSON({ 
        entityMapping: entitySummary, 
        ledgerSummary: ledgerEntries.length,
        exportedAt: new Date().toISOString() 
      }, `${filename}.json`);
      break;
    case 'excel':
      const allEntities2 = [
        ...entitySummary.students,
        ...entitySummary.branches,
        ...entitySummary.universities,
        ...entitySummary.vendors,
        ...entitySummary.headOffice
      ];
      exportToExcel(allEntities2, `${filename}.xls`);
      break;
  }
};

export const exportLedgerEntries = (
  ledgerEntries: any[], 
  students: any[], 
  universities: any[], 
  branches: any[], 
  vendors: any[], 
  headOffice: any[], 
  format: 'csv' | 'json' | 'excel'
) => {
  const getEntityName = (entityType: string, entityId: number) => {
    switch (entityType) {
      case "student":
        return students.find(s => s.id === entityId)?.name || `Student ${entityId}`;
      case "university":
        return universities.find(u => u.id === entityId)?.name || `University ${entityId}`;
      case "branch":
        return branches.find(b => b.id === entityId)?.name || `Branch ${entityId}`;
      case "vendor":
        return vendors.find(v => v.id === entityId)?.name || `Vendor ${entityId}`;
      case "head_office":
        return headOffice.find(h => h.id === entityId)?.name || `Head Office ${entityId}`;
      default:
        return `${entityType} ${entityId}`;
    }
  };

  const enrichedData = ledgerEntries.map(entry => ({
    'Transaction ID': entry.id,
    'Date': format(new Date(entry.createdAt), 'yyyy-MM-dd HH:mm:ss'),
    'Entity Type': entry.entityType.replace('_', ' ').toUpperCase(),
    'Entity Name': getEntityName(entry.entityType, entry.entityId),
    'Transaction Type': entry.type.toUpperCase(),
    'Amount PKR': entry.amountPKR || '0',
    'Amount GBP': entry.amountGBP || '',
    'Description': entry.description,
    'Reference Type': entry.referenceType,
    'Reference ID': entry.referenceId || '',
    'Branch': entry.branchId ? branches.find(b => b.id === entry.branchId)?.name || `Branch ${entry.branchId}` : 'N/A'
  }));

  const filename = `ledger-entries-export-${format(new Date(), 'yyyy-MM-dd')}`;
  
  switch (format) {
    case 'csv':
      exportToCSV(enrichedData, `${filename}.csv`);
      break;
    case 'json':
      exportToJSON({ 
        ledgerEntries: enrichedData, 
        summary: {
          totalEntries: enrichedData.length,
          totalCredits: ledgerEntries.filter(e => e.type === 'credit').reduce((sum, e) => sum + parseFloat(e.amountPKR || '0'), 0),
          totalDebits: ledgerEntries.filter(e => e.type === 'debit').reduce((sum, e) => sum + parseFloat(e.amountPKR || '0'), 0)
        },
        exportedAt: new Date().toISOString() 
      }, `${filename}.json`);
      break;
    case 'excel':
      exportToExcel(enrichedData, `${filename}.xls`);
      break;
  }
};

export const exportDashboardStats = (
  stats: any,
  invoices: any[],
  payments: any[],
  students: any[],
  format: 'csv' | 'json' | 'excel'
) => {
  const dashboardData = {
    summary: {
      'Total Invoices': stats.totalInvoices,
      'Commission Received PKR': stats.commissionReceived,
      'Pending Payments PKR': stats.pendingPayments,
      'Active Students': stats.activeStudents,
      'Unpaid Invoices': stats.unpaidInvoicesCount
    },
    details: {
      invoicesCount: invoices.length,
      paymentsCount: payments.length,
      studentsCount: students.length,
      generatedAt: format(new Date(), 'yyyy-MM-dd HH:mm:ss')
    }
  };

  const filename = `dashboard-export-${format(new Date(), 'yyyy-MM-dd')}`;
  
  switch (format) {
    case 'csv':
      const csvData = Object.entries(dashboardData.summary).map(([key, value]) => ({ Metric: key, Value: value }));
      exportToCSV(csvData, `${filename}.csv`);
      break;
    case 'json':
      exportToJSON(dashboardData, `${filename}.json`);
      break;
    case 'excel':
      const excelData = Object.entries(dashboardData.summary).map(([key, value]) => ({ Metric: key, Value: value }));
      exportToExcel(excelData, `${filename}.xls`);
      break;
  }
};