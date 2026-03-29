import twilio from 'twilio';
import { config } from '../config/env.js';

class TwilioService {
  private client: twilio.Twilio | null = null;
  private isEnabled: boolean = false;

  constructor() {
    if (config.twilio.accountSid && config.twilio.authToken) {
      this.client = twilio(config.twilio.accountSid, config.twilio.authToken);
      this.isEnabled = true;
      console.log('✓ Twilio SMS Service initialized successfully');
    } else {
      console.warn('⚠ Twilio configuration missing, SMS alerts disabled');
    }
  }

  async sendFinancialAlert(toNumber: string, message: string): Promise<boolean> {
    if (!this.isEnabled || !this.client) {
      console.log('Twilio is disabled. Mock SMS to', toNumber, 'Message:', message);
      return false; // Return false but simulate in logs
    }

    try {
      // In development, prefer sending to the configured test number to prevent exhausting limits
      // If config.twilio.testToNumber is populated, override the toNumber
      const targetNumber = config.app.env === 'development' && config.twilio.testToNumber 
          ? config.twilio.testToNumber 
          : toNumber;

      if (!targetNumber) {
         console.warn("No target number provided for Twilio alert.");
         return false;
      }

      await this.client.messages.create({
        body: message,
        from: config.twilio.phoneNumber,
        to: targetNumber
      });
      return true;
    } catch (error) {
      console.error('✗ Failed to send Twilio SMS:', error);
      return false;
    }
  }
}

export const twilioService = new TwilioService();
