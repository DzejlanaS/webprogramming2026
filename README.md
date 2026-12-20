# Petly - Pet Shop

Course project for IT 2001 Web Programming, International Burch University. This README is updated as each milestone is completed (currently Milestones 1 to 4).

## Project description

Petly is a single-page e-commerce application for a pet shop selling food, toys, accessories, grooming and health products for dogs and cats. Customers can browse products, add them to a cart and check out with delivery anywhere in Bosnia and Herzegovina, paying cash on delivery. A Shop Admin role manages products, categories, orders, users and contact messages.

The frontend gets all its data from the REST API with AJAX calls. Users log in with email and password and get a JWT token, which is sent with every request.

## Entities and relationships

The MySQL database (`Petly`) has six tables. The full schema with sample data is in [`backend/database/petly.sql`](backend/database/petly.sql).

| Table | Main columns | Foreign keys |
|---|---|---|
| `users` | first_name, last_name, email (unique), password_hash, role (`customer` / `admin`), phone, street, city, postal_code, created_at | - |
| `categories` | name (unique), description, icon (Bootstrap icon name) | - |
| `products` | name, description, price, stock_quantity, image_url, is_featured, pet_type (`dog` / `cat` / `both`), created_at | `category_id` -> `categories.id` |
| `orders` | order_number (unique, e.g. `PET-104822`), order_date, total_amount, status, payment_method, full_name, phone, email, street, city, postal_code, notes | `user_id` -> `users.id` |
| `order_items` | quantity, unit_price, subtotal | `order_id` -> `orders.id`, `product_id` -> `products.id` |
| `contacts` | name, email, subject, message, created_at | `user_id` -> `users.id` (optional) |

Every table has an `id INT AUTO_INCREMENT` primary key.

Relationships:

- A category has many products (1-N). A category that still has products cannot be deleted.
- A user places many orders (1-N). Every order belongs to a registered user.
- An order has many order items (1-N). Deleting an order also deletes its items (`ON DELETE CASCADE`).
- A product appears in many order items (1-N). A product that was ordered cannot be deleted, so order history stays complete.
- A user may send many contact messages (1-N). `contacts.user_id` is optional, because the Contact Us page also works for visitors who are not logged in. If a user is deleted, their messages stay and `user_id` becomes `NULL`.

The draft ERD from Milestone 1 is at [`docs/ERD.png`](docs/ERD.png). The final schema differs from it in a few places: primary keys are named `id` in every table, the Contact table is named `contacts` and its `user_id` is optional, `orders` stores the delivery details in separate columns instead of one `delivery_address` column, `users` has optional phone and address columns, and `categories` has an `icon` column.

## Roles and test accounts

| Action | Visitor | Customer | Shop Admin |
|---|---|---|---|
| Browse products, categories and breed facts | yes | yes | yes |
| Send a contact message | yes | yes | yes |
| Use the cart | yes | yes | yes |
| Place an order | no | yes | yes |
| See orders | no | only their own | all |
| Cancel an order | no | only their own, while it is pending | yes |
| Edit the own profile and password | no | yes | yes |
| Add, edit and delete products and categories | no | no | yes |
| Edit and delete orders and order items | no | no | yes |
| Manage users and contact messages | no | no | yes |

A visitor who tries to check out is sent to the login page and returns to the checkout after logging in.

Test accounts (included in the sample data):

| Role | Email | Password |
|---|---|---|
| Shop Admin | admin@petly.ba | Admin123! |
| Customer | amina.karic@example.com | Customer123! |
| Customer | emir.kovac@example.com | Customer123! |

## External API

