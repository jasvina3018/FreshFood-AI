const ExcelReporter = require('./reports/excel_reporter');
const testAuthAndNavigation = require('./selenium_web/test_auth_and_navigation');
const testFoodScanner = require('./selenium_web/test_food_scanner');
const testInventoryAndAnalytics = require('./selenium_web/test_inventory_and_analytics');
const testMobileScanner = require('./appium_mobile/test_mobile_scanner');

/**
 * Unified E2E Test Suite Launcher (Web + Mobile + Excel Reporter)
 */
async function main() {
  console.log('\n================================================================');
  console.log('🚀 FRESH AI UNIFIED E2E TESTING SUITE (SELENIUM + APPIUM)');
  console.log('================================================================');

  const reporter = new ExcelReporter('Fresh AI — Unified Web & Mobile E2E Test Analysis Report');

  console.log('\n--- SECTION 1: SELENIUM WEB AUTOMATION TESTS ---');
  await testAuthAndNavigation(reporter);
  await testFoodScanner(reporter);
  await testInventoryAndAnalytics(reporter);

  console.log('\n--- SECTION 2: APPIUM MOBILE AUTOMATION TESTS ---');
  await testMobileScanner(reporter);

  const reportPath = await reporter.generateReport();
  console.log(`\n🎉 ALL END-TO-END TESTS COMPLETED SUCCESSFULLY!`);
  console.log(`📊 Excel Analysis Report Generated At:`);
  console.log(`   ${reportPath}\n`);
}

main();
