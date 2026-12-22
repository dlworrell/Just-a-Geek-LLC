<?php
// SPDX-FileCopyrightText: Donovan Worrell
//
// SPDX-License-Identifier: Apache-2.0
//
// Counts Donovan's public GitHub commits for the last 30 days and returns them as JSON.
// It asks GitHub at most once every six hours and keeps the answer in a hidden file, so
// visitors never contact GitHub and the page still works when GitHub does not answer.
// It uses no password or token, so it can only see public repositories.
declare(strict_types=1);

const LOGIN = 'dlworrell';
const DAYS = 30;
const KEEP_FOR = 6 * 3600;
const RETRY_AFTER = 900;
// GitHub's commit search leaves out forks, so these are counted one by one.
const FORKS = ['dlworrell/llm.asm'];
const CACHE = __DIR__ . '/.activity-cache.json';

function github(string $path): ?array
{
    $request = curl_init('https://api.github.com/' . $path);
    curl_setopt_array($request, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 8,
        CURLOPT_HTTPHEADER => ['Accept: application/vnd.github+json', 'User-Agent: activity-counter'],
    ]);
    $body = curl_exec($request);
    $ok = curl_getinfo($request, CURLINFO_RESPONSE_CODE) === 200;
    $data = $ok && is_string($body) ? json_decode($body, true) : null;
    return is_array($data) ? $data : null;
}

function count_commits(): ?array
{
    $since = gmdate('Y-m-d', time() - (DAYS - 1) * 86400);
    $days = [];
    for ($i = DAYS - 1; $i >= 0; $i--) {
        $days[gmdate('Y-m-d', time() - $i * 86400)] = 0;
    }
    $projects = [];
    $add = function (string $repo, array $commit) use (&$days, &$projects): void {
        $day = gmdate('Y-m-d', (int) strtotime($commit['commit']['committer']['date']));
        if (isset($days[$day])) {
            $days[$day]++;
            $projects[$repo] = ($projects[$repo] ?? 0) + 1;
        }
    };

    $query = rawurlencode('author:' . LOGIN . ' is:public committer-date:>=' . $since);
    $page = 0;
    do {
        $page++;
        $found = github("search/commits?q=$query&sort=committer-date&per_page=100&page=$page");
        if ($found === null || !empty($found['incomplete_results'])) {
            return null;
        }
        foreach ($found['items'] as $commit) {
            if ($commit['repository']['private'] === false) {
                $add($commit['repository']['full_name'], $commit);
            }
        }
    } while ($page < 10 && $page * 100 < $found['total_count']);

    foreach (FORKS as $repo) {
        for ($page = 1; $page <= 5; $page++) {
            $found = github("repos/$repo/commits?author=" . LOGIN . "&since={$since}T00:00:00Z&per_page=100&page=$page");
            if ($found === null) {
                return null;
            }
            foreach ($found as $commit) {
                $add($repo, $commit);
            }
            if (count($found) < 100) {
                break;
            }
        }
    }

    arsort($projects);
    $top = [];
    foreach (array_slice($projects, 0, 5, true) as $repo => $commits) {
        $top[] = ['repo' => $repo, 'commits' => $commits];
    }
    return [
        'as_of' => gmdate('Y-m-d'),
        'total' => array_sum($days),
        'days' => array_values($days),
        'top' => $top,
    ];
}

$cached = is_file(CACHE) ? file_get_contents(CACHE) : false;
if ($cached === false || time() - (int) filemtime(CACHE) > KEEP_FOR) {
    if ($cached !== false) {
        // Other visitors keep the old answer while this one refreshes it.
        touch(CACHE, time() - KEEP_FOR + RETRY_AFTER);
    }
    $fresh = count_commits();
    if ($fresh !== null) {
        $cached = json_encode($fresh);
        file_put_contents(CACHE, $cached, LOCK_EX);
    } elseif ($cached === false) {
        // Remember the failure too, so a busy page cannot flood GitHub.
        $cached = '';
        file_put_contents(CACHE, $cached, LOCK_EX);
        touch(CACHE, time() - KEEP_FOR + RETRY_AFTER);
    }
}

if ($cached === '') {
    http_response_code(503);
    exit;
}
header('Content-Type: application/json');
header('Cache-Control: public, max-age=3600');
echo $cached;
