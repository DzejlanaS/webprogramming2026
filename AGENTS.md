# AGENTS.md

This file provides the main information and guidelines for AI coding assistants working on the Petly project. Read it before making any changes to the code.

## About the Project

Petly is a pet shop e-commerce web application developed for the IT 2001 Web Programming course at International Burch University.

The idea is to create a platform where customers can browse and purchase pet products such as food, toys, accessories, grooming supplies, and health products. Users can add products to their cart, place orders, and choose delivery within Bosnia and Herzegovina. Payment is handled through cash on delivery.

There is also a Shop Admin role responsible for managing products, categories, customer orders, users, and contact messages. Admins can also select which products will be displayed as featured products on the homepage.

## Technologies

The project uses the following technologies:

- Backend: PHP with the FlightPHP framework
- Database: MySQL with PDO for database operations
- Authentication: JWT tokens with firebase/php-jwt 7
- Frontend: HTML, CSS, and JavaScript with jQuery
- UI: Bootstrap 5, Bootstrap Icons, DataTables, toastr, and BlockUI, loaded through CDN

The frontend does not use React, Vue, or any other JavaScript framework.

The project should stay within these technologies. Do not introduce additional languages, runtimes, build tools, or testing tools such as Python or Node.js.

## Project Architecture

The backend follows a three-layer architecture consisting of Routes, Services, and DAO. Middleware runs before the routes.

### 1. Routes

Location: `backend/routes/`

Routes are responsible for receiving HTTP requests, calling the appropriate service method, and returning JSON responses with the correct HTTP status codes.

Each route should call exactly one service method.

Routes should not contain SQL queries or business logic.

There is one route file per resource (`AuthRoutes.php`, `DashboardRoutes.php`, `UserRoutes.php`, `CategoryRoutes.php`, `ProductRoutes.php`, `OrderRoutes.php`, `OrderItemRoutes.php`, `ContactRoutes.php`, `BreedFactRoutes.php`). Routes use plural nouns and `@id:[0-9]+` for ids, read the body with `Flight::request()->data->getData()` and query parameters with `Flight::request()->query`, cast the id with `(int)`, and answer with `Flight::json()`. When a service returns `null` (or `false` from `delete()`), the route answers 404. `POST` answers 201.

`backend/index.php` is the front controller: it loads `vendor/autoload.php`, registers every service with `Flight::register('productService', 'ProductService')`, registers the error and request log middleware, and loads the route files. `backend/.htaccess` sends every request that is not a real file or folder to `index.php` and passes the `Authorization` header on to PHP.

### 2. Services

Location: `backend/services/`

Services handle the main application logic. This includes validating user input, applying business rules, and communicating with one or more DAO methods.

Services should not contain SQL queries or directly handle HTTP requests and responses.

Services report problems with exceptions and never know about HTTP. Invalid or missing input throws `InvalidArgumentException` (answered with 400), a broken business rule throws `DomainException` (409), a failing external API throws `ExternalApiException` (503), a failed login or a deleted account throws `UnauthorizedException` (401), and a missing object is returned as `null` (the route answers 404). `ErrorMiddleware` turns these into JSON answers with `Flight::jsonHalt()`; anything else becomes a 500 with a general message, and the real error goes to `backend/logs/error.log`.

Services build a new allow-listed array before calling the DAO and never pass the request body on. Prices, totals, the order status on creation and the payment method always come from the server, never from the client. The id and role of the logged-in user always come from the token (`Flight::get('user')`), never from the request body. An order of another customer is answered like a missing one (404).

Every entity service extends `BaseService`, which holds `getAll()`, `getById()`, `delete()` and small validation helpers (`requiredText()`, `optionalText()`, `requiredEmail()`, `toInt()`). A service that needs several tables receives the extra DAOs through its constructor with default values (dependency injection), for example `OrderService` uses `OrderDao`, `OrderItemDao`, `ProductDao` and `UserDao`. `BreedFactService` calls TheDogAPI and TheCatAPI with cURL and a timeout.

### 3. Middleware

Location: `backend/middleware/`

- `AuthMiddleware` verifies the JWT token, stores the user with `Flight::set('user', ...)`, and throws `UnauthorizedException` (401) when the token is missing, invalid, or expired. With `new AuthMiddleware(required: false)` the token is optional, which is used for public routes.
- `RoleMiddleware` takes the allowed roles and throws `ForbiddenException` (403) for any other role.
- `RequestLogMiddleware` is registered with `Flight::before('start', ...)` and writes one line per request.
- `ErrorMiddleware` is registered with `Flight::map('error', ...)`, `notFound`, and `methodNotFound`.

Never check tokens or roles inside a route. Put the route into a `Flight::group('', function () { ... }, [...])` with the right middleware, or use `->addMiddleware(...)` for a single route. Every new route needs a decision about who may call it. Use the constants from `backend/utils/Roles.php` instead of writing role names as strings.

### 4. DAO

