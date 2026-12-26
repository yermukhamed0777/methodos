import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRss, parseTelegram } from '../lib/feeds.js';
import { inspectSources } from '../lib/content-updates.js';

const source = { id: 'test', name: 'Test', kind: 'rss' };

test('RSS CDATA and Atom alternate links retain title, text and date', () => {
  const entries = parseRss(
    `<feed>
    <item><title>Student scholarship</title><description><![CDATA[<p>Open to undergraduates</p>]]></description><link>https://example.org/a</link><pubDate>2026-01-01</pubDate></item>
    <entry><title>Summer internship</title><link rel="self" href="https://example.org/feed"/><link rel="alternate" href="https://example.org/b"/><updated>2026-01-02</updated></entry>
  </feed>`,
    source,
  );
  assert.deepEqual(
    entries.map((e) => e.url),
    ['https://example.org/a', 'https://example.org/b'],
  );
  assert.match(entries[0].excerpt, /Open to undergraduates/);
  assert.equal(entries[1].publishedAt, '2026-01-02T00:00:00.000Z');
});

test('public message extraction separates lines and ignores scripts', () => {
  const [item] = parseTelegram(
    `<div data-post="news/10" class="extra tgme_widget_message">
    <div class="tgme_widget_message_text">Research internship<br>for students<script>hidden</script><a href="https://example.org/info"> details</a></div>
    <time datetime="2026-01-01"></time></div>`,
    { ...source, kind: 'telegram' },
  );
  assert.equal(item.title, 'Research internship for students details');
  assert.deepEqual(item.links, ['https://example.org/info']);
});

test('review keeps same-site leads and excludes navigation links', async () => {
  const result = await inspectSources({
    records: [],
    sources: [{ url: 'https://example.org/news', recordIds: [] }],
    fetcher: async () =>
      new Response(`<nav><a href="/menu">Student scholarships</a></nav>
 <main><a href="/award">Student fellowship</a><a href="https://other.example/jobs">Summer internships</a></main>`),
  });
  assert.equal(result.failed, 0);
  assert.deepEqual(
    result.candidates.map((c) => c.sourceUrl),
    ['https://example.org/award'],
  );
});
