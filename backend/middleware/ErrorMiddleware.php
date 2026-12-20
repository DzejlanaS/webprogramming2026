<?php

class ErrorMiddleware
{
    public function handle(Throwable $e): void
    {
        $status = match (true) {
            $e instanceof InvalidArgumentException => 400,
            $e instanceof UnauthorizedException => 401,
            $e instanceof ForbiddenException => 403,
            $e instanceof DomainException => 409,
            $e instanceof ExternalApiException => 503,
            default => 500,
        };
        $message = $e->getMessage();

        if ($status === 401 || $status === 403) {
            Logger::error(Logger::describeRequest($status) . ' ' . $message);
        }
        if ($status === 500) {
            $location = basename($e->getFile()) . ':' . $e->getLine();
            Logger::error(Logger::describeRequest($status) . ' ' . get_class($e) . ": $message ($location)");
            $message = 'Something went wrong on the server. Please try again later.';
        }

        Flight::jsonHalt(['error' => $message], $status);
    }

    public function notFound(): void
    {
        Flight::json(['error' => 'Route not found'], 404);
    }

    public function methodNotFound(): void
    {
        Flight::json(['error' => 'Method not allowed'], 405);
    }
}
