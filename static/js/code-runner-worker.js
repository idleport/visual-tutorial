// Code runner worker: executes user code off the main thread.
// Served as a plain static script, not bundled.

(function () {
  var started = Date.now();
  var pending = 0;
  var mainDone = false;
  var doneEmitted = false;

  function emit(type, text) {
    self.postMessage({type: type, text: text, time: Date.now() - started});
  }

  function format(value) {
    if (typeof value === 'string') return value;
    if (value === undefined) return 'undefined';
    if (typeof value === 'function') return String(value);
    if (value instanceof Error) return value.name + ': ' + value.message;
    try {
      return JSON.stringify(value);
    } catch (err) {
      return String(value);
    }
  }

  function maybeDone() {
    if (mainDone && pending === 0 && !doneEmitted) {
      doneEmitted = true;
      // Flush trailing microtasks (promise chains) without relying on timers,
      // so the "done" signal works in headless/virtual-time environments too.
      Promise.resolve()
        .then(function () {
          return undefined;
        })
        .then(function () {
          return undefined;
        })
        .then(function () {
          // Re-check: a microtask may have scheduled a new timer (e.g. several
          // sequential `await`s). Only finish when nothing is pending anymore.
          if (pending === 0 && mainDone) {
            emit('done');
          } else {
            doneEmitted = false;
            maybeDone();
          }
        });
    }
  }

  var capturedConsole = {
    log: function () {
      var args = Array.prototype.slice.call(arguments);
      emit('log', args.map(format).join(' '));
    },
    error: function () {
      var args = Array.prototype.slice.call(arguments);
      emit('error', args.map(format).join(' '));
    },
    warn: function () {
      var args = Array.prototype.slice.call(arguments);
      emit('error', args.map(format).join(' '));
    },
  };

  // Tracked setTimeout: keeps the worker alive until all callbacks finish,
  // and reports errors thrown inside async callbacks (the try/catch lesson).
  function safeSetTimeout(fn, ms) {
    pending++;
    return setTimeout(function () {
      try {
        fn();
      } catch (error) {
        emit('error', 'Uncaught ' + format(error));
      }
      pending--;
      maybeDone();
    }, ms || 0);
  }

  function mockFetch(url) {
    return new Promise(function (resolve) {
      safeSetTimeout(function () {
        resolve({
          ok: true,
          status: 200,
          json: function () {
            return Promise.resolve({name: 'Sample User', id: 7});
          },
        });
      }, 260);
    });
  }

  function login(user, cb) {
    safeSetTimeout(function () {
      cb(null, 'token_123');
    }, 220);
  }

  function getProfile(token, cb) {
    safeSetTimeout(function () {
      cb(null, {id: 7});
    }, 220);
  }

  function getOrders(id, cb) {
    safeSetTimeout(function () {
      cb(null, ['Order A', 'Order B']);
    }, 220);
  }

  function render() {
    var args = Array.prototype.slice.call(arguments);
    emit('log', 'render(' + args.map(format).join(', ') + ')');
  }

  function showError(error) {
    emit('error', 'showError(' + format(error) + ')');
  }

  function hideLoading() {
    emit('log', 'hideLoading()');
  }

  self.addEventListener('message', function (event) {
    var code = event.data;
    try {
      var AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
      var run = new AsyncFunction(
        'console',
        'setTimeout',
        'fetch',
        'login',
        'getProfile',
        'getOrders',
        'render',
        'showError',
        'hideLoading',
        'user',
        `return (async function () {
${code}
})();`,
      );
      Promise.resolve(
        run(
          capturedConsole,
          safeSetTimeout,
          mockFetch,
          login,
          getProfile,
          getOrders,
          render,
          showError,
          hideLoading,
          {name: 'Xiaoming'},
        ),
      ).then(
        function () {
          mainDone = true;
          maybeDone();
        },
        function (error) {
          emit('error', 'Uncaught ' + format(error));
          doneEmitted = true;
          emit('done');
        },
      );
    } catch (error) {
      emit('error', 'Uncaught ' + format(error));
      doneEmitted = true;
      emit('done');
    }
  });
})();
