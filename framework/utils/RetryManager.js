class RetryManager {
  async retry(page, oldLocator, newLocator, options = {}) {
    const { timeout = 5000 } = options;
    const result = {
      oldLocator,
      newLocator,
      attemptedAt: new Date().toISOString(),
      success: false,
      error: null,
    };

    try {
      const handle = await page.waitForSelector(newLocator, { timeout });
      if (handle) {
        result.success = true;
      }
    } catch (error) {
      result.error = error.message;
    }

    return result;
  }
}

module.exports = { RetryManager };
