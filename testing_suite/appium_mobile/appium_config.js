const path = require('path');

/**
 * Appium Mobile Test Capabilities & Configuration
 * Dedicated mobile testing setup for Android/iOS & Mobile Web Emulation.
 */
const appiumConfig = {
  // Local or Cloud Appium Server Host
  host: process.env.APPIUM_HOST || '127.0.0.1',
  port: parseInt(process.env.APPIUM_PORT || '4723'),
  path: '/wd/hub',

  // Desired Capabilities for Mobile Web / Hybrid App Testing
  capabilities: {
    // Android Chrome Capabilities
    androidChrome: {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': 'Android Emulator',
      browserName: 'Chrome',
      'appium:allowTestPackages': true,
      'appium:chromedriverAutodownload': true,
      'appium:ensureWebviewsHavePages': true,
      'appium:nativeWebScreenshot': true,
      'appium:newCommandTimeout': 3600
    },

    // iOS Safari Capabilities
    iOSSafari: {
      platformName: 'iOS',
      'appium:automationName': 'XCUITest',
      'appium:deviceName': 'iPhone 15 Simulator',
      'appium:platformVersion': '17.0',
      browserName: 'Safari'
    },

    // Mobile Viewport Emulation Settings
    mobileEmulation: {
      deviceName: 'Pixel 7',
      viewport: {
        width: 412,
        height: 915,
        deviceScaleFactor: 2.6,
        isMobile: true,
        hasTouch: true
      }
    }
  }
};

module.exports = appiumConfig;
