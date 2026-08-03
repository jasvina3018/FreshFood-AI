const ExcelReporter = require('../reports/excel_reporter');
const testAuthAndNavigation = require('./test_auth_and_navigation');
const testFoodScanner = require('./test_food_scanner');
const testInventoryAndAnalytics = require('./test_inventory_and_analytics');

/**
 * Master Selenium Web E2E Test Suite Runner
 */
async function runWebE2E() {
  console.log('\n==================================================');
  console.log('🚀 STARTING SELENIUM WEB E2E AUTOMATION TEST SUITE');
  console.log('==================================================');

  const reporter = new ExcelReporter('Fresh AI — Selenium Web E2E Test Analysis Report');

  try {
    await testAuthAndNavigation(reporter);
    await testFoodScanner(reporter);
    await testInventoryAndAnalytics(reporter);
  } catch (err) {
    console.error('Fatal Web E2E Runner Error:', err);
  }

  const reportFile = await reporter.generateReport();
  console.log(`✨ Web E2E Testing Completed! Report: ${reportFile}`);
}

if (require.main === module) {
  runWebE2E();
}

module.exports = runWebE2E;