The shop uses [TheDogAPI](https://thedogapi.com) and [TheCatAPI](https://thecatapi.com) for a **breed facts** feature on the product detail page. Every product has a `pet_type` (`dog`, `cat` or `both`). The endpoint `GET /products/{id}/breed-facts` asks the matching API for a random breed and returns its name, temperament, life span, breed group, origin, a short description and a photo. A product made for both animals gets one dog breed and one cat breed.

The call is made by `BreedFactService` on the backend, so the API keys never reach the browser. Both keys are stored in `backend/config/config.php`. The request has a 5 second timeout. If an API is slow, answers with an error or returns something unexpected, the failure is written to `backend/logs/error.log` and the endpoint answers `503` with a friendly message, while the rest of the application keeps working. Successful calls are written to `backend/logs/info.log`. The facts are shown in the Breed Facts card on the product page, and the "Another breed" button loads a new one. If the API is down, only this card shows a message.

## Running the project locally

Requirements: XAMPP (Apache with `mod_rewrite`, MySQL or MariaDB, PHP 8.2 or newer with the `curl` and `pdo_mysql` extensions) and [Composer](https://getcomposer.org).

1. Copy the project folder into your XAMPP `htdocs` directory (or the document root of your local Apache server).
2. Start Apache and MySQL from the XAMPP control panel.
3. Import the database: open phpMyAdmin, go to the Import tab and import `backend/database/petly.sql`. The script creates the `Petly` database (if it does not exist yet), all tables and the sample data. From a terminal the same can be done with `mysql -u root < backend/database/petly.sql`.
4. Install the backend libraries (FlightPHP, swagger-php and php-jwt): open a terminal in the `backend` folder and run `composer install`. This creates the `vendor/` folder, which is ignored by Git.
5. Create the configuration file: copy `backend/config/config.example.php` to `backend/config/config.php` and fill in your database host, name, user and password, a long random `JWT_SECRET` (at least 32 characters), and your TheDogAPI and TheCatAPI keys (both are free at [thedogapi.com](https://thedogapi.com) and [thecatapi.com](https://thecatapi.com)). `config.php` is ignored by Git.
6. Make sure the web server can write to `backend/logs/` (the API writes `info.log` and `error.log` there).
7. Open `http://localhost/<project-folder>/frontend/` for the shop and `http://localhost/<project-folder>/backend/public/v1/docs/` for the API documentation.

**Without XAMPP (PHP built-in server).** Steps 3 to 5 are the same, with MySQL running. Then, in the project folder:

```bash
php -S localhost:8000 server.php
```

`server.php` does the job of Apache and `.htaccess`: it serves real files directly and sends every other `/backend/...` request to `backend/index.php`. Open `http://localhost:8000/frontend/` for the shop and `http://localhost:8000/backend/public/v1/docs/` for Swagger UI; the API base URL is `http://localhost:8000/backend`. Stop the server with Ctrl+C.

The frontend uses `fetch()` to load its pages, so it must be opened through a web server and not by double-clicking `index.html` directly.

## REST API

The backend is a FlightPHP REST API in `backend/`. Every request goes through `backend/.htaccess` to `backend/index.php`, which registers the services and loads the route files. Before a route runs, the middleware (`backend/middleware/`) logs the request and checks the token and the role. The code has three layers: routes (`backend/routes/`) read the request and answer with JSON, services (`backend/services/`) validate the data and apply the business rules, and DAOs (`backend/dao/`) run the SQL with PDO prepared statements.

Base URL: `http://localhost/<project-folder>/backend`

| Resource | Endpoints |
|---|---|
| Authentication | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `PUT /auth/me`, `PUT /auth/password` |
| Dashboard | `GET /dashboard` (shop totals for admins, own order numbers for customers) |
| Users | `GET /users` (`?role=`), `GET /users/{id}`, `GET /users/{id}/orders`, `POST /users`, `PUT /users/{id}`, `DELETE /users/{id}` |
| Categories | `GET /categories`, `GET /categories/{id}`, `GET /categories/{id}/products`, `POST /categories`, `PUT /categories/{id}`, `DELETE /categories/{id}` |
| Products | `GET /products` (`?category_id=`, `?search=`, `?pet_type=`, `?featured=`), `GET /products/{id}`, `POST /products`, `PUT /products/{id}`, `DELETE /products/{id}` |
| Orders | `GET /orders`, `GET /orders/{id}`, `POST /orders`, `PUT /orders/{id}`, `PUT /orders/{id}/cancel`, `DELETE /orders/{id}` |
| Order items | `GET /order-items` (`?order_id=`), `GET /order-items/{id}`, `POST /order-items`, `PUT /order-items/{id}`, `DELETE /order-items/{id}` |
| Contacts | `GET /contacts` (`?user_id=`), `GET /contacts/{id}`, `POST /contacts`, `PUT /contacts/{id}`, `DELETE /contacts/{id}` |
| Breed facts (external API) | `GET /products/{id}/breed-facts` |

Every answer is JSON, also the errors (`{"error": "..."}`). Status codes: `200` OK, `201` created, `400` invalid data, `401` missing, invalid or expired token, `403` the role is not allowed, `404` not found (also for an order of another customer), `405` wrong method, `409` a business rule was broken (for example deleting a category that still has products, or ordering more than is in stock), `500` unexpected server error (the details go only to `backend/logs/error.log`), `503` the external API is not available.

Main business rules: prices and order totals always come from the database, never from the request; placing an order reduces the stock and cancelling it returns the stock; order status goes `pending` -> `shipped` -> `delivered`, and a pending or shipped order can be cancelled; only pending orders can have their items changed; only delivered or cancelled orders can be deleted; at most 4 products can be featured; emails and category names are unique; users with orders, categories with products and products that were ordered cannot be deleted; the shop always keeps at least one admin. The user of an order always comes from the token, never from the request body.

## Authentication, middleware and logging

`POST /auth/register` and `POST /auth/login` answer with the user and a JWT token (library `firebase/php-jwt`, HS256, valid for 24 hours). Passwords are stored only as bcrypt hashes. The client sends the token as `Authorization: Bearer <token>`.

| Middleware | Job |
|---|---|
| `AuthMiddleware` | verifies the token, answers `401` if it is missing, invalid or expired. On public routes the token is optional. |
| `RoleMiddleware` | checks the role, answers `403` if it is not allowed |
| `RequestLogMiddleware` | writes one line per request to the info log |
| `ErrorMiddleware` | turns every exception into a JSON answer and writes `401`, `403` and `500` to the error log. The client never sees SQL, file paths or stack traces. |

The route files put their routes into groups with the right middleware, for example `[new AuthMiddleware(), new RoleMiddleware([Roles::ADMIN])]` for admin routes.

Logs are in `backend/logs/` (not in Git). `info.log` has every request, logins, registrations and external API calls. `error.log` has failed logins, rejected requests, unhandled exceptions, database errors and external API failures. Passwords and tokens are never logged.

```
[2026-12-17 14:05:12] INFO GET /orders 200 user=2 role=customer 6ms
[2026-12-17 14:05:20] ERROR LOGIN FAILED email=amina.karic@example.com
[2026-12-17 14:05:31] ERROR GET /users 403 user=2 role=customer You do not have permission to do this
```

## Frontend

The frontend is a single-page application. `js/app.js` is the router: it loads the view for the current hash (for example `#/shop`) and calls `init()` of its controller.

- `views/` has only HTML.
- `js/controllers/` handles events and the page content. The admin page has one controller per tab.
- `js/services/` has one function per API request. These are the only files that use `RestClient`.
- `js/rest-client.js` is the only file that calls `$.ajax`. It adds the token, sends the user to the login page on `401` and shows a message on `403`.
- `js/auth.js` keeps the token in `localStorage` and reads the name and role from it. `js/cart.js` keeps product ids and quantities in `localStorage`, separately for every account (a visitor's cart moves to the account after login); names, prices and stock always come from the API.

Elements with the classes `admin-only`, `customer-only`, `user-only` and `guest-only` are shown only to that kind of user. The API checks every permission again.

## API documentation

The API is documented with OpenAPI 3 (swagger-php attributes in `backend/public/v1/docs/`). Swagger UI: `http://localhost/<project-folder>/backend/public/v1/docs/`. The raw OpenAPI JSON is at `backend/public/v1/docs/swagger.php`. To try protected endpoints, log in with `POST /auth/login`, click Authorize and paste the token. "Try it out" sends real requests, so a `POST` or `DELETE` there really changes the database.

## Live deployment

Deployment link will be added in Milestone 5.

## Project structure

```
Petly/
├── AGENTS.md
├── README.md
├── CLAUDE.md
├── docs/
│   ├── AI_LOG.md
│   └── ERD.png
├── .gitignore
├── server.php                (router for the PHP built-in server)
├── backend/
│   ├── config/
│   │   ├── config.example.php
│   │   └── config.php        (not in Git)
│   ├── .htaccess
│   ├── index.php
│   ├── composer.json
│   ├── composer.lock
│   ├── vendor/               (not in Git)
│   ├── dao/
│   │   ├── BaseDao.php
│   │   ├── UserDao.php
│   │   ├── CategoryDao.php
│   │   ├── ProductDao.php
│   │   ├── OrderDao.php
│   │   ├── OrderItemDao.php
│   │   └── ContactDao.php
│   ├── database/
│   │   └── petly.sql
│   ├── services/
│   │   ├── BaseService.php
│   │   ├── AuthService.php
│   │   ├── DashboardService.php
│   │   ├── UserService.php
│   │   ├── CategoryService.php
│   │   ├── ProductService.php
│   │   ├── OrderService.php
│   │   ├── OrderItemService.php
│   │   ├── ContactService.php
│   │   ├── BreedFactService.php
│   │   ├── ExternalApiException.php
│   │   ├── UnauthorizedException.php
│   │   └── ForbiddenException.php
│   ├── routes/
│   │   ├── AuthRoutes.php
│   │   ├── DashboardRoutes.php
│   │   ├── UserRoutes.php
│   │   ├── CategoryRoutes.php
│   │   ├── ProductRoutes.php
│   │   ├── OrderRoutes.php
│   │   ├── OrderItemRoutes.php
│   │   ├── ContactRoutes.php
│   │   └── BreedFactRoutes.php
│   ├── public/v1/docs/
│   │   ├── index.html        (Swagger UI)
│   │   ├── swagger.php       (generates the OpenAPI JSON)
│   │   ├── doc_setup.php     (API info and schemas)
│   │   └── paths/            (one *Paths.php class per route file)
│   ├── utils/
│   │   ├── Logger.php
│   │   └── Roles.php
│   ├── middleware/
│   │   ├── AuthMiddleware.php
│   │   ├── RoleMiddleware.php
│   │   ├── RequestLogMiddleware.php
│   │   └── ErrorMiddleware.php
│   └── logs/                 (info.log, error.log; not in Git)
└── frontend/
    ├── index.html
    ├── css/style.css
    ├── js/
    │   ├── config.js         (API base URL)
    │   ├── auth.js
    │   ├── rest-client.js
    │   ├── utils.js
    │   ├── cart.js
    │   ├── services/         (one *-service.js per API resource)
    │   ├── controllers/      (one *-controller.js per view and admin tab)
    │   └── app.js            (router)
    ├── views/
    └── assets/
```

## Technology stack

PHP 8 (FlightPHP 3, PDO, swagger-php 6, php-jwt 7, Composer), MySQL, JavaScript with jQuery, HTML, CSS, Bootstrap 5, DataTables, toastr, BlockUI, Swagger UI. The browser tab icon uses the paw from [Phosphor Icons](https://phosphoricons.com) (MIT license).