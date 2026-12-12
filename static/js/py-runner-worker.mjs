// PyRunner worker: runs Python snippets on MicroPython's WebAssembly build.
//
// Loaded as a *module* worker (`new Worker(url, {type: 'module'})`) because
// static/vendor/micropython/micropython.mjs is an ES module. A classic worker
// cannot import it, and importScripts() refuses `export` syntax.
//
// Kept ASCII-only on purpose: this file is served as a plain static asset
// (no bundler, no charset header of its own). All user-facing Chinese text
// lives in src/components/PyRunner.tsx instead.
//
// Protocol
//   main -> worker  {type: 'init', moduleUrl, wasmUrl}
//   worker -> main  {type: 'ready', version} | {type: 'fatal', text}
//   main -> worker  {type: 'run', code}
//   worker -> main  {type: 'out', text}                one line of stdout
//                   {type: 'err', text}                one line of stderr
//                   {type: 'done', ms}                 finished without raising
//                   {type: 'raised', text, kind, ms}   Python raised
//
// Note: this build's mp_js_do_exec does not hand expression values back to
// JavaScript (runPython returns null even for "1 + 1"), so every result the
// reader sees has to come through print() / stdout. That is why the version
// probe below runs as a statement and is read out of the capture buffer.
//
// The main thread owns the timeout: it terminates this worker when a snippet
// runs too long, so an infinite loop cannot wedge the page.

const OUT_LIMIT = 200;
const MAX_LINE = 400;
const HEAP_BYTES = 4 * 1024 * 1024;

let mp = null;
let emitted = 0;
let truncated = false;
/** 'capture' swallows stdout into captureBuf; 'run' forwards it to the page. */
let mode = 'capture';
let captureBuf = [];

function post(msg) {
  self.postMessage(msg);
}

function emitLine(kind, text) {
  const line = String(text);
  if (mode === 'capture') {
    captureBuf.push(line);
    return;
  }
  if (emitted >= OUT_LIMIT) {
    if (!truncated) {
      truncated = true;
      post({type: 'out', text: '... output truncated at ' + OUT_LIMIT + ' lines'});
    }
    return;
  }
  emitted += 1;
  const clipped = line.length > MAX_LINE ? line.slice(0, MAX_LINE) + ' ...' : line;
  post({type: kind, text: clipped});
}

function messageOf(err) {
  if (err && typeof err.message === 'string' && err.message.length > 0) {
    return err.message;
  }
  if (err && typeof err === 'string') return err;
  try {
    return String(err);
  } catch {
    return 'unknown error';
  }
}

function probeVersion() {
  captureBuf = [];
  mode = 'capture';
  try {
    mp.runPython('import sys\nprint(sys.version)');
    return captureBuf.join(' ').trim();
  } catch {
    return '';
  } finally {
    mode = 'run';
    captureBuf = [];
  }
}

self.onmessage = async (event) => {
  const msg = event.data || {};

  if (msg.type === 'init') {
    if (mp) {
      post({type: 'ready', version: probeVersion()});
      return;
    }
    try {
      const mod = await import(msg.moduleUrl);
      mp = await mod.loadMicroPython({
        url: msg.wasmUrl,
        heapsize: HEAP_BYTES,
        linebuffer: true,
        stdout: (line) => emitLine('out', line),
        stderr: (line) => emitLine('err', line),
      });
      post({type: 'ready', version: probeVersion()});
    } catch (err) {
      mp = null;
      post({type: 'fatal', text: messageOf(err)});
    }
    return;
  }

  if (msg.type === 'run') {
    if (!mp) {
      post({type: 'fatal', text: 'interpreter is not ready'});
      return;
    }
    mode = 'run';
    emitted = 0;
    truncated = false;
    const started = Date.now();
    try {
      mp.runPython(msg.code);
      post({type: 'done', ms: Date.now() - started});
    } catch (err) {
      post({
        type: 'raised',
        text: messageOf(err),
        kind: (err && err.type) || 'Error',
        ms: Date.now() - started,
      });
    }
  }
};
