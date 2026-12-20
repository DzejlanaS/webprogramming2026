<?php
require __DIR__ . '/vendor/autoload.php';

date_default_timezone_set('Europe/Sarajevo');

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/utils/Logger.php';
require_once __DIR__ . '/utils/Roles.php';
require_once __DIR__ . '/services/ExternalApiException.php';
require_once __DIR__ . '/services/UnauthorizedException.php';
require_once __DIR__ . '/services/ForbiddenException.php';
require_once __DIR__ . '/services/AuthService.php';
require_once __DIR__ . '/services/UserService.php';
require_once __DIR__ . '/services/CategoryService.php';
require_once __DIR__ . '/services/ProductService.php';
require_once __DIR__ . '/services/OrderService.php';
require_once __DIR__ . '/services/OrderItemService.php';
require_once __DIR__ . '/services/ContactService.php';
require_once __DIR__ . '/services/BreedFactService.php';
require_once __DIR__ . '/services/DashboardService.php';
require_once __DIR__ . '/middleware/RequestLogMiddleware.php';
require_once __DIR__ . '/middleware/ErrorMiddleware.php';
require_once __DIR__ . '/middleware/AuthMiddleware.php';
require_once __DIR__ . '/middleware/RoleMiddleware.php';

Flight::register('authService', 'AuthService');
Flight::register('userService', 'UserService');
Flight::register('categoryService', 'CategoryService');
Flight::register('productService', 'ProductService');
Flight::register('orderService', 'OrderService');
Flight::register('orderItemService', 'OrderItemService');
Flight::register('contactService', 'ContactService');
Flight::register('breedFactService', 'BreedFactService');
Flight::register('dashboardService', 'DashboardService');

$errorMiddleware = new ErrorMiddleware();
Flight::map('error', [$errorMiddleware, 'handle']);
Flight::map('notFound', [$errorMiddleware, 'notFound']);
Flight::map('methodNotFound', [$errorMiddleware, 'methodNotFound']);

Flight::before('start', [new RequestLogMiddleware(), 'before']);

require_once __DIR__ . '/routes/AuthRoutes.php';
require_once __DIR__ . '/routes/UserRoutes.php';
require_once __DIR__ . '/routes/CategoryRoutes.php';
require_once __DIR__ . '/routes/ProductRoutes.php';
require_once __DIR__ . '/routes/OrderRoutes.php';
require_once __DIR__ . '/routes/OrderItemRoutes.php';
require_once __DIR__ . '/routes/ContactRoutes.php';
require_once __DIR__ . '/routes/BreedFactRoutes.php';
require_once __DIR__ . '/routes/DashboardRoutes.php';

Flight::start();
