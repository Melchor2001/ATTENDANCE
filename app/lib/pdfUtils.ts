import * as Print from 'expo-print';
import { Alert } from 'react-native';

/**
 * Directly invokes the native OS Print UI overlay sheet.
 * Bypasses local FileSystem storage folders to prevent directory access errors.
 */
export async function saveAndSharePdf(htmlContent: string, _fileName?: string) {
  try {
    // Directly opens the OS Print Manager overlay sheet
    await Print.printAsync({
      html: htmlContent,
    });
  } catch (e: any) {
    console.error('Print interface invocation failed:', e?.message || e);
    Alert.alert("Print Error", "Could not open the native print subsystem.");
  }
}

/**
 * Builds a dynamic, highly styled HTML document layout string from live Supabase metrics.
 */
export async function buildAttendancePdf(params: {
  rangeLabel: string;
  rows: Array<{ user_id: string; timestamp: string; status?: string | null }>;
}) {
  const { rangeLabel, rows } = params;

  // 1. Map dataset rows into native HTML elements dynamically
  const tableRowsHtml = rows
    .map((row, index) => {
      const dateFormatted = new Date(row.timestamp).toLocaleString();
      const currentStatus = row.status || 'Present';
      const statusColor = currentStatus.toLowerCase() === 'late' ? '#ffc107' : '#28a745';

      return `
        <tr>
          <td>${index + 1}</td>
          <td style="font-family: monospace; color: #555;">${row.user_id}</td>
          <td>${dateFormatted}</td>
          <td style="color: ${statusColor}; font-weight: bold;">${currentStatus.toUpperCase()}</td>
        </tr>
      `;
    })
    .join('');

  // 2. Wrap it inside a clean template canvas layout block
  const htmlTemplate = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Attendance Report</title>
      <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #333; padding: 20px; }
        .header { background-color: #1a2a6c; padding: 20px; border-radius: 8px; color: white; text-align: center; margin-bottom: 25px; }
        .header h1 { margin: 0; font-size: 24px; letter-spacing: 1px; }
        .header p { margin: 5px 0 0 0; font-size: 14px; opacity: 0.9; }
        .meta-info { margin-bottom: 15px; font-size: 12px; color: #666; font-weight: bold; }
        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border: 1px solid #ddd; padding: 12px 8px; text-align: left; font-size: 12px; }
        th { background-color: #f5f5f5; color: #1a2a6c; font-weight: bold; }
        tr:nth-child(even) { background-color: #fafafa; }
        .footer { margin-top: 40px; text-align: center; font-size: 10px; color: #aaa; border-top: 1px solid #eee; padding-top: 10px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>SMART ATTENDANCE MANAGEMENT SYSTEM</h1>
        <p>Administrative Activity Report Suite</p>
      </div>
      
      <div class="meta-info">
        <span>FILTER RANGE: ${rangeLabel}</span><br/>
        <span>GENERATED ON: ${new Date().toLocaleString()}</span><br/>
        <span>TOTAL RECORD COUNT: ${rows.length}</span>
      </div>

      <table>
        <thead>
          <tr>
            <th style="width: 5%;">#</th>
            <th style="width: 45%;">User (UID Reference)</th>
            <th style="width: 35%;">Log Timestamp</th>
            <th style="width: 15%;">Ledger Status</th>
          </tr>
        </thead>
        <tbody>
          ${tableRowsHtml || '<tr><td colspan="4" style="text-align:center;">No log data matches this range.</td></tr>'}
        </tbody>
      </table>

      <div class="footer">
        © 2026 Smart Attendance Core Systems. Internal Use Only Document Asset.
      </div>
    </body>
    </html>
  `;

  return htmlTemplate; // Returns raw HTML layout directly
}