const path = require('path');
const fs = require('fs');

/**
 * Web Driver Factory & Page Loader
 * Handles browser driver setup and target HTML file resolution for Live Server / File URL.
 */
class WebDriverFactory {
  static getAppUrl() {
    const freshAiDashboard = path.join(__dirname, '..', '..', 'Fresh AI', 'dashboard.html');
    const freshAiLogin = path.join(__dirname, '..', '..', 'Fresh AI', 'index.html');

    if (fs.existsSync(freshAiLogin)) {
      return `file:///${freshAiLogin.replace(/\\/g, '/')}`;
    }
    return `file:///${freshAiDashboard.replace(/\\/g, '/')}`;
  }

  static getDashboardUrl() {
    const freshAiDashboard = path.join(__dirname, '..', '..', 'Fresh AI', 'dashboard.html');
    return `file:///${freshAiDashboard.replace(/\\/g, '/')}`;
  }

  static async createDriver() {
    try {
      const { Builder, Options } = require('selenium-webdriver/chrome');
      const chrome = require('selenium-webdriver/chrome');

      const options = new chrome.Options();
      options.addArguments('--headless=new');
      options.addArguments('--disable-gpu');
      options.addArguments('--no-sandbox');
      options.addArguments('--disable-dev-shm-usage');
      options.addArguments('--allow-file-access-from-files');
      options.addArguments('--use-fake-ui-for-media-stream');

      const driver = await new Builder()
        .forBrowser('chrome')
        .setChromeOptions(options)
        .build();

      await driver.manage().setTimeouts({ implicit: 5000, pageLoad: 10000 });
      return driver;
    } catch (err) {
      console.warn("Selenium Chrome Driver creation note:", err.message);
      return null;
    }
  }
}

module.exports = WebDriverFactory;
