# DAYSTAR UNITED FC — Production Hosting & Deployment Guide

This guide provides clear, step-by-step instructions to host the **Daystar United FC Web Platform & Management System** live on the internet this week.

---

## 🚀 Quick Overview: Hosting Architecture

The system is designed with a high-performance **decoupled architecture**:
1. **Frontend (`frontend/`)**: Standalone static HTML5, CSS3, and JavaScript Progressive Web App (PWA) with offline Service Worker (`sw.js`) and runtime API configuration (`config.js`). Can be hosted anywhere (Netlify, Vercel, cPanel, Cloudflare Pages, Docker/Nginx, or Apache). Runs fully offline or in standalone mode with full local storage data persistence, or connects seamlessly to the Laravel Sanctum REST API.
2. **Backend (`backend/`)**: Laravel 11 REST API with SQLite/MySQL database, Sanctum bearer-token authentication, migrations, seeders, and public endpoints (`/api/public/*`).
3. **PWA & Production Assets**: Bundled with `sw.js`, `manifest.json`, `robots.txt`, `sitemap.xml`, `404.html`, `_redirects` & `netlify.toml` (Netlify), `vercel.json` (Vercel), `.htaccess` (Apache/cPanel), and `deploy/nginx.conf` + `docker-compose.yml` (Docker/VPS).

---

## ☁️ Option 0: Hosting on AWS (Amazon Web Services)

You can deploy the platform on AWS in any of these 3 production architectures:

### AWS Option A: Full-Stack on AWS EC2 (1-Command Setup — Recommended)
Launch an **Ubuntu 22.04 / 24.04 EC2** instance (open Security Group ports **22**, **80**, and **443**), SSH into it, clone your repo, and run:
```bash
git clone <your-repo-url> daystar && cd daystar
sudo bash deploy/aws-ec2-setup.sh yourdomain.com
```
This automatically installs Nginx + PHP 8.2 FPM + Composer, generates the Laravel `APP_KEY`, runs migrations + seeders, configures `deploy/nginx-aws-ec2.conf` (serving `frontend/` + proxying `/api` to Laravel), and leaves your site live!
To enable free HTTPS SSL on your domain:
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```
*(Optional: To use **Amazon RDS MySQL/PostgreSQL**, update `DB_CONNECTION`, `DB_HOST`, `DB_DATABASE`, `DB_USERNAME`, and `DB_PASSWORD` in `/var/www/daystar/backend/.env` and re-run `php artisan migrate --seed --force`.)*

### AWS Option B: AWS Amplify or Amazon S3 + CloudFront (Frontend) + EC2/RDS (Backend)
1. **AWS Amplify Hosting**: Connect your Git repository in AWS Amplify Console — the root [`amplify.yml`](amplify.yml) automatically builds and publishes `frontend/` with security and PWA cache headers. Set environment variable `DAYSTAR_API_BASE` in Amplify to your backend URL (e.g., `https://api.yourdomain.com/api`).
2. **Amazon S3 + CloudFront**: Sync `frontend/` to an S3 bucket (`aws s3 sync frontend/ s3://your-bucket --delete`), configure `index.html` and `404.html`, and attach CloudFront with HTTPS. Update `frontend/config.js` with `window.DAYSTAR_API_BASE = 'https://api.yourdomain.com/api';` and set `CORS_ALLOWED_ORIGINS` in `backend/.env` to your CloudFront/domain origin.

### AWS Option C: Docker Compose (EC2 / Lightsail / ECS)
```bash
docker compose up -d --build
```
This starts both the Nginx web container (port `80`) and the Laravel API container (`backend/Dockerfile`).

---

## Option 1: 3-Minute Free Hosting on Netlify (Quick Static Launch)

Netlify provides free global CDN hosting, free automatic SSL certificates (HTTPS), and custom domain support.

