# Calculator

An iPhone-friendly calculator web app with a custom background photo and a business logo.

## Use

Open `index.html` in a browser, or serve this folder with any static file server:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`. On an iPhone, open that address in Safari.

- Digits, decimal, `+`, `−`, `×`, `÷`, equals, clear (`AC`), and backspace
- Keyboard: number keys, `+ - * /`, Enter or `=`, Backspace, Escape
- **Choose photo** / **Clear photo** change the page background from the app
- **Add logo** / **Clear logo** put a business logo on the calculator
- The photo and logo are stored in the browser and restored after reload

No login, server, or secrets are required. This is a web app, not an App Store build.
