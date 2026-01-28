const express = require('express');
const router = express.Router();
const MpesaService = require('../services/mpesaService');

const mpesa = new MpesaService();

// Store transactions in memory (use database in production)
const transactions = {};

// POST: Initiate M-Pesa payment
router.post('/initiate-payment', async (req, res) => {
  try {
    const { phoneNumber, amount, orderId, customerName, items } = req.body;

    // Validate input
    if (!phoneNumber || !amount || !orderId) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: phoneNumber, amount, orderId',
      });
    }

    // Validate amount
    if (amount < 1 || amount > 150000) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be between KSH 1 and KSH 150,000',
      });
    }

    // Initiate STK Push
    const stkPushResponse = await mpesa.stkPush(
      phoneNumber,
      amount,
      orderId,
      `${items?.length || 0} items - Order ${orderId}`
    );

    // Store transaction details
    transactions[orderId] = {
      orderId,
      phoneNumber: mpesa.formatPhoneNumber(phoneNumber),
      amount,
      customerName,
      items,
      checkoutRequestId: stkPushResponse.checkoutRequestId,
      merchantRequestId: stkPushResponse.merchantRequestId,
      status: 'pending',
      createdAt: new Date(),
    };

    res.json({
      success: true,
      message: 'Payment initiated. Please enter your M-Pesa PIN on your phone.',
      data: {
        checkoutRequestId: stkPushResponse.checkoutRequestId,
        merchantRequestId: stkPushResponse.merchantRequestId,
        orderId,
        amount,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// POST: M-Pesa Callback (Webhook)
router.post('/callback', (req, res) => {
  try {
    const callbackData = req.body.Body.stkCallback;

    const {
      MerchantRequestID,
      CheckoutRequestID,
      ResultCode,
      ResultDesc,
      CallbackMetadata,
    } = callbackData;

    // ResultCode: 0 = Success, 1 = Cancelled, other = Failed
    const isSuccessful = ResultCode === 0;

    // Extract callback data
    let callbackMetadata = {};
    if (CallbackMetadata) {
      CallbackMetadata.Item.forEach((item) => {
        callbackMetadata[item.Name] = item.Value;
      });
    }

    // Find transaction
    const orderId = Object.keys(transactions).find(
      (key) => transactions[key].checkoutRequestId === CheckoutRequestID
    );

    if (orderId) {
      transactions[orderId].status = isSuccessful ? 'completed' : 'failed';
      transactions[orderId].resultCode = ResultCode;
      transactions[orderId].resultDesc = ResultDesc;
      transactions[orderId].callbackData = callbackMetadata;
      transactions[orderId].completedAt = new Date();

      // Log successful payment
      if (isSuccessful) {
        console.log(`✓ Payment successful for Order ${orderId}:`, {
          amount: callbackMetadata.Amount,
          transactionId: callbackMetadata.MpesaReceiptNumber,
          phoneNumber: callbackMetadata.PhoneNumber,
        });
      }
    }

    // Always return 200 to acknowledge receipt
    res.json({ ResultCode: 0 });
  } catch (error) {
    console.error('Callback error:', error);
    res.json({ ResultCode: 0 }); // Acknowledge receipt despite error
  }
});

// GET: Check payment status
router.get('/check-payment/:orderId', (req, res) => {
  try {
    const { orderId } = req.params;
    const transaction = transactions[orderId];

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    res.json({
      success: true,
      data: {
        orderId: transaction.orderId,
        status: transaction.status, // pending, completed, failed
        amount: transaction.amount,
        resultDesc: transaction.resultDesc || 'Awaiting payment',
        transactionId: transaction.callbackData?.MpesaReceiptNumber || null,
        createdAt: transaction.createdAt,
        completedAt: transaction.completedAt || null,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// GET: Get all transactions (for admin)
router.get('/transactions', (req, res) => {
  try {
    const transactionList = Object.values(transactions).map((t) => ({
      orderId: t.orderId,
      customerName: t.customerName,
      phoneNumber: t.phoneNumber,
      amount: t.amount,
      status: t.status,
      createdAt: t.createdAt,
      completedAt: t.completedAt,
    }));

    res.json({
      success: true,
      count: transactionList.length,
      data: transactionList,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
