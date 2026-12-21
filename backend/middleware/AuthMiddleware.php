<?php
use Firebase\JWT\ExpiredException;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class AuthMiddleware
{
    public function __construct(private bool $required = true) {}

    public function before(): void
    {
        $token = $this->readToken();
        if ($token === null) {
            if ($this->required) {
                throw new UnauthorizedException('Missing authentication token');
            }
            return;
        }

        try {
            $decoded = JWT::decode($token, new Key(Config::JWT_SECRET(), 'HS256'));
        } catch (ExpiredException) {
            throw new UnauthorizedException('Your session has expired. Please log in again.');
        } catch (Exception) {
            throw new UnauthorizedException('Invalid authentication token');
        }

        Flight::set('user', (array) $decoded->user);
    }

    private function readToken(): ?string
    {
        $header = Flight::request()->getHeader('Authorization');
        if ($header === '') {
            $header = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
        }
        if (preg_match('/^Bearer\s+(\S+)$/i', $header, $matches)) {
            return $matches[1];
        }
        return null;
    }
}
