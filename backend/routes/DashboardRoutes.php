<?php

Flight::route('GET /dashboard', function () {
    Flight::json(Flight::dashboardService()->getForUser(Flight::get('user')));
})->addMiddleware(new AuthMiddleware());
