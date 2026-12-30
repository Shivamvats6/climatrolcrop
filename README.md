# CLIMATROL: commercial refrigeration website
## React + Laravel + MySQL | 2026 redesign, phases 1 to 3

### What is in this version
- A new public website written as React components: header with mega menu, app-style mobile view with a bottom bar, footer, home page and all inner pages.
- New content for products, industries, services, AMC, careers and articles.
- Quote wizard, equipment finder, search (Ctrl K), product compare, saved articles, gallery lightbox.
- Enquiries now capture phone and city. The admin enquiry window has Call, WhatsApp and Email buttons, and the CSV export includes both fields.
- Redesigned admin workspace: sidebar and top bar, dashboard, enquiry pipeline, content tables, forms and dialogs.
- App-style admin on phones: bottom tab bar with a Create button, slide-in menu, tables shown as cards, dialogs as bottom sheets.
- Seven old admin stylesheets are replaced by one, `frontend/public/assets/admin.css`.
- New admin features are planned for phase 4.

### Tech stack
- React 19 + Vite 7.
- Laravel 12 JSON endpoints, Sanctum session authentication, CSRF, server-validated roles, optimistic revisions.
- MySQL 8+ (Laravel migrations); SQLite for development and testing.
- Private file storage for resume PDFs and uploaded media.
- Optional Laravel mail notifications (disabled until a recipient is configured).

## Before showing or launching the site
Confirm these with the client:
- Permission to show the client names on the home page. Set `showClientNames = false` in `frontend/src/site/data/site.js` to hide them.
- ISO 9001:2015 certification, AMC plan terms and response times.
- Whether the listed job openings are real.
- Specification ranges for cold rooms, deep freezers, visi coolers and water dispensers (the sources differ; the site marks them as to be confirmed).
- Real photographs. The current images are illustrative.

At launch:
- Clear `previewNotice` in `frontend/src/site/data/site.js`.
- Remove `noindex` from `frontend/index.html`, the `X-Robots-Tag` header in `backend/routes/web.php`, and check `backend/public/robots.txt`.

## Quick commands
Windows local setup (needs PHP 8.4.1+, Composer, Node.js and a running MySQL):
```powershell
git clone https://github.com/Shivamvats6/climatrolcrop.git
cd climatrolcrop
powershell -ExecutionPolicy Bypass -File .\setup-local.ps1
```
Server update (Ubuntu + Nginx, as root), after pushing to `main`:
```bash
bash /var/www/climatrolcrop/deploy/deploy.sh
```
The server script does not replace content already in the database. To load new content from `catalog.json` (a backup is saved first; admin edits to products, articles, gallery and careers are replaced):
```bash
cd /var/www/climatrolcrop/backend && php8.4 artisan cms:sync-content
```

## 1. Requirements
PHP 8.4.1 or newer (the locked packages need it), Composer 2, Node.js 22.12+ or 24 LTS, npm and MySQL 8+ (or compatible MariaDB). Enable PHP PDO MySQL, mbstring, OpenSSL, fileinfo, DOM/XML, ctype, curl, tokenizer and ZIP. For tests enable PDO SQLite.

