/*
 * Code Runner — write and run JavaScript, Python and web pages in the
 * browser. JavaScript runs in a sandboxed iframe (console captured via
 * postMessage); Python runs in-page via Pyodide (WebAssembly, lazy
 * loaded from CDN); Web mode renders HTML/CSS/JS into a preview frame.
 * Code autosaves to localStorage. No backend, no dependencies to install.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'codeRunnerV1';
  var PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';

  /* ---------------- examples & defaults ---------------- */

  var DEFAULT_JS = '// Welcome to Code Runner!\n' +
    '// Click Run (or press Ctrl+Enter) and see your output.\n\n' +
    'let name = "Atharva";\n' +
    'console.log("Hello, " + name + "!");\n\n' +
    'let total = 0;\n' +
    'for (let i = 1; i <= 10; i++) {\n' +
    '  total += i;\n' +
    '}\n' +
    'console.log("Sum of 1 to 10 =", total);';

  var DEFAULT_PY = '# Welcome to Code Runner!\n' +
    '# Click Run — the Python runtime loads once, then it is fast.\n\n' +
    'name = "Atharva"\n' +
    'print(f"Hello, {name}!")\n\n' +
    'squares = [x * x for x in range(1, 6)]\n' +
    'print("Squares:", squares)';

  var DEFAULT_WEB = {
    html: '<div class="card">\n  <h1>Hello from the Web Playground!</h1>\n  <p>Edit the HTML, CSS and JS tabs, then press Run.</p>\n  <button id="btn">Click me</button>\n  <p id="count">Clicked 0 times</p>\n</div>',
    css: 'body {\n  font-family: Arial, sans-serif;\n  display: grid;\n  place-items: center;\n  min-height: 100vh;\n  margin: 0;\n  background: #eef2ff;\n}\n.card {\n  background: white;\n  padding: 32px;\n  border-radius: 16px;\n  text-align: center;\n  box-shadow: 0 12px 30px rgba(0,0,0,0.12);\n}\nbutton {\n  background: #7c3aed;\n  color: white;\n  border: none;\n  padding: 10px 22px;\n  border-radius: 999px;\n  font-size: 1rem;\n  cursor: pointer;\n}',
    js: 'let count = 0;\ndocument.getElementById("btn").addEventListener("click", function () {\n  count++;\n  document.getElementById("count").textContent = "Clicked " + count + (count === 1 ? " time" : " times");\n});'
  };

  var EXAMPLES = {
    js: [
      { name: 'Hello, World!', code: DEFAULT_JS },
      {
        name: 'Fibonacci series',
        code: '// First 10 Fibonacci numbers\nlet a = 0, b = 1;\nlet series = [];\nfor (let i = 0; i < 10; i++) {\n  series.push(a);\n  [a, b] = [b, a + b];\n}\nconsole.log(series.join(", "));'
      },
      {
        name: 'Prime numbers',
        code: 'function isPrime(n) {\n  if (n < 2) return false;\n  for (let i = 2; i * i <= n; i++) {\n    if (n % i === 0) return false;\n  }\n  return true;\n}\n\nfor (let n = 2; n <= 30; n++) {\n  if (isPrime(n)) console.log(n, "is prime");\n}'
      },
      {
        name: 'Pattern printing',
        code: 'for (let i = 1; i <= 5; i++) {\n  console.log("*".repeat(i));\n}'
      },
      {
        name: 'FizzBuzz',
        code: 'for (let i = 1; i <= 15; i++) {\n  if (i % 15 === 0) console.log("FizzBuzz");\n  else if (i % 3 === 0) console.log("Fizz");\n  else if (i % 5 === 0) console.log("Buzz");\n  else console.log(i);\n}'
      },
      {
        name: 'Objects & arrays',
        code: 'const student = {\n  name: "Atharva",\n  course: "BCA",\n  skills: ["JavaScript", "Python", "C"]\n};\n\nconsole.log(student.name + " studies " + student.course);\nconsole.log("Skills:", student.skills.join(", "));\nconsole.log("Skill count:", student.skills.length);'
      }
    ],
    py: [
      { name: 'Hello, World!', code: DEFAULT_PY },
      {
        name: 'Fibonacci series',
        code: '# First 10 Fibonacci numbers\na, b = 0, 1\nseries = []\nfor _ in range(10):\n    series.append(a)\n    a, b = b, a + b\nprint(series)'
      },
      {
        name: 'Prime check',
        code: 'def is_prime(n):\n    if n < 2:\n        return False\n    for i in range(2, int(n ** 0.5) + 1):\n        if n % i == 0:\n            return False\n    return True\n\nfor n in range(2, 31):\n    if is_prime(n):\n        print(n, "is prime")'
      },
      {
        name: 'Word frequency',
        code: 'text = "code runner runs code daily"\nwords = text.split()\nfreq = {}\nfor w in words:\n    freq[w] = freq.get(w, 0) + 1\nprint(freq)'
      },
      {
        name: 'Table printing',
        code: 'num = 7\nfor i in range(1, 11):\n    print(f"{num} x {i} = {num * i}")'
      }
    ],
    web: [
      { name: 'Counter app', files: DEFAULT_WEB },
      {
        name: 'Profile card',
        files: {
          html: '<div class="profile">\n  <div class="avatar">A</div>\n  <h1>Atharva Suryawanshi</h1>\n  <p>BCA Student &amp; Developer</p>\n  <div class="tags"><span>JavaScript</span><span>Python</span><span>C</span></div>\n  <button id="followBtn">Follow</button>\n</div>',
          css: 'body {\n  font-family: Arial, sans-serif;\n  display: grid;\n  place-items: center;\n  min-height: 100vh;\n  margin: 0;\n  background: linear-gradient(135deg, #312e81, #7c3aed);\n}\n.profile {\n  background: white;\n  padding: 36px 44px;\n  border-radius: 20px;\n  text-align: center;\n  box-shadow: 0 20px 50px rgba(0,0,0,0.3);\n}\n.avatar {\n  width: 72px; height: 72px; margin: 0 auto 12px;\n  border-radius: 50%; display: grid; place-items: center;\n  background: #7c3aed; color: white; font-size: 2rem; font-weight: bold;\n}\n.tags span {\n  display: inline-block; margin: 4px;\n  background: #ede9fe; color: #5b21b6;\n  padding: 5px 12px; border-radius: 999px; font-size: 0.85rem;\n}\nbutton {\n  margin-top: 16px; background: #7c3aed; color: white;\n  border: none; padding: 11px 26px; border-radius: 999px;\n  font-size: 1rem; cursor: pointer;\n}',
          js: 'let following = false;\ndocument.getElementById("followBtn").addEventListener("click", function () {\n  following = !following;\n  this.textContent = following ? "Following ✓" : "Follow";\n});'
        }
      }
    ]
  };

  var FILE_NAMES = {
    js: 'main.js',
    py: 'main.py',
    web: { html: 'index.html', css: 'style.css', js: 'script.js' }
  };
  var EXTENSIONS = { js: 'js', py: 'py', webHtml: 'html', webCss: 'css', webJs: 'js' };

  /* ---------------- store ---------------- */

  function loadStore() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var p = raw ? JSON.parse(raw) : {};
      return {
        lang: ['js', 'py', 'web'].indexOf(p.lang) !== -1 ? p.lang : 'js',
        js: typeof p.js === 'string' ? p.js : DEFAULT_JS,
        py: typeof p.py === 'string' ? p.py : DEFAULT_PY,
        web: (p.web && typeof p.web === 'object') ? {
          html: typeof p.web.html === 'string' ? p.web.html : DEFAULT_WEB.html,
          css: typeof p.web.css === 'string' ? p.web.css : DEFAULT_WEB.css,
          js: typeof p.web.js === 'string' ? p.web.js : DEFAULT_WEB.js
        } : JSON.parse(JSON.stringify(DEFAULT_WEB)),
        webFile: ['html', 'css', 'js'].indexOf(p.webFile) !== -1 ? p.webFile : 'html',
        fontSize: Number(p.fontSize) >= 11 && Number(p.fontSize) <= 22 ? Number(p.fontSize) : 15
      };
    } catch (e) {
      return { lang: 'js', js: DEFAULT_JS, py: DEFAULT_PY, web: JSON.parse(JSON.stringify(DEFAULT_WEB)), webFile: 'html', fontSize: 15 };
    }
  }

  var store = loadStore();
  var saveTimer = null;

  function saveStoreSoon() {
    $('saveState').textContent = 'Saving…';
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (e) { /* private mode */ }
      $('saveState').textContent = 'Saved ✓';
    }, 450);
  }

  function $(id) { return document.getElementById(id); }

  var editor = $('editor');
  var gutter = $('gutter');
  var consoleOut = $('consoleOut');
  var webPreview = $('webPreview');
  var jsRunner = $('jsRunner');

  var toastTimer = null;
  function showToast(message) {
    var toast = $('toast');
    toast.textContent = message;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, 3200);
  }

  /* ---------------- buffer access ---------------- */

  function currentBuffer() {
    if (store.lang === 'js') return store.js;
    if (store.lang === 'py') return store.py;
    return store.web[store.webFile];
  }

  function setCurrentBuffer(value) {
    if (store.lang === 'js') store.js = value;
    else if (store.lang === 'py') store.py = value;
    else store.web[store.webFile] = value;
  }

  function currentFileName() {
    if (store.lang === 'web') return FILE_NAMES.web[store.webFile];
    return FILE_NAMES[store.lang];
  }

  function currentExtension() {
    if (store.lang === 'web') return EXTENSIONS['web' + store.webFile.charAt(0).toUpperCase() + store.webFile.slice(1)];
    return EXTENSIONS[store.lang];
  }

  function syncEditorFromStore() {
    editor.value = currentBuffer();
    editor.style.fontSize = store.fontSize + 'px';
    gutter.style.fontSize = store.fontSize + 'px';
    $('fileName').textContent = currentFileName();
    updateGutter();
    updateStats();
    editor.scrollTop = 0;
    gutter.scrollTop = 0;
  }

  function updateGutter() {
    var lines = editor.value.split('\n').length;
    var nums = '';
    for (var i = 1; i <= lines; i++) nums += i + '\n';
    gutter.textContent = nums;
  }

  function updateStats() {
    var lines = editor.value.split('\n').length;
    $('editorStats').textContent = lines + (lines === 1 ? ' line' : ' lines') + ' · ' + editor.value.length + ' chars';
  }

  editor.addEventListener('input', function () {
    setCurrentBuffer(editor.value);
    saveStoreSoon();
    updateGutter();
    updateStats();
  });
  editor.addEventListener('scroll', function () {
    gutter.scrollTop = editor.scrollTop;
  });
  editor.addEventListener('keydown', function (e) {
    if (e.key === 'Tab') {
      e.preventDefault();
      var start = editor.selectionStart;
      var end = editor.selectionEnd;
      editor.setRangeText('  ', start, end, 'end');
      editor.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      runCode();
    }
    if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
      e.preventDefault();
      setCurrentBuffer(editor.value);
      saveStoreSoon();
      showToast('Saved.');
    }
  });

  /* ---------------- output ---------------- */

  var outputStarted = false;
  function clearConsole(startMsg) {
    consoleOut.innerHTML = '';
    outputStarted = false;
    if (startMsg) appendLine(startMsg, 'dim');
  }
  function appendLine(text, level) {
    if (!outputStarted) {
      consoleOut.innerHTML = '';
      outputStarted = true;
    }
    var span = document.createElement('span');
    span.className = 'line ' + (level || 'log');
    span.textContent = text;
    consoleOut.appendChild(span);
    consoleOut.scrollTop = consoleOut.scrollHeight;
  }
  function setStatus(text, kind) {
    var el = $('runStatus');
    el.textContent = text;
    el.style.color = kind === 'error' ? 'var(--danger)' : kind === 'done' ? 'var(--green)' : 'var(--amber)';
  }

  $('clearOutputBtn').addEventListener('click', function () {
    consoleOut.innerHTML = '<span class="line dim">Output cleared.</span>';
    outputStarted = true;
  });

  /* ---------------- JavaScript runner (sandboxed iframe) ---------------- */

  var runToken = 0;
  var jsGotError = false;

  window.addEventListener('message', function (e) {
    if (e.source !== jsRunner.contentWindow) return;
    var data = e.data;
    if (!data || data.token !== runToken) return;
    if (data.type === 'console') {
      appendLine(data.text, data.level === 'error' ? 'error' : data.level === 'warn' ? 'warn' : data.level === 'info' ? 'info' : 'log');
      if (data.level === 'error') jsGotError = true;
    } else if (data.type === 'done') {
      setStatus(jsGotError ? 'Finished with errors' : 'Done ✓', jsGotError ? 'error' : 'done');
    }
  });

  function formatValue(v) {
    if (typeof v === 'string') return v;
    if (v === undefined) return 'undefined';
    if (v === null) return 'null';
    try { return JSON.stringify(v, null, 2); } catch (e) { return String(v); }
  }

  function runJavaScript(code) {
    runToken++;
    jsGotError = false;
    var token = runToken;
    var safeCode = code.replace(/<\/script/gi, '<\\/script');
    var doc =
      '<!DOCTYPE html><html><body><script>\n' +
      'var __token = ' + token + ';\n' +
      'function __fmt(v){ if(typeof v==="string") return v; if(v===undefined) return "undefined"; if(v===null) return "null"; try{ return JSON.stringify(v,null,2); }catch(e){ return String(v); } }\n' +
      'function __send(level,args){ try{ parent.postMessage({type:"console",token:__token,level:level,text:Array.prototype.map.call(args,__fmt).join(" ")},"*"); }catch(e){} }\n' +
      '["log","info","warn","error","debug"].forEach(function(l){ var orig = console[l] ? console[l].bind(console) : function(){}; console[l] = function(){ __send(l, arguments); }; });\n' +
      'window.addEventListener("error", function(e){ __send("error", [e.message]); });\n' +
      '<\/script><script>\n' +
      safeCode + '\n' +
      '<\/script><script>try{ parent.postMessage({type:"done",token:__token},"*"); }catch(e){}<\/script>' +
      '</body></html>';
    jsRunner.setAttribute('srcdoc', doc);
  }

  /* ---------------- Python runner (Pyodide) ---------------- */

  var pyodideInstance = null;
  var pyLoading = null;

  function loadScriptOnce(src) {
    return new Promise(function (resolve, reject) {
      if (window.loadPyodide) return resolve();
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('Could not load the Python runtime.')); };
      document.head.appendChild(s);
    });
  }

  function ensurePyodide() {
    if (pyodideInstance) return Promise.resolve(pyodideInstance);
    if (!pyLoading) {
      pyLoading = loadScriptOnce(PYODIDE_URL)
        .then(function () { return window.loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/' }); })
        .then(function (inst) {
          pyodideInstance = inst;
          var partialOut = '';
          var partialErr = '';
          inst.setStdout({
            batched: function (s) {
              partialOut += s;
              var parts = partialOut.split('\n');
              partialOut = parts.pop();
              parts.forEach(function (line) { appendLine(line, 'log'); });
            }
          });
          inst.setStderr({
            batched: function (s) {
              partialErr += s;
              var parts = partialErr.split('\n');
              partialErr = parts.pop();
              parts.forEach(function (line) { appendLine(line, 'error'); });
            }
          });
          inst._flushOut = function () {
            if (partialOut) { appendLine(partialOut, 'log'); partialOut = ''; }
          };
          inst._flushErr = function () {
            if (partialErr) { appendLine(partialErr, 'error'); partialErr = ''; }
          };
          return inst;
        });
    }
    return pyLoading;
  }

  async function runPython(code) {
    setStatus('Loading Python runtime… (first run only)');
    var inst;
    try {
      inst = await ensurePyodide();
    } catch (e) {
      appendLine('Could not load the Python runtime (needs internet once): ' + e.message, 'error');
      setStatus('Error', 'error');
      return;
    }
    setStatus('Running…');
    try {
      var result = await inst.runPythonAsync(code);
      inst._flushOut();
      inst._flushErr();
      if (result !== undefined && result !== null) {
        appendLine(String(result), 'result');
      }
      setStatus('Done ✓', 'done');
    } catch (e) {
      inst._flushOut();
      inst._flushErr();
      var msg = (e && e.message) ? e.message : String(e);
      msg.split('\n').forEach(function (line) { appendLine(line, 'error'); });
      setStatus('Error', 'error');
    }
  }

  /* ---------------- Web runner ---------------- */

  var previewBlobUrl = null;
  function runWeb() {
    var html = store.web.html;
    var css = store.web.css;
    var js = store.web.js.replace(/<\/script/gi, '<\\/script');
    var doc =
      '<!DOCTYPE html><html><head><meta charset="utf-8"><style>\n' + css + '\n</style></head><body>\n' +
      html +
      '\n<script>\n' + js + '\n<\/script></body></html>';
    webPreview.setAttribute('srcdoc', doc);
    if (previewBlobUrl) URL.revokeObjectURL(previewBlobUrl);
    previewBlobUrl = URL.createObjectURL(new Blob([doc], { type: 'text/html' }));
    $('openPreviewBtn').hidden = false;
    setStatus('Preview updated', 'done');
  }

  webPreview.addEventListener('load', function () {
    if (store.lang === 'web') setStatus('Preview updated', 'done');
  });
  $('openPreviewBtn').addEventListener('click', function () {
    if (previewBlobUrl) window.open(previewBlobUrl, '_blank');
  });

  /* ---------------- run dispatch ---------------- */

  var runningPython = false;
  async function runCode() {
    // Always run exactly what's in the editor right now.
    setCurrentBuffer(editor.value);
    saveStoreSoon();
    var code = editor.value;

    if (store.lang === 'web') {
      webPreview.hidden = false;
      consoleOut.hidden = true;
      $('outputTitle').textContent = 'Preview';
      $('outputNote').textContent = 'Live preview of your HTML/CSS/JS. Errors inside the page appear in your browser console.';
      runWeb();
      return;
    }

    webPreview.hidden = true;
    consoleOut.hidden = false;
    $('outputTitle').textContent = 'Output';
    $('outputNote').textContent = store.lang === 'py'
      ? 'Python runs in-page via Pyodide (WebAssembly). Avoid infinite loops — they freeze this tab.'
      : 'Tip: use console.log(...) to print values. Infinite loops in JavaScript are isolated in a sandbox frame.';
    clearConsole();
    appendLine('▶ Running ' + currentFileName() + '…', 'dim');

    if (store.lang === 'js') {
      setStatus('Running…');
      runJavaScript(code);
    } else if (store.lang === 'py') {
      if (runningPython) { showToast('Python is already running…'); return; }
      runningPython = true;
      $('runBtn').disabled = true;
      try {
        await runPython(code);
      } finally {
        runningPython = false;
        $('runBtn').disabled = false;
      }
    }
  }

  $('runBtn').addEventListener('click', runCode);

  /* ---------------- language switching ---------------- */

  function populateExamples() {
    var select = $('exampleSelect');
    select.innerHTML = '';
    var placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = store.lang === 'web' ? 'Load a web example…' : 'Load an example…';
    select.appendChild(placeholder);
    EXAMPLES[store.lang].forEach(function (ex, i) {
      var opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = ex.name;
      select.appendChild(opt);
    });
  }

  function applyLanguageUI() {
    document.querySelectorAll('.lang-tab').forEach(function (tab) {
      var on = tab.getAttribute('data-lang') === store.lang;
      tab.classList.toggle('active', on);
      tab.setAttribute('aria-selected', String(on));
    });
    var isWeb = store.lang === 'web';
    $('webSubtabs').hidden = !isWeb;
    document.querySelectorAll('.web-subtab').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-webfile') === store.webFile);
    });
    if (isWeb) {
      $('outputTitle').textContent = 'Preview';
      webPreview.hidden = false;
      consoleOut.hidden = true;
      $('openPreviewBtn').hidden = false;
    } else {
      $('outputTitle').textContent = 'Output';
      webPreview.hidden = true;
      consoleOut.hidden = false;
      $('openPreviewBtn').hidden = true;
    }
    populateExamples();
  }

  function switchLanguage(lang) {
    if (store.lang === lang) return;
    setCurrentBuffer(editor.value);
    store.lang = lang;
    saveStoreSoon();
    syncEditorFromStore();
    applyLanguageUI();
    if (lang === 'web') runWeb();
    else setStatus('Ready', '');
  }

  document.querySelectorAll('.lang-tab').forEach(function (tab) {
    tab.addEventListener('click', function () { switchLanguage(tab.getAttribute('data-lang')); });
  });

  document.querySelectorAll('.web-subtab').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = btn.getAttribute('data-webfile');
      if (store.webFile === target) return;
      setCurrentBuffer(editor.value);
      store.webFile = target;
      saveStoreSoon();
      syncEditorFromStore();
      applyLanguageUI();
    });
  });

  /* ---------------- confirm modal ---------------- */

  var pendingConfirm = null;
  function openConfirm(title, text, onYes) {
    pendingConfirm = onYes;
    $('confirmTitle').textContent = title;
    $('confirmText').textContent = text;
    $('confirmModal').hidden = false;
  }
  function closeConfirm() {
    $('confirmModal').hidden = true;
    pendingConfirm = null;
  }
  $('confirmCancelBtn').addEventListener('click', closeConfirm);
  $('confirmModal').addEventListener('click', function (e) { if (e.target === $('confirmModal')) closeConfirm(); });
  $('confirmYesBtn').addEventListener('click', function () {
    var fn = pendingConfirm;
    closeConfirm();
    if (fn) fn();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeConfirm();
  });

  /* ---------------- examples / file actions ---------------- */

  $('exampleSelect').addEventListener('change', function (e) {
    var idx = parseInt(e.target.value, 10);
    e.target.value = '';
    if (!Number.isFinite(idx)) return;
    var ex = EXAMPLES[store.lang][idx];
    if (!ex) return;

    function loadExample() {
      if (store.lang === 'web') {
        store.web = JSON.parse(JSON.stringify(ex.files));
      } else if (store.lang === 'js') {
        store.js = ex.code;
      } else {
        store.py = ex.code;
      }
      saveStoreSoon();
      syncEditorFromStore();
      showToast('Loaded example: ' + ex.name);
      if (store.lang === 'web') runWeb();
    }

    var current = editor.value.trim();
    if (current && current !== (store.lang === 'web' ? ex.files[store.webFile] : ex.code)) {
      openConfirm('Load example?', 'This replaces the code currently in the editor (your autosaved copy is overwritten). Continue?', loadExample);
    } else {
      loadExample();
    }
  });

  $('copyBtn').addEventListener('click', function () {
    copyText(editor.value, 'Code copied.');
  });

  $('downloadBtn').addEventListener('click', function () {
    var blob = new Blob([editor.value], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = currentFileName();
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Downloaded ' + currentFileName() + '.');
  });

  $('uploadInput').addEventListener('change', function (e) {
    var file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    file.text().then(function (text) {
      function apply() {
        setCurrentBuffer(text);
        saveStoreSoon();
        syncEditorFromStore();
        showToast('Loaded ' + file.name + '.');
        if (store.lang === 'web') runWeb();
      }
      if (editor.value.trim()) {
        openConfirm('Replace editor contents?', 'Loading "' + file.name + '" replaces the code currently in this editor.', apply);
      } else {
        apply();
      }
    }).catch(function () { showToast('Could not read that file.'); });
  });

  $('clearBtn').addEventListener('click', function () {
    openConfirm('Clear editor?', 'This clears the current ' + currentFileName() + ' buffer. Other languages/files are untouched.', function () {
      setCurrentBuffer('');
      saveStoreSoon();
      syncEditorFromStore();
      showToast('Editor cleared.');
    });
  });

  $('fontDownBtn').addEventListener('click', function () {
    store.fontSize = Math.max(11, (Number(store.fontSize) || 15) - 1);
    editor.style.fontSize = store.fontSize + 'px';
    gutter.style.fontSize = store.fontSize + 'px';
    saveStoreSoon();
  });
  $('fontUpBtn').addEventListener('click', function () {
    store.fontSize = Math.min(22, (Number(store.fontSize) || 15) + 1);
    editor.style.fontSize = store.fontSize + 'px';
    gutter.style.fontSize = store.fontSize + 'px';
    saveStoreSoon();
  });

  /* ---------------- init ---------------- */

  syncEditorFromStore();
  applyLanguageUI();
  if (store.lang === 'web') runWeb();
  else setStatus('Ready', '');

  /* Test/automation hook */
  window.CodeRunner = {
    getState: function () {
      return {
        lang: store.lang,
        webFile: store.webFile,
        status: $('runStatus').textContent,
        output: consoleOut.textContent
      };
    }
  };
})();
