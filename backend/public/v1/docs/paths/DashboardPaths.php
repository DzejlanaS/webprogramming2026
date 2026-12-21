<?php
use OpenApi\Attributes as OA;

class DashboardPaths
{
    #[OA\Get(
        path: '/dashboard',
        tags: ['dashboard'],
        summary: 'Numbers for the logged-in user (admins get shop totals, customers their own orders)',
        responses: [
            new OA\Response(
                response: 200,
                description: 'Admin or customer numbers',
                content: new OA\JsonContent(oneOf: [
                    new OA\Schema(ref: '#/components/schemas/AdminDashboard'),
                    new OA\Schema(ref: '#/components/schemas/CustomerDashboard'),
                ])
            ),
            new OA\Response(response: 401, description: 'Missing, invalid or expired token', content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function getDashboard() {}
}