## 2. Create the database
Use MySQL Workbench, phpMyAdmin or MySQL console:
```sql
CREATE DATABASE climatrol CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 3. Run Laravel
Open the project folder in VS Code, then a terminal:

```powershell
cd backend
composer install
Copy-Item .env.example .env
```
On macOS/Linux use `cp .env.example .env` instead.

Edit `backend/.env`:
```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=climatrol
DB_USERNAME=root
DB_PASSWORD=
```
The values are local examples. Use your own credentials. Then:
```bash
php artisan key:generate
php artisan migrate --seed
php artisan cms:user admin@example.com --role=admin
php artisan serve --host=127.0.0.1 --port=8000
```
The cms:user command asks for a password twice without displaying it. Choose at least 12 characters with uppercase/lowercase letters, a number, a symbol. The email is an example; choose your own (no public/default password). The same command can change an account password. For an editor use `--role=editor`; other roles are sales and seo. Roles can also be assigned or revoked in the admin's Roles & access module.

The bundled React production build is already in backend/public, so you can immediately open:
- Home: http://127.0.0.1:8000/
- Admin login: http://127.0.0.1:8000/#/admin/login
- Gallery: http://127.0.0.1:8000/#/gallery
- Careers: http://127.0.0.1:8000/#/careers

## Updating an existing database
If you already run the previous version, keep your `.env` and database, copy the new code over, then:
```bash
cd backend
composer install
php artisan migrate
php artisan cms:sync-content
```
`migrate` adds the phone and city columns. `cms:sync-content` replaces products, articles, gallery and career entries with the new content. It saves a JSON backup in `storage/app/private/backups/` first and keeps uploaded product images. Enquiries, applications and users are not touched.

## 4. React development (hot reload)
Open a second terminal from the project root:
```bash
cd frontend
npm ci
npm run dev
```
Visit http://127.0.0.1:5173/. Keep Laravel running on port 8000. Vite proxies /api and /media to Laravel, so sessions and CSRF work.

After editing frontend code:
```bash
npm run build:laravel
```
This rebuilds frontend/dist and copies index.html and assets to backend/public without overwriting index.php or .htaccess.

## 5. Project layout
```
frontend/
  src/main.jsx           Starts the public site, and the admin workspace on #/admin
  src/site/              Public website
    pages/               One component per page
    components/          Header, mobile bars, footer, forms, sheets
    data/                Company details, page copy, product specifications
    lib/                 Router, API calls, motion and UI helpers
    styles/              site.css, pages.css, mobile.css
  src/experience/        Admin workspace screens and actions
  src/components/        Admin login and view wrapper
  public/assets/         Images, logos, admin.css
  tests/                 DOM tests against the built bundle
backend/
  app/                   Controllers, models, CatalogService (roles, validation)
  database/migrations/   Schema
  database/data/         catalog.json (website content)
  routes/                web.php (API), console.php (cms:user, cms:sync-content)
  public/                Built frontend and Laravel entry point
  tests/Feature/         Backend tests
```

The catalogue is stored in a versioned JSON column; enquiries, applications, users, roles, audit events and uploads have their own tables.

## 6. Hostinger or independent production deployment
Use an appropriate PHP/MySQL hosting plan supporting Composer, PHP extensions, writable storage/bootstrap/cache and a web document root pointing only to backend/public.
1. Build React using npm run build:laravel on your development machine.
2. Upload **backend/**, excluding development test data, and set the public document root to backend/public. Do not expose .env or storage.
3. Run composer install --no-dev --optimize-autoloader. Create a production .env with APP_ENV=production, APP_DEBUG=false, APP_URL set to HTTPS origin, DB credentials, SESSION_SECURE_COOKIE=true.
4. Run php artisan key:generate once for a new deployment, php artisan migrate --seed --force, and php artisan cms:user with your own administrator email.
5. Set permissions, verify HTTPS, session/CSRF, backups, mail configuration, uploaded-file protection, and test all forms.
6. The site is still a preview with noindex. Work through "Before showing or launching the site" above, and confirm the privacy policy and public domain.

Important: the current routing and metadata use an SPA with hash URLs. SEO metadata editing is retained, but public crawling/SSR or pre-rendered clean routes and sitemap require a separate production SEO step. The project does not automatically deploy to Hostinger.

## 7. Tests
```bash
cd backend
php artisan test
cd ../frontend
npm ci
npm run build
npm test
```
Backend tests use an in-memory SQLite database and fake storage. They cover login, roles, drafts, revision conflicts, enquiries (including phone and city), applications, media, SEO and the content sync. Frontend tests run the built bundle in JSDOM: public routes, gallery, careers apply form, contact form payload, and the admin workspace with a simulated API.

Not tested here: a real MySQL server, outgoing email, Hostinger hosting and physical phones.

vendor/ and node_modules/ are not included in the ZIP. Install them with Composer and npm.
