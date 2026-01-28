# 🚀 Computer Store Web - Setup & Deployment Guide

## 📋 Project Overview

This is a complete e-commerce website for **Downtown Austin Tech** with:
- ✅ Multi-page website (Home, Shop, Offer, Contact)
- ✅ Shopping cart system with localStorage persistence
- ✅ M-Pesa payment integration (Lipa Na M-Pesa Online)
- ✅ Node.js backend with Express.js
- ✅ Responsive design for all devices
- ✅ Kenyan Shilling (KSH) currency

## 📦 Tech Stack

**Frontend:**
- HTML5
- CSS3 (Responsive Grid & Flexbox)
- Vanilla JavaScript (ES6+)
- Box Icons (Boxicons)

**Backend:**
- Node.js
- Express.js
- Axios (HTTP client)
- dotenv (Environment variables)
- CORS middleware

**Payment:**
- M-Pesa Lipa Na M-Pesa Online API (Sandbox)
- OAuth 2.0 authentication
- STK Push notifications

## 🔧 Prerequisites

Before setting up, ensure you have:
- **Node.js** (v14 or higher) - [Download](https://nodejs.org)
- **npm** (comes with Node.js)
- **M-Pesa Developer Account** - [Register](https://developer.safaricom.co.ke)
- **Text Editor/IDE** - VS Code recommended
- **Modern Web Browser**

## 📥 Installation Steps

### 1. Navigate to Project Directory
```bash
cd "c:\Users\KimAustin\Desktop\MY PROJECTS\Computer Store Web"
```

### 2. Install Dependencies
```bash
npm install
```

This installs:
- `express` - Web server framework
- `axios` - HTTP requests
- `cors` - Cross-origin requests
- `body-parser` - Parse JSON requests
- `dotenv` - Environment variables
- `nodemon` (dev) - Auto-reload on changes

### 3. Verify .env File
Check that `.env` file exists with M-Pesa credentials:
```bash
# Windows
type .env

# macOS/Linux
cat .env
```

If missing, create it with the values already provided in the root folder.

### 4. Start the Backend Server
```bash
# Development mode (with auto-reload)
npm run dev

# OR Production mode
npm start
```

✅ You should see:
```
🚀 Server running on http://localhost:3000
```

### 5. Open in Browser
Navigate to `http://localhost:3000` in your browser.

## 📂 Project Structure

```
Computer Store Web/
├── dist/                          # Frontend files (served to browser)
│   ├── index.html                # Homepage
│   ├── shop.html                 # Products page
│   ├── offer.html                # Promotions page
│   ├── contact.html              # Contact page
│   ├── checkout.html             # Payment page
│   ├── style.css                 # Main styles
│   ├── pages.css                 # Page-specific styles
│   ├── checkout.css              # Checkout form styles
│   ├── script.js                 # Main JavaScript
│   ├── cart.js                   # Shopping cart logic
│   ├── checkout.js               # Checkout & payment flow
│   ├── home.js                   # Homepage scripts
│   ├── shop.js                   # Shop page scripts
│   ├── offer.js                  # Offer page scripts
│   └── contact.js                # Contact page scripts
├── server.js                      # Express server & M-Pesa API routes
├── package.json                   # Project dependencies
├── .env                           # Environment variables (create this!)
├── .env.example                   # Example environment file
└── README.md                      # Project documentation
```

## 🛒 Shopping Cart Features

### Adding Items to Cart
1. Browse the **SHOP** page
2. Click "ADD TO CART" button on any product
3. Cart icon badge updates with item count
4. Click cart icon to view cart

### Cart Management
- **Increase/Decrease Quantity:** Click +/- buttons
- **Remove Item:** Click trash icon
- **View Total:** Automatic calculation with 10% tax
- **Persistent Storage:** Cart saved in browser (localStorage)

### Checkout Process
1. Click "PROCEED TO CHECKOUT" in cart
2. Fill in customer details:
   - Full Name
   - Email Address
   - M-Pesa Phone Number
   - Delivery Address
3. Review order summary
4. Agree to terms & conditions
5. Click "PROCEED TO PAYMENT"

## 💳 M-Pesa Payment Integration

### How It Works

1. **STK Push Initiation**
   - Customer submits phone number
   - Backend calls M-Pesa STK Push endpoint
   - Phone receives M-Pesa prompt automatically

2. **Customer Action**
   - User enters M-Pesa PIN on their phone
   - M-Pesa processes the payment

3. **Payment Confirmation**
   - Frontend polls backend every 1 second
   - Backend checks M-Pesa transaction status
   - Success modal displays when confirmed
   - Cart cleared automatically

### Payment Statuses

| Status | Description |
|--------|-------------|
| **Processing** | Waiting for user PIN entry |
| **Completed** | ✓ Payment successful |
| **Failed** | ✗ User cancelled or invalid PIN |
| **Pending** | Timeout - manual verification needed |

### Testing with Sandbox

**Sandbox M-Pesa Details:**
- **Business Code:** 174379
- **Passkey:** bfb279f9aa9bdbcf158e97dd1a503b00
- **Test Phone:** Use your actual M-Pesa phone number
- **Environment:** Sandbox (not real money)

**Test Phone Numbers:**
- For testing, use: `254712345678` format
- Phone must be M-Pesa enabled

### M-Pesa Configuration

All credentials are in `.env`:
```env
CONSUMER_KEY=EtH8yWJoAnIwe96CQ5hcL1AaeJWqPU1jNkh42xxAyA91uTfX
CONSUMER_SECRET=BCwcXTiEgSuwBG7NIjmGZf1DcyV3KANaF8EmRrNMGDtWvclHS0KqrFcWxurEzKFK
BUSINESS_SHORT_CODE=174379
PASSKEY=bfb279f9aa9bdbcf158e97dd1a503b00
CALLBACK_URL=http://localhost:3000/api/mpesa/callback
```

## 🔌 API Endpoints

### Payment Endpoints

#### 1. Initiate Payment
```
POST /api/mpesa/initiate-payment
Content-Type: application/json

{
  "phoneNumber": "254712345678",
  "amount": 5000,
  "orderID": "ORD-1234567890",
  "customerName": "John Doe",
  "customerEmail": "john@example.com"
}

Response:
{
  "success": true,
  "data": {
    "checkoutRequestID": "ws_CO_29022023123456789",
    "merchantRequestID": "29022023123456-274653"
  }
}
```

#### 2. Check Payment Status
```
GET /api/mpesa/check-payment/{orderID}

Response:
{
  "success": true,
  "data": {
    "status": "completed|failed|pending",
    "transactionId": "MEG123456789",
    "resultDesc": "The service request has been accepted successfully"
  }
}
```

#### 3. M-Pesa Callback
```
POST /api/mpesa/callback
(Receives transaction confirmation from M-Pesa)
```

#### 4. Get All Transactions
```
GET /api/mpesa/transactions

Response:
[
  {
    "orderID": "ORD-1234567890",
    "amount": 5000,
    "status": "completed",
    "transactionId": "MEG123456789",
    "phoneNumber": "254712345678",
    "timestamp": "2025-02-16T10:30:00.000Z"
  }
]
```

## 🧪 Testing Checklist

### Local Testing
- [ ] Server starts without errors
- [ ] Frontend loads at http://localhost:3000
- [ ] All pages accessible (Home, Shop, Offer, Contact)
- [ ] Shopping cart works (add/remove items)
- [ ] Cart persists after page refresh
- [ ] Checkout form validates inputs
- [ ] Payment form sends request to backend

### M-Pesa Testing (Sandbox)
- [ ] Valid phone number format accepted
- [ ] Invalid phone shows error message
- [ ] Backend receives payment request
- [ ] Console logs show proper flow
- [ ] Payment modal displays correctly
- [ ] Error handling works (network errors)

## 📝 Configuration

### Change Store Information

Edit `dist/checkout.html` footer:
```html
<h3>Downtown Austin Tech</h3>
<h3>Austin, TX 78701</h3>
<h3>United States</h3>
```

### Change Products

Edit `dist/shop.html` - search for product cards:
```html
<div class="product">
  <img src="image.jpg" alt="Product">
  <h3>Product Name</h3>
  <p class="price">KSH 45,000</p>
</div>
```

### Adjust Shipping Cost

Edit `dist/checkout.js` line 10:
```javascript
this.shippingCost = 500; // Change 500 to desired KSH amount
```

### Change Tax Rate

Edit `dist/checkout.js` line 58:
```javascript
const tax = subtotal * 0.1; // Change 0.1 to desired percentage (0.15 = 15%)
```

## 🔐 Security Notes

### Current Implementation
- ✅ HTTPS-ready (deploy with SSL)
- ✅ CORS enabled for same-origin requests
- ✅ Input validation on all fields
- ✅ Environment variables for sensitive data

### Production Recommendations
1. **Use HTTPS** - Mandatory for payment pages
2. **Database** - Replace in-memory transaction storage
3. **Rate Limiting** - Prevent payment spam
4. **Logging** - Use professional logging service
5. **Error Handling** - Hide sensitive errors from users
6. **Testing** - Run security audit before launch
7. **Email Notifications** - Add order confirmation emails
8. **Payment Verification** - Double-check callback authenticity

## 🚀 Deployment

### Deploy to Heroku

1. Install Heroku CLI
2. Login: `heroku login`
3. Create app: `heroku create your-app-name`
4. Set environment: `heroku config:set CONSUMER_KEY=xxx`
5. Deploy: `git push heroku main`

### Deploy to DigitalOcean

1. Create droplet (Node.js)
2. Clone repository
3. Run: `npm install && npm start`
4. Setup Nginx reverse proxy

### Deploy to AWS

1. EC2 instance (Node.js AMI)
2. Security group for ports 80, 443, 3000
3. PM2 for process management
4. CloudFront for CDN

## 📞 Support & Troubleshooting

### Server Won't Start

**Error:** `Cannot find module 'express'`
```bash
npm install
```

**Error:** `Port 3000 already in use`
```bash
# Kill process on port 3000
# Windows: netstat -ano | findstr :3000
# Then: taskkill /PID <PID> /F

# Or use different port:
PORT=3001 npm start
```

### Payment Not Processing

1. Check `.env` has correct credentials
2. Verify phone number format: `254712...`
3. Check backend logs for errors
4. Verify M-Pesa account is active
5. Ensure sandbox environment is used

### Cart Not Saving

1. Check browser localStorage is enabled
2. Clear cache: Dev Tools → Application → Storage → Clear
3. Check browser console for JavaScript errors
4. Verify cart.js is loaded: `View Page Source`

### Checkout Form Errors

1. Validate phone number format
2. Check all fields are filled
3. Agree to terms checkbox
4. Check browser console for validation errors

## 📚 Resources

- [M-Pesa Developer Docs](https://developer.safaricom.co.ke/)
- [Express.js Documentation](https://expressjs.com)
- [Node.js Documentation](https://nodejs.org/docs)
- [Fetch API Guide](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)
- [localStorage Guide](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)

## 📄 License

This project is for Downtown Austin Tech. All rights reserved.

## 👨‍💻 Author

Created for Downtown Austin Tech - Computer Store

---

**Last Updated:** February 16, 2025
**Version:** 1.0.0
**Status:** Production Ready ✅
