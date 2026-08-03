const ExcelReporter = require('../reports/excel_reporter');
const testMobileScanner = require('./test_mobile_scanner');

/**
 * Master Appium Mobile E2E Test Suite Runner
 */
async function runMobileE2E(reporterInstance = null) {
  console.log('\n==================================================');
  console.log('📱 STARTING APPIUM MOBILE E2E AUTOMATION TEST SUITE');
  console.log('==================================================');

  const reporter = reporterInstance || new ExcelReporter('Fresh AI — Appium Mobile E2E Test Analysis Report');

  try {
    await testMobileScanner(reporter);
  } catch (err) {
    console.error('Fatal Mobile E2E Runner Error:', err);
  }

  if (!reporterInstance) {
    const reportFile = await reporter.generateReport();
    console.log(`✨ Mobile E2E Testing Completed! Report: ${reportFile}`);
  }
}

if (require.main === module) {
  runMobileE2E();
}

module.exports = runMobileE2E;
