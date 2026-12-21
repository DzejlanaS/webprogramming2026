<?php
require_once __DIR__ . '/../dao/OrderDao.php';
require_once __DIR__ . '/../dao/ProductDao.php';
require_once __DIR__ . '/../dao/UserDao.php';
require_once __DIR__ . '/../utils/Roles.php';

class DashboardService
{
    public function __construct(
        private OrderDao $orderDao = new OrderDao(),
        private ProductDao $productDao = new ProductDao(),
        private UserDao $userDao = new UserDao(),
    ) {}

    public function getForUser(array $user): array
    {
        if ($user['role'] === Roles::ADMIN) {
            $summary = $this->orderDao->getSummary();
            return [
                'products'       => count($this->productDao->getAll()),
                'customers'      => count($this->userDao->getByRole(Roles::CUSTOMER)),
                'orders'         => $summary['orders'],
                'pending_orders' => $summary['pending_orders'],
                'revenue'        => $summary['delivered_amount'],
            ];
        }

        $summary = $this->orderDao->getSummaryByUserId($user['id']);
        return [
            'orders'         => $summary['orders'],
            'pending_orders' => $summary['pending_orders'],
            'total_spent'    => $summary['delivered_amount'],
        ];
    }
}
