# M-Pesa Payment Integration Guide

## 🚀 Overview

This Computer Store Web project now includes full M-Pesa (Lipa na M-Pesa Online) payment integration. The backend is built with Node.js/Express, and the frontend handles payment processing with real-time status updates.

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- M-Pesa Business Account
- Consumer Key and Consumer Secret from Safaricom Developer Portal
- Business Short Code for Lipa na M-Pesa

## 🔧 Setup Instructions

### 1. Install Backend Dependencies

```bash
cd "c:\Users\KimAustin\Desktop\MY PROJECTS\Computer Store Web"
npm install
```

This installs:
- **express** - Web framework
- **axios** - HTTP client for M-Pesa API calls
- **dotenv** - Environment variable management
- **cors** - Cross-origin resource sharing
- **body-parser** - Request parsing

### 2. Configure Environment Variables

Create a `.env` file in the project root with your M-Pesa credentials:

```env
PORT=3000
NODE_ENV=development

# M-Pesa Configuration
MPESA_CONSUMER_KEY=your_consumer_key_here
MPESA_CONSUMER_SECRET=your_consumer_secret_here
MPESA_BUSINESS_SHORT_CODE=174379
MPESA_PASSKEY=bfb279f9aa9bdbcf158e97dd1a503b30
MPESA_ENVIRONMENT=sandbox

# URLs
MPESA_AUTH_URL=https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials
MPESA_STK_PUSH_URL=https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest
MPESA_CALLBACK_URL=https://yourdomain.com/api/mpesa/callback

# Store Details
STORE_NAME=Downtown Austin Tech
STORE_EMAIL=info@downtownaustintech.com
STORE_PHONE=+254712345678
```

### 3. Start the Backend Server

```bash
npm start
```

Or for development with auto-restart:

```bash
npm run dev  # Requires nodemon
```

The server will start on `http://localhost:3000`

### 4. Update Frontend API URL

In `dist/checkout.js`, update the API_BASE_URL if needed:

```javascript
const API_BASE_URL = 'http://localhost:3000/api';
```

For production, use your deployed server URL:

```javascript
const API_BASE_URL = 'https://api.yourdomain.com/api';
```

## 📁 Project Structure

```
Computer Store Web/
├── server.js                          # Main backend server
├── package.json                       # Node dependencies
├── .env                              # Environment variables (create this)
├── .env.example                      # Example environment file
├── services/
│   └── mpesaService.js               # M-Pesa API integration
├── routes/
│   └── mpesaRoutes.js                # Payment endpoints
├── dist/
│   ├── checkout.html                 # Checkout page
│   ├── checkout.js                   # Checkout logic
│   ├── checkout.css                  # Checkout styles
│   ├── cart.js                       # Cart management
│   ├── index.html                    # Home page
│   ├── shop.html                     # Shop page
│   ├── offer.html                    # Offers page
│   └── contact.html                  # Contact page
└── README.md                         # This file
```

## 🔌 API Endpoints

### 1. Initiate Payment

**Endpoint:** `POST /api/mpesa/initiate-payment`

**Request Body:**
```json
{
  "phoneNumber": "+254712345678",
  "amount": 10000,
  "orderId": "ORD-1234567890",
  "customerName": "John Doe",
  "items": [
    {
      "id": "product-1",
      "name": "MacBook Pro",
      "price": 2124,
      "quantity": 1
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment initiated. Please enter your M-Pesa PIN on your phone.",
  "data": {
    "checkoutRequestId": "ws_CO_DMZ_xxxxx",
    "merchantRequestId": "xxxx-xxxx-xxxx-xxxx",
    "orderId": "ORD-1234567890",
    "amount": 10000
  }
}
```

### 2. M-Pesa Callback

**Endpoint:** `POST /api/mpesa/callback`

Receives payment confirmation from M-Pesa. This is automatically called by Safaricom servers.

### 3. Check Payment Status

**Endpoint:** `GET /api/mpesa/check-payment/:orderId`

**Response:**
```json
{
  "success": true,
  "data": {
    "orderId": "ORD-1234567890",
    "status": "completed",
    "amount": 10000,
    "resultDesc": "The service request has been processed successfully.",
    "transactionId": "PLD1234567890",
    "createdAt": "2025-01-17T10:30:00Z",
    "completedAt": "2025-01-17T10:35:00Z"
  }
}
```

### 4. Get All Transactions

**Endpoint:** `GET /api/mpesa/transactions`

Returns all transactions processed by the system (for admin panel).

### 5. Health Check

**Endpoint:** `GET /api/health`

Returns server status.

## 💳 How Payment Flow Works

### User Perspective:

1. **Add Items to Cart** - Browse and add products
2. **Click Checkout** - View order summary and enter details
3. **Enter M-Pesa Phone** - Provide M-Pesa registered phone number
4. **Submit Payment** - Click "Proceed to Payment"
5. **Enter M-Pesa PIN** - Approve payment on phone (STK push)
6. **Confirmation** - Receive order confirmation

