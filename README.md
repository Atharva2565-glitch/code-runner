# Code Runner

A free online code runner that works entirely in your browser — write and run **JavaScript**, **Python**, and **HTML/CSS/JS web pages** with no installation, no signup and nothing to configure. Built for students everywhere: open it on any college lab PC or phone and start coding in seconds.

![Code Runner editor with a JavaScript Fibonacci example and its output](docs/screenshot.png)

**Live demo:** https://atharva2565-glitch.github.io/code-runner/

## Features

- **JavaScript** — runs in a sandboxed iframe; `console.log/info/warn/error` are captured into the output panel with colors, runtime errors are caught and shown, and even infinite loops stay isolated in the sandbox frame
- **Python** — real Python via **Pyodide** (CPython compiled to WebAssembly, loaded lazily on first run); stdout/stderr captured, expression results printed
- **Web mode** — separate HTML/CSS/JS editors with a live preview frame (open the preview full-screen too) — perfect for first web pages and class demos
- **Editor comforts** — line numbers, Tab-key indentation, Ctrl+Enter to run, Ctrl+S to save, adjustable font size
- **Examples menu** — Fibonacci, primes, patterns, FizzBuzz, objects… in every language/mode (with a confirmation before overwriting your work)
- **Autosave** — code for every language/file is saved in `localStorage` as you type and restored on revisit
- **Copy / Download / Upload** — take your code anywhere (`.js`, `.py`, `.html`, `.css`)
- Works on phones too; fully responsive

> Honest scope: C / C++ / Java need a real compiler and can't run in a plain browser tab — for those, see my [C Programming Lab](https://github.com/Atharva2565-glitch/c-programming-lab) and [DSA Grind](https://github.com/Atharva2565-glitch/dsa-grind) repos (with GCC/JDK run instructions).

## Run locally

```bash
git clone https://github.com/Atharva2565-glitch/code-runner.git
cd code-runner
python -m http.server 8000
# visit http://localhost:8000   (Python mode downloads Pyodide once, needs internet)
```

## Project structure

```
index.html   # layout: toolbar, editor, output/preview, tips
styles.css   # dark IDE theme, line-number gutter, console colors
script.js    # examples, autosave, JS sandbox runner, Pyodide loader/runner, web preview
docs/        # screenshot used above
```

## Tech

HTML · CSS · Vanilla JavaScript · Pyodide (Python/WASM via CDN) — no build step, no backend.

## Author

**Atharva Suryawanshi** — BCA student & developer
Portfolio: https://atharva2565-glitch.github.io/code-with-atharva-portfolio/

## License

MIT — see [LICENSE](LICENSE).
