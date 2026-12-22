export const CHAPTER_BODY = `
  <main>
    <h1>Queues</h1>
    <p>A queue holds work &amp; waits.</p>
    <h2>Post-commit <code>enqueue</code></h2>
    <p>The API saves the invoice.</p><p>Then it adds the job.</p>
    <video controls src="/media/queues-ch1.mp4"></video>
    <h3 id="retries">Retries</h3>
    <pre>attempts &gt; 3</pre>
    <script>const secretword = 1;</script>
    <video controls src="/media/queues-ch2.mp4"></video>
    <a href="/day-08-storage.html#keys">Storage</a>
    <a href="https://example.com/docs">Docs</a>
    <a href="#retries">Retries</a>
  </main>`;

export const SUBTITLES = `WEBVTT

1
00:00:00.500 --> 00:00:04.000
Meet Maya.

2
00:00:04.000 --> 00:00:12.000
She clicks the pay button.

00:01:15.250 --> 00:01:20.000
The worker sends a <b>receipt</b>.
`;
