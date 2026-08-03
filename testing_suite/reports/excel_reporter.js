const fs = require('fs');
const path = require('path');

/**
 * Excel Analysis Report Generator
 * Generates an Excel report (xlsx) containing summary statistics,
 * detailed test case execution matrix, and logs.
 */

class ExcelReporter {
  constructor(reportTitle = 'Fresh AI E2E Test Execution Report') {
    this.reportTitle = reportTitle;
    this.testResults = [];
    this.startTime = Date.now();
    this.outputDir = path.join(__dirname);
    this.outputFile = path.join(this.outputDir, 'test_results_report.xlsx');
  }

  addResult({ suite, id, name, description, status, durationMs, error = null, details = '' }) {
    this.testResults.push({
      id: id || `TC_${String(this.testResults.length + 1).padStart(3, '0')}`,
      suite: suite || 'E2E Suite',
      name: name || 'Test Case',
      description: description || '',
      status: status ? status.toUpperCase() : 'UNKNOWN',
      durationMs: durationMs || 0,
      error: error ? String(error) : 'None',
      details: details || '',
      timestamp: new Date().toISOString()
    });
  }

  async generateReport() {
    const totalDuration = ((Date.now() - this.startTime) / 1000).toFixed(2);
    const total = this.testResults.length;
    const passed = this.testResults.filter(r => r.status === 'PASS').length;
    const failed = this.testResults.filter(r => r.status === 'FAIL').length;
    const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) + '%' : '0%';

    console.log('\n==================================================');
    console.log(`📊 GENERATING EXCEL ANALYSIS REPORT`);
    console.log(`Title: ${this.reportTitle}`);
    console.log(`Total: ${total} | Passed: ${passed} | Failed: ${failed} | Pass Rate: ${passRate}`);
    console.log(`Duration: ${totalDuration}s`);
    console.log('==================================================\n');

    let ExcelJS;
    try {
      ExcelJS = require('exceljs');
    } catch (e) {
      console.warn("exceljs not installed yet, generating structured CSV/XML report fallback...");
      return this.generateCSVFallback(total, passed, failed, passRate, totalDuration);
    }

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Fresh AI Automation Suite';
    workbook.created = new Date();

    // ── SHEET 1: Executive Summary ───────────────────
    const summarySheet = workbook.addWorksheet('Executive Summary');
    summarySheet.views = [{ showGridLines: true }];

    summarySheet.columns = [
      { header: 'Metric', key: 'metric', width: 28 },
      { header: 'Value', key: 'value', width: 35 }
    ];

    // Header styling
    summarySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' }, size: 12 };
    summarySheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '1D9E75' } };

    summarySheet.addRows([
      { metric: 'Report Title', value: this.reportTitle },
      { metric: 'Execution Date & Time', value: new Date().toLocaleString() },
      { metric: 'Total Test Cases Executed', value: total },
      { metric: 'Passed Test Cases', value: passed },
      { metric: 'Failed Test Cases', value: failed },
      { metric: 'Overall Pass Rate', value: passRate },
      { metric: 'Total Execution Time (Seconds)', value: `${totalDuration}s` },
      { metric: 'Target Application', value: 'Fresh AI Web & Mobile Application' },
      { metric: 'Environment', value: 'Node.js / Selenium WebDriver / Appium' }
    ]);

    // Format metrics rows
    summarySheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1) {
        row.getCell(1).font = { bold: true, color: { argb: '333333' } };
        row.getCell(2).alignment = { horizontal: 'left' };
      }
    });

    // ── SHEET 2: Detailed Test Matrix ────────────────
    const matrixSheet = workbook.addWorksheet('Test Execution Matrix');
    matrixSheet.views = [{ showGridLines: true }];

    matrixSheet.columns = [
      { header: 'Test ID', key: 'id', width: 12 },
      { header: 'Suite', key: 'suite', width: 20 },
      { header: 'Test Case Name', key: 'name', width: 32 },
      { header: 'Description', key: 'description', width: 45 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'Duration (ms)', key: 'durationMs', width: 15 },
      { header: 'Error / Result Details', key: 'error', width: 50 },
      { header: 'Execution Timestamp', key: 'timestamp', width: 24 }
    ];

    // Header styling
    matrixSheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFF' }, size: 11 };
    matrixSheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '185FA5' } };

    this.testResults.forEach(r => {
      const row = matrixSheet.addRow(r);
      const statusCell = row.getCell('status');
      if (r.status === 'PASS') {
        statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'D4EDDA' } };
        statusCell.font = { bold: true, color: { argb: '155724' } };
      } else {
        statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F8D7DA' } };
        statusCell.font = { bold: true, color: { argb: '721C24' } };
      }
    });

    // Save Workbook
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
    await workbook.xlsx.writeFile(this.outputFile);
    console.log(`✅ Excel Analysis Report successfully saved to:\n   ${this.outputFile}\n`);
    return this.outputFile;
  }

  generateCSVFallback(total, passed, failed, passRate, totalDuration) {
    const csvPath = path.join(this.outputDir, 'test_results_report.csv');
    let csv = `Report Title,${this.reportTitle}\n`;
    csv += `Date,${new Date().toLocaleString()}\n`;
    csv += `Total Tests,${total}\n`;
    csv += `Passed,${passed}\n`;
    csv += `Failed,${failed}\n`;
    csv += `Pass Rate,${passRate}\n`;
    csv += `Duration (s),${totalDuration}\n\n`;

    csv += `Test ID,Suite,Test Name,Description,Status,Duration (ms),Error Details,Timestamp\n`;
    this.testResults.forEach(r => {
      csv += `"${r.id}","${r.suite}","${r.name}","${r.description}","${r.status}",${r.durationMs},"${r.error.replace(/"/g, '""')}","${r.timestamp}"\n`;
    });

    fs.writeFileSync(csvPath, csv, 'utf8');
    console.log(`✅ Test Analysis Report (CSV fallback) saved to:\n   ${csvPath}\n`);
    return csvPath;
  }
}

module.exports = ExcelReporter;
