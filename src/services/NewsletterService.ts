import ApiService from "./ApiService";

/**
 * NewsletterService
 * Encapsulates all Newsletter & Mailchimp registration logic.
 * Delegates API communication to the Node.js Express backend server via ApiService.
 */

export const NewsletterService = {
  /**
   * Subscribes an email address to the newsletter via Node.js backend server.
   *
   * @param {string} email - User's email address
   * @returns {Promise<{ success: boolean; code: "SUCCESS" | "ALREADY_SUBSCRIBED" | "ERROR"; message?: string }>}
   */
  async subscribe(email: string): Promise<{ success: boolean; code: "SUCCESS" | "ALREADY_SUBSCRIBED" | "ERROR"; message?: string }> {
    if (!email || typeof email !== "string" || !email.trim()) {
      return { success: false, code: "ERROR", message: "Email is required" };
    }

    const sanitizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(sanitizedEmail)) {
      return { success: false, code: "ERROR", message: "Invalid email format" };
    }

    try {
      const response = await ApiService.post("/newsletter/subscribe", {
        email: sanitizedEmail,
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data?.status === 1) {
        return { success: true, code: "SUCCESS" };
      }

      if (
        data?.code === "ALREADY_SUBSCRIBED" ||
        (data?.status === 0 &&
          typeof data?.message === "string" &&
          data.message.toLowerCase().includes("already"))
      ) {
        return { success: false, code: "ALREADY_SUBSCRIBED" };
      }

      return {
        success: false,
        code: "ERROR",
        message: data?.message || "Subscription failed",
      };
    } catch (error) {
      // Silent catch for subscription error
      return { success: false, code: "ERROR" };
    }
  },

  /**
   * Non-blocking registration helper for user signup.
   * Ensures account creation succeeds even if Mailchimp API fails or times out.
   *
   * @param {string} email - User's email address
   */
  async subscribeSafely(email: string): Promise<void> {
    try {
      await this.subscribe(email);
    } catch (error) {
      // Silent catch for non-blocking registration failed during signup
    }
  },
};

export default NewsletterService;
