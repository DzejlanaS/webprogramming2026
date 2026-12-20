<?php

Flight::route('POST /auth/register', function () {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::authService()->register($data), 201);
});

Flight::route('POST /auth/login', function () {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::authService()->login($data));
});

Flight::group('', function () {
    Flight::route('GET /auth/me', function () {
        Flight::json(Flight::authService()->getProfile(Flight::get('user')['id']));
    });

    Flight::route('PUT /auth/me', function () {
        $data = Flight::request()->data->getData();
        Flight::json(Flight::authService()->updateProfile(Flight::get('user')['id'], $data));
    });

    Flight::route('PUT /auth/password', function () {
        $data = Flight::request()->data->getData();
        Flight::authService()->changePassword(Flight::get('user')['id'], $data);
        Flight::json(['message' => 'Password changed']);
    });
}, [new AuthMiddleware()]);
