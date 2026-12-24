<?php
// SPDX-FileCopyrightText: Donovan Worrell
//
// SPDX-License-Identifier: Apache-2.0
//
// Tests public/activity.php: its cache, its retry after a failure, and its counting.
// Each visit runs a copy of the real file in its own folder, with GitHub replaced by
// activity_stub.php. Run it with: php tests/activity_test.php
declare(strict_types=1);

const SIX_HOURS = 6 * 3600;
const FIFTEEN_MINUTES = 900;
const SLACK = 30; // seconds a slow machine may add to a file's age

final class Site
{
    public string $folder;
    public string $cache;

    public function __construct()
    {
        $this->folder = sys_get_temp_dir() . '/activity-' . bin2hex(random_bytes(6));
        $this->cache = $this->folder . '/.activity-cache.json';
        mkdir($this->folder);
        copy(__DIR__ . '/../public/activity.php', $this->folder . '/activity.php');
    }

    public function __destruct()
    {
        foreach (['activity.php', 'answers.json', 'report.json', '.activity-cache.json'] as $name) {
            if (is_file("$this->folder/$name")) {
                unlink("$this->folder/$name");
            }
        }
        rmdir($this->folder);
    }

    public function saveCache(string $text, int $age): void
    {
        file_put_contents($this->cache, $text);
        touch($this->cache, time() - $age);
    }

    public function cacheAge(): int
    {
        clearstatcache();
        return time() - (int) filemtime($this->cache);
    }

    /** One visit. Each list holds GitHub's answer for page 1, 2 and so on; null or no answer is a failure. */
    public function visit(array $search = [], array $fork = []): array
    {
        file_put_contents("$this->folder/answers.json", json_encode(['search' => $search, 'fork' => $fork]));
        $process = proc_open([
            PHP_BINARY,
            '-d', 'auto_prepend_file=' . __DIR__ . '/activity_stub.php',
            '-d', 'disable_functions=curl_init,curl_setopt_array,curl_exec,curl_getinfo',
            '-d', 'display_errors=stderr',
            '-d', 'error_reporting=-1',
            'activity.php',
        ], [1 => ['pipe', 'w'], 2 => ['pipe', 'w']], $pipes, $this->folder);
        $body = stream_get_contents($pipes[1]);
        $errors = stream_get_contents($pipes[2]);
        same(0, proc_close($process), "activity.php exits cleanly: $errors");
        same('', $errors, 'activity.php reports no PHP errors');
        $report = json_decode((string) file_get_contents("$this->folder/report.json"), true);
        return ['body' => $body, 'status' => $report['status'], 'requests' => $report['requests']];
    }
}

function same(mixed $expected, mixed $actual, string $what): void
{
    if ($expected !== $actual) {
        throw new RuntimeException("$what\n    expected " . json_encode($expected) . "\n    got      " . json_encode($actual));
    }
}

function about(int $expected, int $actual, string $what): void
{
    if (abs($actual - $expected) > SLACK) {
        throw new RuntimeException("$what\n    expected about $expected seconds\n    got $actual");
    }
}

function commit(int $time, string $repo = 'dlworrell/one', bool $private = false): array
{
    return [
        'commit' => ['committer' => ['date' => gmdate('Y-m-d\TH:i:s\Z', $time)]],
        'repository' => ['full_name' => $repo, 'private' => $private],
    ];
}

function found(array $commits, ?int $total = null, bool $incomplete = false): array
{
    return ['total_count' => $total ?? count($commits), 'incomplete_results' => $incomplete, 'items' => $commits];
}

$old = '{"as_of":"2026-01-01","total":7,"days":[7],"top":[]}';

