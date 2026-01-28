# 🚀 Quick Start Guide - M-Pesa Payment Integration

## 5-Minute Setup

### Step 1: Install Dependencies
```bash
cd "c:\Users\KimAustin\Desktop\MY PROJECTS\Computer Store Web"
npm install
```

### Step 2: Create .env File
Create a new file named `.env` in the project root with your M-Pesa credentials:

```env
PORT=3000
NODE_ENV=development

MPESA_CONSUMER_KEY=your_key_from_safaricom
MPESA_CONSUMER_SECRET=your_secret_from_safaricom
MPESA_BUSINESS_SHORT_CODE=174379
MPESA_PASSKEY=bfb279f9aa9bdbcf158e97dd1a503b30
MPESA_ENVIRONMENT=sandbox

MPESA_AUTH_URL=https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials
MPESA_STK_PUSH_URL=https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest
MPESA_CALLBACK_URL=https://yourdomain.com/api/mpesa/callback

STORE_NAME=Downtown Austin Tech
STORE_EMAIL=info@downtownaustintech.com
STORE_PHONE=+254712345678
```

### Step 3: Start the Server
```bash
npm start
```

You should see:
```
╔════════════════════════════════════════════════════════════╗
║     Computer Store Payment Server with M-Pesa Integration  ║
╚════════════════════════════════════════════════════════════╝
  
  🚀 Server running on http://localhost:3000
  🔐 M-Pesa Environment: sandbox
```

### Step 4: Test the Flow

1. Open `http://localhost/dist/shop.html` in your browser
2. Add products to cart
3. Click checkout button in cart
4. Fill in the checkout form with:
   - Name: Any name
   - Email: your@email.com
   - Phone: +254712345678 (test phone)
   - Address: Any address
5. Click "Proceed to Payment"
6. Approve the STK prompt (if using test phone)
7. Payment confirmation appears

## 📁 Key Files

| File | Purpose |
|------|---------|
| `server.js` | Main backend server |
| `services/mpesaService.js` | M-Pesa API integration logic |
| `routes/mpesaRoutes.js` | Payment API endpoints |
| `dist/checkout.html` | Checkout page UI |
| `dist/checkout.js` | Checkout payment logic |
| `dist/checkout.css` | Checkout styles |
| `dist/cart.js` | Shopping cart (updated with checkout link) |

## 🔑 Getting M-Pesa Credentials

1. Go to [Safaricom Developer Portal](https://developer.safaricom.co.ke/)
2. Create an account / Login
3. Create a new app
4. Select "Lipa na M-Pesa Online" API
5. Copy your:
   - **Consumer Key**
   - **Consumer Secret**
6. Register your callback URL

## 💡 How It Works

### Payment Flow
```
User → Cart → Checkout Form → Backend → M-Pesa API → STK Prompt → Phone
                                 ↓
                           Poll Status ← Callback ← M-Pesa
                                 ↓
                          Order Confirmation
```

### Key Components

**Frontend (checkout.js)**
- Collects customer and payment information
- Calls backend to initiate payment
- Polls for payment status
- Shows success/failure messages

**Backend (server.js + mpesaService.js)**
- Generates M-Pesa access token
- Initiates STK Push request
- Receives payment callbacks
- Stores transaction data

**M-Pesa API**
- Generates access token
- Sends STK prompt to phone
- Sends payment confirmation callback

## 🧪 Test Scenarios

### Successful Payment
- Phone: +254712345678
- Amount: Any value 1-150,000 KSH
- Action: Approve STK prompt
- Result: "Payment Successful" message

### Test with Real Phone
- Replace +254712345678 with your actual M-Pesa phone
- Amount will be charged
- You'll receive M-Pesa prompt to approve

### Common Test Amounts
- KSH 100 - Minimum
- KSH 5,000 - Medium
- KSH 50,000 - Large order
- KSH 150,000 - Maximum

## 🐛 Debugging

### Check Backend Logs
```bash
# If npm start is running, you'll see logs like:
✓ Payment successful for Order ORD-1234567890:
  amount: 10000
  transactionId: PLD1234567890
  phoneNumber: 254712345678
```

### Check Browser Console
Press `F12` → Console tab to see frontend errors

### Test API Directly
```bash
# Using curl
curl -X GET http://localhost:3000/api/health

# Should return:
# {"status":"Server is running","timestamp":"2025-01-17T..."}
```

## 📲 Next Steps

1. **Test Payment**: Complete a test payment to verify setup
2. **Update Callback URL**: When you have a public domain, update in `.env`
3. **Go Live**: Switch from sandbox to production credentials
4. **Database Setup**: Store orders in a real database (MongoDB/PostgreSQL)
5. **Email Setup**: Send order confirmations via email
6. **Admin Dashboard**: Build dashboard to view orders/payments

## 🆘 Troubleshooting Quick Links

**Problem: "Cannot connect to API"**
- Is backend running? Check if server is on port 3000
- Is frontend API_BASE_URL correct? Check checkout.js

**Problem: "M-Pesa credentials error"**
- Did you create .env file? 
- Are Consumer Key/Secret correct?
- Are they from the right Safaricom app?

**Problem: "STK not appearing on phone"**
- Is phone number in format +254XXXXXXXXX?
- Does phone have M-Pesa service?
- Is amount between 1-150,000?

**Problem: "Callback not working"**
- Is your server publicly accessible?
- Did you update MPESA_CALLBACK_URL?
- Check server logs for errors

## 📞 Getting Help

1. Check `MPESA_INTEGRATION_GUIDE.md` for detailed documentation
2. Check browser console (F12) for errors
3. Check server terminal for logs
4. Visit [Safaricom Developer Portal](https://developer.safaricom.co.ke/) docs

## ✅ Verification Checklist

```
☐ npm install completed without errors
☐ .env file created with credentials
☐ npm start runs without errors
☐ Backend shows "Server running" message
☐ http://localhost:3000/api/health returns status
☐ Frontend can reach checkout page
☐ Cart redirects to checkout.html
☐ Payment form loads all fields
☐ Test payment can be initiated
```

## 🎉 Success!

Once setup is complete, you'll have:
- ✅ Fully functional shopping cart
- ✅ Checkout page with form validation
- ✅ M-Pesa payment integration
- ✅ Real-time payment status updates
- ✅ Order confirmation system

---

**Need Help?** Refer to MPESA_INTEGRATION_GUIDE.md for detailed documentation.

**Last Updated:** January 17, 2026
