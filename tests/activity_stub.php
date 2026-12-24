<?php
// SPDX-FileCopyrightText: Donovan Worrell
//
// SPDX-License-Identifier: Apache-2.0
//
// Loaded before activity.php by activity_test.php. It stands in for curl, so no test
// contacts GitHub, and it writes what happened to report.json beside the page's copy.
// The runner disables the real curl functions, which lets PHP 8 define these instead.
declare(strict_types=1);

foreach (['CURLOPT_RETURNTRANSFER', 'CURLOPT_TIMEOUT', 'CURLOPT_HTTPHEADER', 'CURLINFO_RESPONSE_CODE'] as $i => $name) {
    if (!defined($name)) {
        define($name, $i + 1);
    }
}

final class FakeGitHub
{
    /** @var array{search: list<?array>, fork: list<?array>} one answer per page; null is a failure */
    public static array $answers;
    /** @var list<array{url: string, cache_age: ?int}> */
    public static array $requests = [];
}

FakeGitHub::$answers = json_decode((string) file_get_contents(getcwd() . '/answers.json'), true);

function curl_init(string $url): object
{
    $cache = getcwd() . '/.activity-cache.json';
    clearstatcache();
    FakeGitHub::$requests[] = ['url' => $url, 'cache_age' => is_file($cache) ? time() - filemtime($cache) : null];
    parse_str((string) parse_url($url, PHP_URL_QUERY), $query);
    $kind = str_contains($url, '/search/commits?') ? 'search' : 'fork';
    return (object) ['answer' => FakeGitHub::$answers[$kind][(int) $query['page'] - 1] ?? null];
}

function curl_setopt_array(object $request, array $options): bool
{
    return true;
}

function curl_exec(object $request): string
{
    return $request->answer === null ? '{"message":"down"}' : (string) json_encode($request->answer);
}

function curl_getinfo(object $request, int $option): int
{
    return $request->answer === null ? 500 : 200;
}

register_shutdown_function(function (): void {
    file_put_contents(getcwd() . '/report.json', json_encode([
        'status' => http_response_code() ?: 200,
        'requests' => FakeGitHub::$requests,
    ]));
});