$tests = [
    'a fresh cache is served without asking GitHub' => function () use ($old): void {
        $site = new Site();
        $site->saveCache($old, SIX_HOURS - 60);
        $visit = $site->visit([found([commit(time())])], [[]]);
        same([200, $old, []], [$visit['status'], $visit['body'], $visit['requests']], 'status, body and requests');
        about(SIX_HOURS - 60, $site->cacheAge(), 'the cache keeps its age');
    },

    'the first visit asks GitHub and saves the answer' => function (): void {
        $site = new Site();
        $visit = $site->visit([found([commit(time())])], [[]]);
        same(200, $visit['status'], 'status');
        same(1, json_decode($visit['body'], true)['total'], 'total');
        same($visit['body'], file_get_contents($site->cache), 'the saved answer');
        about(0, $site->cacheAge(), 'the cache is new');
    },

    'a failed first visit answers 503 and waits 15 minutes to retry' => function (): void {
        $site = new Site();
        $visit = $site->visit([null]);
        same([503, ''], [$visit['status'], $visit['body']], 'status and body');
        same('', file_get_contents($site->cache), 'the failure is remembered as an empty cache');
        about(SIX_HOURS - FIFTEEN_MINUTES, $site->cacheAge(), 'the empty cache expires in 15 minutes');

        $visit = $site->visit([found([commit(time())])], [[]]);
        same([503, []], [$visit['status'], $visit['requests']], 'a second visit does not ask again');

        touch($site->cache, time() - SIX_HOURS - 60);
        $visit = $site->visit([found([commit(time())])], [[]]);
        same(200, $visit['status'], 'once the wait is over it asks again and recovers');
    },

    'an old cache is refreshed' => function () use ($old): void {
        $site = new Site();
        $site->saveCache($old, SIX_HOURS + 60);
        $visit = $site->visit([found([commit(time()), commit(time())])], [[]]);
        same(2, json_decode($visit['body'], true)['total'], 'the new total is served');
        same($visit['body'], file_get_contents($site->cache), 'the new answer is saved');
        about(0, $site->cacheAge(), 'the cache is new');
    },

    'other visitors keep the old answer while one visit refreshes it' => function () use ($old): void {
        $site = new Site();
        $site->saveCache($old, SIX_HOURS + 60);
        $visit = $site->visit([found([])], [[]]);
        about(SIX_HOURS - FIFTEEN_MINUTES, $visit['requests'][0]['cache_age'],
            'the old cache counts as fresh for 15 minutes before GitHub is asked');
    },

    'an old cache survives a failed refresh, which waits 15 minutes to retry' => function () use ($old): void {
        $site = new Site();
        $site->saveCache($old, SIX_HOURS + 60);
        $visit = $site->visit([null]);
        same([200, $old], [$visit['status'], $visit['body']], 'the old answer is served');
        same($old, file_get_contents($site->cache), 'the old answer is kept');
        about(SIX_HOURS - FIFTEEN_MINUTES, $site->cacheAge(), 'the next try is in 15 minutes');
        same([], $site->visit([null])['requests'], 'the next visit does not ask again');
    },

    'incomplete search results count as a failure' => function (): void {
        $visit = (new Site())->visit([found([commit(time())], null, true)], [[]]);
        same(503, $visit['status'], 'status');
    },

    'a failure on a later search page counts as a failure' => function (): void {
        $visit = (new Site())->visit([found([commit(time())], 101), null], [[]]);
        same(503, $visit['status'], 'status');
    },

    'a failure while counting a fork counts as a failure' => function (): void {
        $visit = (new Site())->visit([found([commit(time())])], [null]);
        same(503, $visit['status'], 'status');
    },

    'fork commits are added, page by page' => function (): void {
        $visit = (new Site())->visit(
            [found([commit(time())])],
            [array_fill(0, 100, commit(time())), [commit(time()), commit(time())]],
        );
        $answer = json_decode($visit['body'], true);
        same(103, $answer['total'], 'one searched commit and 102 fork commits');
        same(['repo' => 'dlworrell/llm.asm', 'commits' => 102], $answer['top'][0], 'the fork leads the list');
        same(3, count($visit['requests']), 'a short page ends the fork count');
    },

    'search pages are followed up to the total, and no further than ten' => function (): void {
        $visit = (new Site())->visit([found([commit(time())], 101), found([commit(time())], 101)], [[]]);
        same(2, json_decode($visit['body'], true)['total'], 'both pages are counted');
        same(3, count($visit['requests']), 'two search pages and one fork page');

        $visit = (new Site())->visit(array_fill(0, 12, found([commit(time())], 5000)), [[]]);
        same(10, json_decode($visit['body'], true)['total'], 'ten pages at most');
    },

    'only the 30 days up to today count' => function (): void {
        $today = intdiv(time(), 86400) * 86400;
        $first = $today - 29 * 86400;
        $commits = [commit($today), commit($today), commit($first), commit($first - 1), commit($today + 86400)];
        $visit = (new Site())->visit([found($commits)], [[commit($first), commit($first - 1)]]);
        $answer = json_decode($visit['body'], true);
        $days = array_fill(0, 30, 0);
        $days[0] = 2;
        $days[29] = 2;
        same($days, $answer['days'], 'the oldest day is first and commits outside the window are dropped');
        same(4, $answer['total'], 'total');
        foreach ($visit['requests'] as $request) {
            same(true, str_contains(rawurldecode($request['url']), '=' . gmdate('Y-m-d', $first)),
                'GitHub is asked for everything since the first day');
        }
        same(gmdate('Y-m-d', $today), $answer['as_of'], 'date');
        same([['repo' => 'dlworrell/one', 'commits' => 3], ['repo' => 'dlworrell/llm.asm', 'commits' => 1]],
            $answer['top'], 'dropped commits do not count for a project either');
    },

    'private repositories are never counted or named' => function (): void {
        $visit = (new Site())->visit([found([commit(time()), commit(time(), 'dlworrell/secret', true)])], [[]]);
        same(1, json_decode($visit['body'], true)['total'], 'total');
        same(false, str_contains($visit['body'], 'secret'), 'the private name stays out');
    },

    'the five busiest projects are listed, busiest first' => function (): void {
        $commits = [];
        foreach ([2, 6, 1, 5, 3, 4] as $count) {
            array_push($commits, ...array_fill(0, $count, commit(time(), "dlworrell/p$count")));
        }
        $visit = (new Site())->visit([found($commits)], [[]]);
        same([6, 5, 4, 3, 2], array_column(json_decode($visit['body'], true)['top'], 'commits'), 'commits');
    },
];

// The page and the tests must agree on the date, so don't start just before midnight UTC.
$left = 86400 - time() % 86400;
if ($left <= SLACK) {
    sleep($left);
}

$failed = 0;
foreach ($tests as $name => $test) {
    try {
        $test();
        echo "ok   $name\n";
    } catch (Throwable $problem) {
        $failed++;
        echo "FAIL $name\n    {$problem->getMessage()}\n";
    }
}
echo count($tests) . " tests, $failed failed\n";
exit($failed === 0 ? 0 : 1);