### Technical Flow:

```
Frontend (checkout.js)
    ↓
POST /api/mpesa/initiate-payment
    ↓
Backend (mpesaService.js)
    ↓
Generate Access Token (Safaricom OAuth)
    ↓
Send STK Push Request (Lipa na M-Pesa)
    ↓
M-Pesa sends prompt to customer phone
    ↓
Frontend polls /api/mpesa/check-payment
    ↓
M-Pesa sends callback to /api/mpesa/callback
    ↓
Backend stores transaction status
    ↓
Frontend receives confirmation
    ↓
Order completed & cart cleared
```

## 🔒 Security Features

- **HTTPS Required**: Use HTTPS in production
- **Credential Protection**: Store credentials in `.env` file (never commit to git)
- **Token Caching**: Access tokens cached to minimize API calls
- **Phone Validation**: Phone numbers validated and formatted before processing
- **Callback Verification**: M-Pesa callbacks processed and logged
- **Amount Validation**: Amounts must be between KSH 1 and KSH 150,000

## 🧪 Testing

### Using Sandbox Environment

The default setup uses Safaricom's sandbox environment for testing:

**Test Phone Number:** `254712345678`
**Test Amount:** Any amount between KSH 1 - 150,000

When you initiate payment:
1. STK prompt will appear on test phone
2. You must approve it manually
3. Payment status updates automatically

### Using Production Environment

To switch to production:

1. Update `.env`:
   ```env
   MPESA_ENVIRONMENT=production
   MPESA_AUTH_URL=https://api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials
   MPESA_STK_PUSH_URL=https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest
   ```

2. Update callback URL to your production domain

3. Ensure HTTPS is enabled

## 📊 Monitoring & Logs

### Console Logs

The backend logs important events:

```bash
✓ Payment successful for Order ORD-1234567890:
  amount: 10000
  transactionId: PLD1234567890
  phoneNumber: 254712345678
```

### Transaction Storage

All transactions are stored in memory (for development). In production, implement database storage:

```javascript
// Replace in memory storage with database
// Example: MongoDB, PostgreSQL, etc.
db.transactions.insert({ orderId, status, amount, ... })
```

## 🐛 Troubleshooting

### Issue: "Failed to generate M-Pesa access token"

**Solution:**
- Verify Consumer Key and Consumer Secret in `.env`
- Check internet connectivity
- Ensure M-Pesa account is active

### Issue: STK Push not appearing on phone

**Solution:**
- Verify phone number format (should be 254XXXXXXXXX)
- Ensure phone has M-Pesa service active
- Check if amount is within valid range (1-150,000)

### Issue: CORS errors

**Solution:**
- Update `MPESA_CALLBACK_URL` in `.env` to match your server domain
- Enable CORS for your frontend URL in production

### Issue: Callback not being received

**Solution:**
- Ensure your server is publicly accessible
- Update callback URL to public domain (not localhost)
- Check firewall/security group settings
- Verify POST endpoint is correctly implemented

## 📚 Resources

- [Safaricom Developer Portal](https://developer.safaricom.co.ke/)
- [Lipa na M-Pesa API Documentation](https://developer.safaricom.co.ke/apis)
- [M-Pesa Integration Guide](https://www.safaricom.co.ke/business/m-pesa-business-products)

## 🚀 Next Steps

1. **Database Integration**: Store orders and transactions in MongoDB/PostgreSQL
2. **Email Notifications**: Send order confirmations and receipts
3. **Admin Dashboard**: Track orders, payments, and inventory
4. **Invoice Generation**: Auto-generate and email invoices
5. **Refund Processing**: Implement M-Pesa B2C for refunds
6. **Analytics**: Track payment metrics and trends

## 📝 Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| PORT | Server port | 3000 |
| NODE_ENV | Environment | development / production |
| MPESA_CONSUMER_KEY | M-Pesa API key | xxxxx |
| MPESA_CONSUMER_SECRET | M-Pesa API secret | xxxxx |
| MPESA_BUSINESS_SHORT_CODE | M-Pesa short code | 174379 |
| MPESA_PASSKEY | M-Pesa pass key | xxxxx |
| MPESA_ENVIRONMENT | Safaricom environment | sandbox / production |
| MPESA_CALLBACK_URL | Payment callback URL | https://yourdomain.com/api/mpesa/callback |

## 📞 Support

For issues or questions regarding:
- **M-Pesa Integration**: Contact Safaricom Support
- **Frontend Issues**: Check console for errors
- **Backend Issues**: Check server logs

## ✅ Checklist

- [ ] Node.js installed
- [ ] npm dependencies installed
- [ ] `.env` file created with credentials
- [ ] Backend server running on port 3000
- [ ] Frontend API URL updated
- [ ] M-Pesa credentials verified
- [ ] Callback URL configured
- [ ] Test payment completed successfully
- [ ] HTTPS enabled (production only)
- [ ] Database configured (optional)

---

**Last Updated:** January 17, 2026  
**Version:** 1.0.0
