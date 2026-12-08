# Nexora — AI-Powered Business Intelligence for Small Businesses

> **"Turn data into your next move."**

Nexora is a polished, professional full-stack web application designed for micro and small businesses. It transforms everyday sales, product, and inventory data into simple, actionable business insights with decision support, demand forecasting, and a strictly grounded conversational AI business assistant.

---

## 🌟 Key Features

1. **Design System**: Modern, clean, trustworthy SaaS interface with slate neutrals, rounded cards, soft shadows, sophisticated royal indigo accent, and responsive layouts for desktop, tablet, and mobile.
2. **Landing Page**: Startup landing page featuring hero with interactive dashboard preview, 5 core feature cards, a 4-step "How It Works" workflow, and a "Coming Soon" roadmap.
3. **Multi-Tenant Authentication**: Sign up, Login, Password Reset, and instant 1-Click "Explore Demo" access with strict SQLite database isolation per business owner.
4. **Business Onboarding**: Interactive wizard collecting business name, category (Handmade, Retail, Food, Fashion, Beauty, Services, Other), selling channels (Instagram, WhatsApp, Store, Website), and operating currency (Default: ₹ INR).
5. **Main Dashboard**:
   - Time-aware greeting (`Good morning, [Business Name]`)
   - 5 KPI Cards: Total Sales, Revenue, Estimated Profit (with net margin %), Units Sold, and Low-Stock Alert Count (with period-over-period growth indicators)
   - Dynamic charts: Revenue & Estimated Profit area chart, Top-Selling Products by units, Estimated Profit contribution by product
   - Automated **Nexora Insights Engine** cards highlighting top sellers, margin opportunities, and inventory alerts.
6. **Product Catalog**: Add/Edit/Delete products, automatic unit profit calculation (`Selling Price - Cost Price`), gross margin %, and healthy/low/out-of-stock badges.
7. **Sales Management**: Record sales with live profit/cost calculation, inventory auto-deduction, stock validation, customer details (optional for repeat customer analytics), date/product/category filters, and CSV export.
8. **Inventory Intelligence**: Stock health status, total inventory cost value vs retail potential, low-stock threshold configuration, and quick restock adjustment actions.
9. **Dedicated Analytics**: Time period filters (7D, 30D, 90D, All-Time), daily sales velocity line chart, product sales velocity, and customer retention metrics (repeat buyer rate %, Average Order Value).
10. **Ask Nexora (AI Business Assistant)**: Conversational assistant answering natural questions with strict grounding in the business's actual SQLite database facts without hallucination. Answers are categorized with tags: `[Recorded Data]`, `[Calculated Metric]`, `[Decision Support]`, and `[Recommendation]`.
11. **Demand Forecasting**: Run-rate projections estimating upcoming 7-day demand ranges (e.g. `9–11 units`), days of inventory remaining before stockout, data used breakdown, and clear disclaimer that forecasts are decision support tools.
12. **Built-in Demo Business ("Bloom & Knot")**: Pre-loaded handmade crafts business (Crochet Keychain, Crochet Flower, Crochet Hair Bow, Crochet Mini Bag, Crochet Gift Set) with 40+ sales across 30 days, low-stock alerts, and clear `DEMO DATA` banner.
13. **Customer Storefront & Shopping**: Separate business-owner and customer access from the login page. Customers can browse a business's full catalog, compare sales-ranked bestsellers and less-purchased items, view a sales-based featured pick, add products to a cart, place orders, and look up orders by phone. Owners can copy a public link for their own store; checkout updates stock and sales together without exposing product costs or margins.

---

## 🚀 Getting Started

### 1. Install Dependencies
Dependencies are already installed. If running on a new machine:
```bash
npm install
npm --prefix client install
```

### 2. Run the Full-Stack Application
To start the unified server serving both the Express API and the React SPA:
```bash
npm start
```
The application will be live at:
**http://localhost:5000**

For independent Vite hot-reloading development:
```bash
# Terminal 1: Backend API
npm run server

# Terminal 2: Frontend Vite
npm run client
```

### 3. Run Automated End-to-End Verification
```bash
npm test
```

---

## 🧶 The Demo Flow

1. Open **http://localhost:5000**
2. Click **"Explore Demo"** on the landing page (or click **"Sign In"** -> **"Explore Bloom & Knot Demo"**)
3. Inspect the **Main Dashboard**: notice the `DEMO DATA` banner, 5 KPI cards, Recharts visualizations, and automated Nexora Insights.
4. Go to **Products**: view the 5 demo products and profit margin breakdowns.
5. Go to **Sales**: review 40 recorded transactions or click **"+ Record Sale"** to log a new one and watch stock decrement in real-time.
6. Go to **Inventory**: observe the low-stock alert items and test the **"Adjust / Restock"** action.
7. Go to **Analytics**: examine daily sales curves, product sales velocity, and customer retention rates.
8. Go to **Demand Forecasting**: review weekly demand corridors (e.g., 6–10 units/week) and stockout risk estimates.
9. Go to **Ask Nexora**: click suggested queries like *"What is my best-selling product?"* or *"Which products are low in stock?"* to see factual, strictly grounded answers.
10. Open **Customer / Shopper Access** from the login page (customer browsing is available without an account): compare bestsellers and hidden gems, browse or search the full catalog, and add products to the cart to place an order.
11. From the owner's **Storefront** preview, copy the store link and open it in a signed-out browser to confirm it shows that business's catalog.
12. Go to **Settings**: test resetting to an empty business, creating your own custom business from scratch, or re-seeding the Bloom & Knot demo dataset anytime.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS v4, Lucide React, Recharts, Canvas Confetti
- **Backend**: Node.js v24, Express v5, JWT authentication, Bcrypt password hashing
- **Database**: SQLite (utilizing Node.js built-in `node:sqlite` engine for zero-compile native performance)