Location: `backend/dao/`

The DAO layer is responsible for all database operations.

All SQL queries must be written here and executed using PDO prepared statements.

Each DAO should extend a shared `BaseDao`, which handles the database connection and common CRUD operations.

Do not place business logic or HTTP-related code inside DAO classes.

Current DAO classes (one per table): `UserDao`, `CategoryDao`, `ProductDao`, `OrderDao`, `OrderItemDao` and `ContactDao`. `BaseDao` provides `getAll()`, `getById($id)`, `insert($data)`, `update($id, $data)` and `delete($id)`. A child DAO only passes its table name to `BaseDao` and adds queries that are specific to its table. `insert()` and `update()` build column names from the array keys, so only a service may call them, and only with keys it chose itself, never with keys taken directly from a request.

When several changes belong together (an order and its order items), use a transaction in the DAO (`beginTransaction()`, `commit()`, `rollBack()`), as in `OrderDao::createOrder()`.

## Database

The database is MySQL and is named `Petly`. The schema and the sample data live in `backend/database/petly.sql`. Any change to the schema must be made in that file too, so that the project can always be set up again by importing it.

Tables: `users`, `categories`, `products`, `orders`, `order_items`, `contacts`. Every table has an `id INT AUTO_INCREMENT` primary key, and foreign keys are named after the table they point to (`user_id`, `category_id`, `order_id`, `product_id`).

Prices are stored as `DECIMAL`, never as `FLOAT`. Passwords are stored only as hashes (`password_hash`) and the hash is never returned by the API. The address columns of `users` are optional and fill the checkout form. `categories.icon` is the name of a Bootstrap icon. `products.pet_type` (`dog`, `cat` or `both`) says which animal a product is for and decides which breed facts the product detail page shows.

## API Documentation

The API is documented with OpenAPI using swagger-php 6 and PHP 8 attributes (`use OpenApi\Attributes as OA;`). `backend/public/v1/docs/doc_setup.php` holds the API info, the server URL and the reusable schemas (an input schema and an output schema per entity, plus `Error` and `Message`). Every route file has a matching class in `paths/` with one empty method per endpoint that only carries the attribute. The `bearerAuth` security scheme applies to every endpoint, public endpoints have `security: []`, and protected endpoints document 401 (and 403 for admin routes). Whenever a route is added or changed, change its attribute in the same commit and check Swagger UI at `backend/public/v1/docs/`. Paths use `{id}` (OpenAPI), not `@id` (FlightPHP).

## Logging

`backend/utils/Logger.php` writes `backend/logs/info.log` and `backend/logs/error.log` with lines like `[2026-12-01 14:05:12] INFO GET /orders 200 user=2 role=customer 6ms`. The info log has every request, logins, registrations, and successful external API calls. The error log has failed logins, rejected requests (401 and 403), unhandled exceptions, database errors, and external API failures. Never log passwords, tokens or API keys.

## Configuration

Database credentials, JWT secrets, and other sensitive configuration values should be stored in:

`backend/config/config.php`

This file must never be committed to Git. Besides the database settings it holds the JWT secret and the token lifetime, and the TheDogAPI and TheCatAPI URLs and keys and the external API timeout.

Instead, keep a `backend/config/config.example.php` file in the repository to show which configuration values are required.

## Frontend Structure

The frontend is built as a single-page application using HTML, CSS, and JavaScript with jQuery.

Navigation is handled through a hash-based router, using URLs such as:

- `#/home`
- `#/shop`
- `#/product/1`
- `#/cart`
- `#/order-confirmation/4`
- `#/admin`

Pages should load dynamically without refreshing the entire application.

Each page has its own HTML fragment inside `frontend/views/`. These fragments are loaded by the router in `js/app.js` using JavaScript `fetch()`.

The JavaScript is split into layers:

- `views/*.html` contain only HTML. No `<script>`, no `onclick`, no data.
- `js/controllers/*-controller.js` handle events and the DOM, and ask services for data. There is one controller per view with an `init()` method, registered in `CONTROLLERS` in `js/app.js`. The admin view has one more controller per tab.
- `js/services/*-service.js` are the only files that call the backend. Every function is one `RestClient` call with `onSuccess` and `onError`. Services know URLs, not the DOM.
- `js/rest-client.js` is the only file that calls `$.ajax`. It adds the token, blocks the page during POST, PUT, and DELETE, sends the user to the login page on 401, and shows a message on 403.
- `js/auth.js` stores and reads the token, `js/cart.js` stores product ids and quantities separately for every account, `js/utils.js` has shared helpers.

Nothing that exists in the database may be written into the HTML or JavaScript. Lists, selects, prices, and numbers always come from the API.

Values from the API must be inserted with `.text()` or `Utils.escape()`, never as raw HTML.

Use the classes `admin-only`, `customer-only`, `user-only`, and `guest-only` to show something only to some users. This is only for the layout, the backend must check the permission too.

