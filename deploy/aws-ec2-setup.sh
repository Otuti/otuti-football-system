#!/usr/bin/env bash
# ==============================================================================
# DAYSTAR UNITED FC - AWS EC2 (Ubuntu 22.04 / 24.04) Production Setup Script
# Usage: sudo bash deploy/aws-ec2-setup.sh [optional-domain-name]
# ==============================================================================
set -euo pipefail

APP_DIR="/var/www/daystar"
DOMAIN="${1:-_}"
PHP_VER="8.2"

echo "=== 1. Installing Nginx, PHP ${PHP_VER}, SQLite, and Composer ==="
apt-get update -y
apt-get install -y nginx php${PHP_VER}-fpm php${PHP_VER}-cli php${PHP_VER}-curl \
  php${PHP_VER}-mbstring php${PHP_VER}-xml php${PHP_VER}-sqlite3 php${PHP_VER}-mysql \
  php${PHP_VER}-zip unzip curl git

if ! command -v composer >/dev/null 2>&1; then
  curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer
fi

echo "=== 2. Deploying Application Files to ${APP_DIR} ==="
mkdir -p "${APP_DIR}"
cp -R . "${APP_DIR}"

echo "=== 3. Configuring Laravel Backend ==="
cd "${APP_DIR}/backend"
if [ ! -f .env ]; then
  cp .env.example .env
  sed -i 's/APP_ENV=local/APP_ENV=production/' .env
  sed -i 's/APP_DEBUG=true/APP_DEBUG=false/' .env
fi

mkdir -p storage/logs storage/framework/cache storage/framework/sessions storage/framework/views bootstrap/cache database
touch database/database.sqlite

composer install --no-dev --optimize-autoloader --no-interaction
php artisan key:generate --force
php artisan migrate --seed --force
php artisan config:cache
php artisan route:cache

chown -R www-data:www-data "${APP_DIR}/backend/storage" "${APP_DIR}/backend/bootstrap/cache" "${APP_DIR}/backend/database"
chmod -R 775 "${APP_DIR}/backend/storage" "${APP_DIR}/backend/bootstrap/cache" "${APP_DIR}/backend/database"

echo "=== 4. Configuring Nginx Virtual Host ==="
cp "${APP_DIR}/deploy/nginx-aws-ec2.conf" /etc/nginx/sites-available/daystar
if [ "${DOMAIN}" != "_" ]; then
  sed -i "s/server_name _;/server_name ${DOMAIN};/" /etc/nginx/sites-available/daystar
fi
sed -i "s/php8.2-fpm.sock/php${PHP_VER}-fpm.sock/" /etc/nginx/sites-available/daystar

ln -sf /etc/nginx/sites-available/daystar /etc/nginx/sites-enabled/daystar
rm -f /etc/nginx/sites-enabled/default

nginx -t
systemctl enable nginx php${PHP_VER}-fpm
systemctl restart php${PHP_VER}-fpm nginx

echo "✅ Daystar United FC is LIVE on AWS EC2!"
echo "👉 Open http://<EC2-PUBLIC-IP>/ and http://<EC2-PUBLIC-IP>/portal.html"
if [ "${DOMAIN}" != "_" ]; then
  echo "👉 To enable free HTTPS SSL: sudo apt install -y certbot python3-certbot-nginx && sudo certbot --nginx -d ${DOMAIN}"
fi
