# The Mood Era — Production VPS Deployment Guide

## 1. Prerequisites
- Node.js 20+ (tested on v24.19.0)
- MySQL 8.0+ with database `themoodera` (schema in `db/schema.sql`)
- Reverse proxy (Nginx / Caddy) with HTTPS/TLS enabled for `themoodera.com`

## 2. Environment Variables (`.env.local` / Production Env)
```env
NEXT_PUBLIC_FOURTHWALL_STOREFRONT_TOKEN=<your_storefront_token>
NEXT_PUBLIC_FOURTHWALL_SHOP_DOMAIN=checkout.themoodera.com
FOURTHWALL_WEBHOOK_SECRET=<your_fourthwall_webhook_secret>
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=<mysql_user>
MYSQL_PASSWORD=<mysql_password>
MYSQL_DATABASE=themoodera
ADMIN_SESSION_SECRET=<64_char_random_hex>
NEXT_PUBLIC_META_PIXEL_ID=<optional_pixel_id>
NEXT_PUBLIC_GA4_MEASUREMENT_ID=<optional_ga4_id>
```

## 3. Build & Start
```bash
npm ci
npm run build
npm run start
```
(Or run under PM2: `pm2 start npm --name themoodera -- start`.)

## 4. Post-Deploy Checks
1. Visit `https://themoodera.com/admin/login` to create the initial Admin account.
2. Register `https://themoodera.com/api/webhooks/fourthwall` in Fourthwall Dashboard for `ORDER_PLACED` and `ORDER_UPDATED`.
3. Verify `https://themoodera.com/sitemap.xml`, `https://themoodera.com/robots.txt`, and security headers.
