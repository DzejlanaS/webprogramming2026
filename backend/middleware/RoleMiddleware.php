<?php

class RoleMiddleware
{
    public function __construct(private array $roles) {}

    public function before(): void
    {
        $user = Flight::get('user');
        if (!in_array($user['role'], $this->roles, true)) {
            throw new ForbiddenException('You do not have permission to do this');
        }
    }
}
