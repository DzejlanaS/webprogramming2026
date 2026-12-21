<?php

class RequestLogMiddleware
{
    private float $start;

    public function before(): void
    {
        $this->start = microtime(true);
        register_shutdown_function([$this, 'writeLog']);
    }

    public function writeLog(): void
    {
        $duration = (int) round((microtime(true) - $this->start) * 1000);
        Logger::info(Logger::describeRequest(http_response_code()) . " {$duration}ms");
    }
}
