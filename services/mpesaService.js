const axios = require('axios');
const base64 = require('base64-js');

class MpesaService {
  constructor() {
    this.consumerKey = process.env.MPESA_CONSUMER_KEY;
    this.consumerSecret = process.env.MPESA_CONSUMER_SECRET;
    this.businessShortCode = process.env.MPESA_BUSINESS_SHORT_CODE;
    this.passkey = process.env.MPESA_PASSKEY;
    this.environment = process.env.MPESA_ENVIRONMENT || 'sandbox';
    this.accessToken = null;
    this.tokenExpiry = null;
  }

  // Generate access token
  async generateAccessToken() {
    try {
      // Check if token is still valid
      if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
        return this.accessToken;
      }

      const auth = Buffer.from(`${this.consumerKey}:${this.consumerSecret}`).toString('base64');

      const response = await axios.get(process.env.MPESA_AUTH_URL, {
        headers: {
          Authorization: `Basic ${auth}`,
        },
      });

      this.accessToken = response.data.access_token;
      this.tokenExpiry = Date.now() + (response.data.expires_in * 1000) - 5000; // Refresh 5 seconds before expiry

      return this.accessToken;
    } catch (error) {
      throw new Error(`Failed to generate M-Pesa access token: ${error.message}`);
    }
  }

  // Initiate STK Push (Lipa na M-Pesa Online)
  async stkPush(phoneNumber, amount, orderId, description) {
    try {
      const accessToken = await this.generateAccessToken();

      // Generate timestamp (YYYYMMDDHHmmss)
      const timestamp = this.getTimestamp();

      // Generate password (Base64 encoded: BusinessShortCode + Passkey + Timestamp)
      const password = Buffer.from(
        `${this.businessShortCode}${this.passkey}${timestamp}`
      ).toString('base64');

      // Ensure phone number is in correct format (254XXXXXXXXX)
      const formattedPhone = this.formatPhoneNumber(phoneNumber);

      const stkPushRequest = {
        BusinessShortCode: this.businessShortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: Math.round(amount), // M-Pesa accepts integers only
        PartyA: formattedPhone,
        PartyB: this.businessShortCode,
        PhoneNumber: formattedPhone,
        CallBackURL: process.env.MPESA_CALLBACK_URL,
        AccountReference: `ORDER-${orderId}`,
        TransactionDesc: description || 'Computer Store Purchase',
      };

      const response = await axios.post(
        process.env.MPESA_STK_PUSH_URL,
        stkPushRequest,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return {
        success: true,
        checkoutRequestId: response.data.CheckoutRequestID,
        responseCode: response.data.ResponseCode,
        responseDescription: response.data.ResponseDescription,
        merchantRequestId: response.data.MerchantRequestID,
      };
    } catch (error) {
      throw new Error(`STK Push failed: ${error.response?.data?.errorMessage || error.message}`);
    }
  }

  // Query STK Push Status
  async queryTransactionStatus(merchantRequestId, checkoutRequestId) {
    try {
      const accessToken = await this.generateAccessToken();
      const timestamp = this.getTimestamp();

      const password = Buffer.from(
        `${this.businessShortCode}${this.passkey}${timestamp}`
      ).toString('base64');

      const queryRequest = {
        BusinessShortCode: this.businessShortCode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: checkoutRequestId,
      };

      const response = await axios.post(
        `https://${this.environment === 'sandbox' ? 'sandbox' : 'api'}.safaricom.co.ke/mpesa/stkpushquery/v1/query`,
        queryRequest,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error) {
      throw new Error(`Query transaction failed: ${error.message}`);
    }
  }

  // Format phone number to 254XXXXXXXXX format
  formatPhoneNumber(phone) {
    // Remove any non-digit characters
    const cleaned = phone.replace(/\D/g, '');

    // If starts with 0, replace with 254
    if (cleaned.startsWith('0')) {
      return '254' + cleaned.substring(1);
    }

    // If already has 254, keep as is
    if (cleaned.startsWith('254')) {
      return cleaned;
    }

    // Otherwise prepend 254
    return '254' + cleaned;
  }

  // Generate timestamp in YYYYMMDDHHmmss format
  getTimestamp() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const date = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    return `${year}${month}${date}${hours}${minutes}${seconds}`;
  }
}

module.exports = MpesaService;