### Steps:
1. Go to [https://app.netlify.com](https://app.netlify.com) and create or log into your account.
2. Under **Sites**, click **"Add new site"** &rarr; **"Deploy manually"** (or connect your GitHub repository).
3. **Drag and drop** the entire `frontend/` folder into the Netlify upload zone.
4. Netlify will deploy your website in less than 30 seconds and give you a live URL (e.g., `daystar-united-fc.netlify.app`).
5. **Add Your Custom Domain:**
   - In Netlify, go to **Site configuration** &rarr; **Domain management** &rarr; **Add a custom domain**.
   - Enter your domain (e.g., `daystarunitedfc.org` or `daystarfc.com`).
   - Point your domain's DNS `A Record` or `CNAME` as instructed by Netlify.
   - SSL will automatically be issued for free.

*Note: The included `frontend/_redirects` file automatically handles clean routing for the portal, news, and match center on Netlify!*

---

## Option 2: Hosting on cPanel / Shared Web Hosting (e.g., Truehost Uganda, Namecheap, Hostinger)

If you have purchased a standard web hosting package with cPanel:

### Steps:
1. Log into your **cPanel**.
2. Open **File Manager** and navigate to `public_html/`.
3. If you only want to host the frontend:
   - Upload all files from inside the `frontend/` folder directly into `public_html/` (so that `index.html`, `public.js`, `public-style.css`, and `assets/` sit directly inside `public_html/`).
4. The `.htaccess` file is already included with security headers, browser caching, and 404 error routing.
5. Visit your domain in any browser to verify!

---

## Option 3: Full Stack Deployment (Frontend + Laravel API Backend) on a VPS / Cloud Server

If you wish to run the Laravel backend alongside the frontend on an Ubuntu VPS (DigitalOcean, Linode, AWS EC2, Contabo):

### 1. Server Prerequisites:
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx php8.2-fpm php8.2-cli php8.2-curl php8.2-mbstring php8.2-xml php8.2-sqlite3 php8.2-zip unzip git composer
```

### 2. Deploy Backend:
```bash
cd /var/www
sudo git clone <your-repo-url> daystar
cd daystar/backend
cp .env.example .env
composer install --no-dev --optimize-autoloader
php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed --force
php artisan storage:link
sudo chown -R www-data:www-data storage bootstrap/cache database
```

### 3. Configure Nginx (or Docker Compose):
Set the document root for your domain to `/var/www/daystar/frontend` and proxy `/api` requests to `/var/www/daystar/backend/public` (see ready-to-use `deploy/nginx.conf` and `docker-compose.yml`).
If hosting frontend and backend on separate domains (e.g. Netlify + VPS), set `window.DAYSTAR_API_BASE = 'https://api.yourdomain.com/api';` inside `frontend/config.js` and configure `CORS_ALLOWED_ORIGINS` in `backend/.env`.

---

## 🔑 Management Portal Credentials

Once hosted, club officials can sign into the **Official Management Portal** at `/portal.html`:

| Account Role | Username | Default Password | Access Level |
|---|---|---|---|
| **Super Admin / CEO** | `admin` | `password` | Full administrative control (All modules + CMS + Users + Audit logs) |
| **Team Manager / Coach** | `manager` | `DemoManager!2026#` | Players, Academy, Coaching Staff, Match reports |
| **Club Treasurer** | `treasurer` | `DemoTreasurer!2026#` | Contributions, Expenses, Sponsors, Financial Reports, CMS |
| **Secretary General** | `secretary` | `DemoSecretary!2026#` | Members, Club Profile, Academy scholars, Activities |
| **Viewer / Auditor** | `viewer` | `DemoViewer!2026#` | Read-only view across all modules |

> [!IMPORTANT]
> Immediately after hosting, the Super Admin should log in and use the **"🔑 Password"** button in the portal sidebar to change default passwords to strong private credentials.

---

## 📱 Mobile Money & Bank Account Configuration

Donation and account numbers displayed on the public site can be updated directly without touching code:
1. Sign in to the portal as **Admin** or **Treasurer**.
2. Click on **Website & Media CMS** in the navigation sidebar.
3. Switch to the **"Donations & Payment Channels"** tab.
4. Add, edit, or remove MTN MoMo numbers, Airtel Money merchant codes, Centenary Bank, or Stanbic Bank accounts.
5. Click **"Save Payment Channels"**. All public pages update instantly!

---

## 🧪 Local Testing Before Uploading

To test the system locally on your machine before uploading:
1. Double-click `frontend/index.html` to open it in your browser, or run a local static server:
   ```bash
   npx serve frontend
   # OR using python:
   python -m http.server 8080 --directory frontend
   ```
2. Open `http://localhost:8080` to preview the homepage.
3. Test all navigation links:
   - `news.html`: Read stories, test WhatsApp share buttons.
   - `fixtures.html`: Test filter tabs (All, Upcoming, Results).
   - `standings.html`: Test league table and form chips.
   - `squad.html`: Click any player card to view the Player Profile Modal.
   - `academy.html`: Test the parent trial enrollment form and print slip generator.
   - Click **"🤝 Join Fans Club"** to test digital membership card generation.
   - Click **"💛 Donate"** to test MoMo & bank account copying.
   - `portal.html`: Test login as `admin` with `password`.
