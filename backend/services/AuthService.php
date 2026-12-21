<?php
use Firebase\JWT\JWT;

require_once __DIR__ . '/BaseService.php';
require_once __DIR__ . '/UnauthorizedException.php';
require_once __DIR__ . '/UserService.php';
require_once __DIR__ . '/../dao/UserDao.php';
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../utils/Logger.php';
require_once __DIR__ . '/../utils/Roles.php';

class AuthService extends BaseService
{
    private const PROFILE_FIELDS = ['first_name', 'last_name', 'email', 'phone', 'street', 'city', 'postal_code'];

    public function __construct(
        UserDao $userDao = new UserDao(),
        private UserService $userService = new UserService(),
    ) {
        parent::__construct($userDao);
    }

    public function register(array $data): array
    {
        $data['role'] = Roles::CUSTOMER;
        $user = $this->userService->create($data);
        Logger::info("REGISTER user={$user['id']} role={$user['role']}");
        return $this->withToken($user);
    }

    public function login(array $data): array
    {
        $email = $this->requiredEmail($data);
        $password = $data['password'] ?? null;
        if (!is_string($password) || $password === '') {
            throw new InvalidArgumentException('Password is required');
        }

        $user = $this->dao->getByEmail($email);
        if ($user === null || !password_verify($password, $user['password_hash'])) {
            Logger::error("LOGIN FAILED email=$email");
            throw new UnauthorizedException('Invalid email or password');
        }

        Logger::info("LOGIN user={$user['id']} role={$user['role']}");
        return $this->withToken($this->userService->getById($user['id']));
    }

    public function getProfile(int $userId): array
    {
        $user = $this->userService->getById($userId);
        if ($user === null) {
            throw new UnauthorizedException('This account no longer exists');
        }
        return $user;
    }

    public function updateProfile(int $userId, array $data): array
    {
        $this->getProfile($userId);
        $allowed = array_intersect_key($data, array_flip(self::PROFILE_FIELDS));
        return $this->withToken($this->userService->update($userId, $allowed));
    }

    public function changePassword(int $userId, array $data): void
    {
        $this->getProfile($userId);
        $current = $data['current_password'] ?? null;
        $user = $this->dao->getById($userId);
        if (!is_string($current) || !password_verify($current, $user['password_hash'])) {
            throw new InvalidArgumentException('Current password is not correct');
        }
        $this->userService->update($userId, ['password' => $data['new_password'] ?? null]);
    }

    private function withToken(array $user): array
    {
        $payload = [
            'user' => [
                'id'         => $user['id'],
                'first_name' => $user['first_name'],
                'email'      => $user['email'],
                'role'       => $user['role'],
            ],
            'iat' => time(),
            'exp' => time() + Config::JWT_EXPIRATION(),
        ];
        return ['user' => $user, 'token' => JWT::encode($payload, Config::JWT_SECRET(), 'HS256')];
    }
}
