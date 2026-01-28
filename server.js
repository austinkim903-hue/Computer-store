require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const axios = require('axios');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;
const DEMO_MODE = process.env.DEMO_MODE === 'true';

// M-Pesa Credentials from .env
const CONSUMER_KEY = process.env.CONSUMER_KEY;
const CONSUMER_SECRET = process.env.CONSUMER_SECRET;
const BUSINESS_SHORT_CODE = process.env.BUSINESS_SHORT_CODE || '174379';
const PASSKEY = process.env.PASSKEY;
const CALLBACK_URL = process.env.CALLBACK_URL;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(cors());
app.use(express.static(path.join(__dirname, 'dist')));

// Store for transaction data
const transactions = {};

console.log('\n╔════════════════════════════════════════════════════════════╗');
console.log('║     Computer Store Payment Server with M-Pesa Integration  ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');
console.log(`  🚀 Server running on http://localhost:${PORT}`);
console.log(`  🔐 M-Pesa Sandbox Environment`);
console.log(`  📍 Callback URL: ${CALLBACK_URL}`);
console.log('\n  Available Endpoints:');
console.log('  ├─ POST   /api/mpesa/initiate-payment');
console.log('  ├─ POST   /api/mpesa/callback');
console.log('  ├─ GET    /api/mpesa/check-payment/:orderId');
console.log('  ├─ GET    /api/mpesa/transactions');
console.log('  └─ GET    /api/health\n');
console.log('  📱 M-Pesa Integration Ready!\n');

// ================= HELPER FUNCTIONS =================

/**
 * Get Access Token from M-Pesa
 */
async function getAccessToken() {
  try {
    const url = 'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials';
    const auth = 'Basic ' + Buffer.from(CONSUMER_KEY + ':' + CONSUMER_SECRET).toString('base64');
    
    const response = await axios.get(url, {
      headers: {
        Authorization: auth
      }
    });
    
    console.log('✅ Access token obtained');
    return response.data.access_token;
  } catch (error) {
    console.error('❌ Error getting access token:', error.response?.data || error.message);
    throw new Error('Failed to get M-Pesa access token');
  }
}

/**
 * Generate timestamp (YYYYMMDDHHmmss)
 */
function getTimestamp() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  
  return `${year}${month}${day}${hours}${minutes}${seconds}`;
}

/**
 * Generate password (Base64 encoded: BusinessShortCode + Passkey + Timestamp)
 */
function generatePassword(timestamp) {
  const str = BUSINESS_SHORT_CODE + PASSKEY + timestamp;
  return Buffer.from(str).toString('base64');
}

/**
 * Format phone number to 254XXXXXXXXX
 */
function formatPhone(phone) {
  let cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.startsWith('0')) {
    return '254' + cleaned.substring(1);
  }
  
  if (cleaned.startsWith('254')) {
    return cleaned;
  }
  
  return '254' + cleaned;
}

// ================= API ROUTES =================

/**
 * POST /api/mpesa/initiate-payment
 * Initiate STK Push
 */
