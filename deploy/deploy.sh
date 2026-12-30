#!/usr/bin/env bash
# Climatrol deploy / update script (Ubuntu + Nginx). Run as root on the server.
# First run installs the site; later runs pull the latest code and update it.
set -euo pipefail

DOMAIN="climatrolcrop.devobyte.in"
APP="/var/www/climatrolcrop"
REPO="https://github.com/Shivamvats6/climatrolcrop.git"
DB="climatrolcrop"

[ "$(id -u)" = 0 ] || { echo "Run as root."; exit 1; }
command -v apt-get >/dev/null || { echo "Only Ubuntu/Debian is supported."; exit 1; }

# Do not disturb an existing Apache / other web server on port 80.
if ss -ltnp | grep -E ':80\s' | grep -qv nginx; then
  echo "Port 80 is used by something other than Nginx. Stopping; nothing changed."
  ss -ltnp | grep -E ':(80|443)\s'; exit 1
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq git curl unzip openssl nginx software-properties-common

# PHP 8.4 alongside any existing PHP; the current default CLI is kept.
if ! command -v php8.4 >/dev/null || [ ! -x /usr/sbin/php-fpm8.4 ]; then
  OLD_PHP="$(readlink -f /usr/bin/php || true)"
  if ! apt-cache show php8.4-fpm >/dev/null 2>&1; then
    add-apt-repository -y ppa:ondrej/php
    apt-get update -qq
  fi
  apt-get install -y -qq php8.4-fpm php8.4-cli php8.4-mysql php8.4-mbstring php8.4-xml php8.4-curl php8.4-zip
  if [ -n "$OLD_PHP" ] && [ -x "$OLD_PHP" ]; then update-alternatives --set php "$OLD_PHP"; fi
fi

if ! command -v composer >/dev/null; then
  curl -fsSL https://getcomposer.org/installer -o /tmp/composer-setup.php
  php8.4 /tmp/composer-setup.php --install-dir=/usr/local/bin --filename=composer
  rm /tmp/composer-setup.php
fi

command -v mysql >/dev/null || apt-get install -y -qq mariadb-server

if [ -d "$APP/.git" ]; then
  git -C "$APP" pull --ff-only
elif [ -e "$APP" ]; then
  echo "$APP already exists and is not this repo. Stopping."; exit 1
else
  git clone "$REPO" "$APP"
fi

cd "$APP/backend"
mkdir -p storage/framework/{cache/data,sessions,views} storage/logs storage/app/{private,public} bootstrap/cache

FIRST=0
if [ ! -f .env ]; then
  FIRST=1
  DB_PASS="$(openssl rand -hex 16)"
  mysql <<SQL
CREATE DATABASE IF NOT EXISTS \`$DB\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '$DB'@'localhost' IDENTIFIED BY '$DB_PASS';
ALTER USER '$DB'@'localhost' IDENTIFIED BY '$DB_PASS';
GRANT ALL PRIVILEGES ON \`$DB\`.* TO '$DB'@'localhost';
FLUSH PRIVILEGES;
SQL
  cp .env.example .env
  sed -i \
    -e "s|^APP_ENV=.*|APP_ENV=production|" \
    -e "s|^APP_URL=.*|APP_URL=https://$DOMAIN|" \
    -e "s|^DB_DATABASE=.*|DB_DATABASE=$DB|" \
    -e "s|^DB_USERNAME=.*|DB_USERNAME=$DB|" \
    -e "s|^DB_PASSWORD=.*|DB_PASSWORD=$DB_PASS|" \
    -e "s|^SESSION_SECURE_COOKIE=.*|SESSION_SECURE_COOKIE=true|" \
    .env
fi

COMPOSER_ALLOW_SUPERUSER=1 php8.4 "$(command -v composer)" install --no-dev --optimize-autoloader --no-interaction
if grep -q "^APP_KEY=$" .env; then php8.4 artisan key:generate --force; fi
php8.4 artisan migrate --force
php8.4 artisan db:seed --force

chown -R www-data:www-data storage bootstrap/cache
chmod -R ug+rwX storage bootstrap/cache
chown root:www-data .env
chmod 640 .env

# Written once only, so certbot's SSL edits are never overwritten.
CONF="/etc/nginx/sites-available/$DOMAIN"
if [ ! -f "$CONF" ]; then
  cat > "$CONF" <<NGINX
server {
    listen 80;
    listen [::]:80;
    server_name $DOMAIN;
    root $APP/backend/public;
    index index.php;
    client_max_body_size 12M;

    location / {
        try_files \$uri /index.php?\$query_string;
    }

    location = /index.php {
        include snippets/fastcgi-php.conf;
        fastcgi_pass unix:/run/php/php8.4-fpm.sock;
        fastcgi_param PHP_VALUE "upload_max_filesize=10M \n post_max_size=12M";
    }

    location ~ \.php\$ { return 404; }
    location ~ /\.(?!well-known) { deny all; }
}
NGINX
fi
ln -sfn "$CONF" "/etc/nginx/sites-enabled/$DOMAIN"
systemctl enable --now php8.4-fpm nginx
systemctl restart php8.4-fpm
nginx -t
systemctl reload nginx

echo
echo "Done: http://$DOMAIN"
if [ "$FIRST" = 1 ]; then
  echo "Next:"
  echo "  apt-get install -y certbot python3-certbot-nginx && certbot --nginx -d $DOMAIN --redirect"
  echo "  cd $APP/backend && php8.4 artisan cms:user YOUR_EMAIL --role=admin"
fi
