# AutoRecall — Setup Guide

## 1. Install dependencies
```bash
npm install
```

## 2. Configure .env
Edit the `.env` file with your actual values:
- `DB_PASSWORD` — your PostgreSQL password
- `TWILIO_ACCOUNT_SID` — from twilio.com console
- `TWILIO_AUTH_TOKEN` — from twilio.com console
- `TWILIO_PHONE_NUMBER` — your Twilio NZ number (e.g. +6498000000)
- `SHOP_NAME` — your shop name

## 3. Create the database in pgAdmin
- Open pgAdmin → right-click Databases → Create → name it `autorecall`

## 4. Run the schema
- In pgAdmin: open Query Tool on the `autorecall` database
- Open and run `schema.sql`

## 5. Start the app
```bash
npm start
# or for development:
npm run dev
```

## 6. Login
- URL: http://localhost:3000
- Email: admin@mechshop.com
- Password: admin123

## Features
- Customer management (add, edit, delete, search)
- Vehicle management with WOF & REGO tracking
- Automatic SMS reminders 15 days before WOF/REGO due (runs 8am NZ daily)
- Manual WOF/REGO reminders per vehicle
- Bulk promotional SMS to selected customers
- SMS history log
- Dashboard with stats and upcoming due vehicles