app.post('/api/mpesa/initiate-payment', async (req, res) => {
  try {
    const { phoneNumber, amount, orderID, customerName, customerEmail } = req.body;

    console.log('📞 Payment Initiation Request:', { phoneNumber, amount, orderID });

    // Validate input
    if (!phoneNumber || !amount || !orderID) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Format phone
    const phone = formatPhone(phoneNumber);
    const parsedAmount = parseInt(amount);

    // ============ DEMO MODE ============
    if (DEMO_MODE) {
      console.log('🎭 DEMO MODE - Simulating M-Pesa payment');
      
      const checkoutRequestID = `DEMO-${Date.now()}`;
      const merchantRequestID = `DEMO-MR-${Date.now()}`;
      
      // Store transaction as successful
      transactions[orderID] = {
        orderID,
        phoneNumber: phone,
        amount: parsedAmount,
        customerName,
        customerEmail,
        checkoutRequestID,
        merchantRequestID,
        status: 'completed',
        timestamp: new Date(),
        resultDesc: 'Demo - Payment successful (simulated)'
      };

      console.log('✅ Demo payment completed');

      return res.json({
        success: true,
        message: '🎭 DEMO: Payment successful (simulated)',
        data: {
          checkoutRequestID,
          merchantRequestID
        }
      });
    }

    // ============ REAL M-PESA MODE ============
    // Get access token
    const accessToken = await getAccessToken();

    // Generate timestamp and password
    const timestamp = getTimestamp();
    const password = generatePassword(timestamp);

    // Prepare STK Push request
    const stkPushRequest = {
      BusinessShortCode: BUSINESS_SHORT_CODE,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: parsedAmount,
      PartyA: phone,
      PartyB: BUSINESS_SHORT_CODE,
      PhoneNumber: phone,
      CallBackURL: CALLBACK_URL,
      AccountReference: orderID,
      TransactionDesc: `Computer Store Order ${orderID}`
    };

    console.log('📤 Sending STK Push to M-Pesa...');

    // Send STK Push
    const response = await axios.post(
      'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
      stkPushRequest,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('✅ STK Push sent successfully');
    console.log('Response Code:', response.data.ResponseCode);

    // Store transaction
    transactions[orderID] = {
      orderID,
      phoneNumber: phone,
      amount: parsedAmount,
      customerName,
      customerEmail,
      checkoutRequestID: response.data.CheckoutRequestID,
      merchantRequestID: response.data.MerchantRequestID,
      status: 'pending',
      timestamp: new Date()
    };

    res.json({
      success: true,
      message: 'STK Push sent successfully. Please enter your M-Pesa PIN.',
      data: {
        checkoutRequestID: response.data.CheckoutRequestID,
        merchantRequestID: response.data.MerchantRequestID
      }
    });

  } catch (error) {
    console.error('❌ Payment Initiation Error:', error.message);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * POST /api/mpesa/callback
 * M-Pesa Callback Handler
 */
app.post('/api/mpesa/callback', (req, res) => {
  try {
    console.log('📬 M-Pesa Callback Received');

    if (req.body?.Body?.stkCallback) {
      const stkCallback = req.body.Body.stkCallback;
      const checkoutRequestID = stkCallback.CheckoutRequestID;
      const resultCode = stkCallback.ResultCode;
      const resultDesc = stkCallback.ResultDesc;

      // Find transaction
      const orderId = Object.keys(transactions).find(
        key => transactions[key].checkoutRequestID === checkoutRequestID
      );

      if (orderId) {
        if (resultCode === 0) {
          transactions[orderId].status = 'completed';
          transactions[orderId].resultDesc = resultDesc;
          
          // Extract metadata
          if (stkCallback.CallbackMetadata) {
            const metadata = {};
            stkCallback.CallbackMetadata.Item.forEach(item => {
              metadata[item.Name] = item.Value;
            });
            transactions[orderId].mpesaDetails = metadata;
          }

          console.log('✅ Payment Successful for Order:', orderId);
        } else {
          transactions[orderId].status = 'failed';
          transactions[orderId].resultDesc = resultDesc;
          console.log('❌ Payment Failed for Order:', orderId, resultDesc);
        }
      }

      // Save callback to file for logging
      fs.writeFile('mpesa-callback.json', JSON.stringify(req.body, null, 2), (err) => {
        if (err) console.error('Error saving callback:', err);
      });
    }

    // M-Pesa expects 200 response
    res.json({ 
      success: true,
      ResultCode: 0,
      ResultDesc: 'Callback received'
    });

  } catch (error) {
    console.error('❌ Callback Error:', error.message);
    res.json({ 
      success: false,
      ResultCode: 1,
      ResultDesc: 'Error processing callback'
    });
  }
});

/**
 * GET /api/mpesa/check-payment/:orderId
 */
app.get('/api/mpesa/check-payment/:orderId', (req, res) => {
  try {
    const { orderId } = req.params;
    const transaction = transactions[orderId];

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.json({
      success: true,
      data: {
        orderId: transaction.orderID,
        status: transaction.status,
        amount: transaction.amount,
        timestamp: transaction.timestamp
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * GET /api/mpesa/transactions
 */
app.get('/api/mpesa/transactions', (req, res) => {
  try {
    res.json({
      success: true,
      count: Object.keys(transactions).length,
      data: transactions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

/**
 * GET /api/health
 */
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date()
  });
});

// Serve SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}\n`);
});

module.exports = app;

// M-Pesa API URLs (Sandbox)
const AUTH_URL = 'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials';
const STK_PUSH_URL = 'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest';
const TRANSACTION_STATUS_URL = 'https://sandbox.safaricom.co.ke/mpesa/transactionstatus/v1/query';