Because of this, the application needs to run through a local web server such as XAMPP with Apache. Opening `index.html` directly in the browser will not work correctly. Without XAMPP, run `php -S localhost:8000 server.php` in the project folder: `server.php` serves real files and sends other `/backend/...` requests to `backend/index.php`, like `.htaccess` does on Apache.

JavaScript functionality should be organized into separate files based on the features they handle.

## Folder Structure

    Petly/
    ├── AGENTS.md
    ├── README.md
    ├── CLAUDE.md
    ├── docs/
    │   ├── AI_LOG.md
    │   └── ERD.png
    ├── .gitignore
    ├── server.php               (router for php -S localhost:8000 server.php)
    ├── backend/
    │   ├── .htaccess
    │   ├── index.php
    │   ├── composer.json
    │   ├── composer.lock
    │   ├── vendor/              (Composer, not in Git)
    │   ├── routes/              (one *Routes.php file per resource)
    │   ├── services/            (BaseService + one service per entity, AuthService, DashboardService, BreedFactService, exceptions)
    │   ├── public/v1/docs/      (Swagger UI, swagger.php, doc_setup.php, paths/*Paths.php)
    │   ├── utils/
    │   │   ├── Logger.php
    │   │   └── Roles.php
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
    │   ├── middleware/          (Auth, Role, RequestLog, Error)
    │   ├── config/
    │   │   ├── config.example.php
    │   │   └── config.php
    │   └── logs/
    └── frontend/
        ├── index.html
        ├── css/
        │   └── style.css
        ├── js/
        │   ├── config.js
        │   ├── auth.js
        │   ├── rest-client.js
        │   ├── utils.js
        │   ├── cart.js
        │   ├── services/        (one *-service.js per API resource)
        │   ├── controllers/     (one *-controller.js per view and admin tab)
        │   └── app.js
        ├── views/
        └── assets/

Keep the project organized according to this structure. New files should be placed in the appropriate folders.

## Naming Conventions

To keep the code consistent, follow these naming conventions throughout the project.

### PHP

- Class names use PascalCase, for example `ProductDao`, `ProductService`, and `AuthMiddleware`.
- Methods and variables use camelCase.
- Class names should clearly describe their purpose.

### Database

- Tables and columns use snake_case.
- Table names should be plural, such as `products`, `categories`, and `order_items`.

### API

- Use RESTful endpoints with plural resource names.
- For example, `/products` for a collection and `/products/5` for a specific product.

### JavaScript and HTML

- JavaScript files and HTML view files use kebab-case, such as `product-detail.html` and `product-detail-controller.js`.
- JavaScript variables and functions use camelCase.
- Every file defines one global object with the name of the file, for example `const ProductService = { ... }` and `const ShopController = { ... }`.
- Do not introduce ES modules, since the project uses regular JavaScript script files. A new file needs a script tag in `index.html`, after the files it uses.

### CSS

- CSS classes use kebab-case.
- Use the `petly-` prefix for custom project-specific classes when appropriate, for example `btn-petly-primary`.

## Development Guidelines

Follow these rules when working on the project.

### 1. Use only the existing technology stack

Stick to PHP, JavaScript, HTML, CSS, and MySQL.

Do not add other programming languages, runtimes, frameworks, build systems, or testing tools. Any scripts or local testing setup should also respect this requirement.

### 2. Keep the code clean

Do not add comments inside PHP, JavaScript, HTML, or CSS files.

The code should be written clearly enough to understand without unnecessary comments.

If an important technical decision needs an explanation, document it in `CLAUDE.md` instead.

### 3. Keep the architecture consistent

When implementing backend functionality, always respect the separation between Routes, Services, and DAO.

Database queries belong in DAO classes, business logic belongs in services, and HTTP handling belongs in routes.

Do not mix responsibilities between these layers.

### 4. Follow the UI rules

Do not use emojis as icons or as replacements for images.

Use Bootstrap Icons for interface icons and actual images for products and other visual content.

Keep the design consistent with the existing Petly styling and Bootstrap components.

### 5. Keep the writing simple

Do not use em dashes in UI text, documentation, commit messages, or any other written content. Use a regular hyphen instead.

Keep labels, messages, and descriptions clear and natural.

### 6. Test frontend changes

Every frontend change should be tested in a browser before considering it complete.

Do not assume that something works just because the code looks correct.

Check that navigation, page rendering, and related functionality work as expected.

### 7. Keep documentation updated

Whenever you make changes to the project structure, architecture, or important implementation decisions, update `CLAUDE.md`.

The goal is to make it easy for another AI assistant or a new session to understand the current state of the project without having to explore the entire codebase again.

## General Approach

When making changes, try to keep the implementation simple, organized, and consistent with the existing project.

Avoid introducing unnecessary complexity or changing parts of the application that are not related to the current task.

Reuse existing functionality where possible, follow the established naming conventions, and make sure new features fit into the current architecture.
