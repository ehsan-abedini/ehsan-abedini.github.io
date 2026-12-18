# Questionnaire & SEM Sample Sizer · Development preview

**نسخهٔ آزمایشی برای بررسی محلی، نه انتشار یا توصیهٔ حجم نمونه.** این بسته کد سایت و ابزار دوم بخش Research Tools را دارد. آن را در یک پوشهٔ جداگانه استخراج کنید؛ روی مخزن یا سایت فعلی کپی نکنید.

## بررسی سلامت بسته / Integrity check

پیش از نصب، SHA-256 فایل ZIP را با مقدار گزارش تحویل مقایسه کنید. در لینوکس، فایل ZIP و فایل `.sha256` همراه آن را در یک پوشه بگذارید و دستور اول را همان‌جا اجرا کنید. پس از استخراج، دستور دوم را در پوشهٔ `sample-sizer-dev` اجرا کنید. اگر نتیجه ناموفق بود، نصب را ادامه ندهید.

```sh
sha256sum -c sample-sizer-dev-2026-12-18.zip.sha256
# After extraction, from the extracted project root:
sha256sum -c SHA256SUMS
```

The separate verification log identifies the exact ZIP tested. The internal manifest lists every packaged project file except the manifest itself. Checksums detect changes; they are not a publisher signature. On Windows, `Get-FileHash .\sample-sizer-dev-2026-12-18.zip -Algorithm SHA256` prints the archive digest for comparison.

## اجرای محلی / Local start

با **Node.js 24 LTS** و npm 11، ترمینال را در پوشه‌ای باز کنید که `package.json` در آن است. برای نصب اولیه به اینترنت یا کش کامل npm نیاز دارید. سپس این دو دستور را به‌ترتیب اجرا کنید:

```sh
npm ci --ignore-scripts --no-audit --no-fund --registry=https://registry.npmjs.org --replace-registry-host=always
node validation/preview.mjs
```

- فارسی: <http://127.0.0.1:5173/#/fa/research-tools/sample-sizer>
- English: <http://127.0.0.1:5173/#/en/research-tools/sample-sizer>

ابزار با «طراحی مطالعه» آغاز می‌شود. برای ادامهٔ کار، ورودی‌های پروژه را در فایل JSON ذخیره و با «باز کردن پروژه» بازیابی کنید. نتیجه‌ها دوباره محاسبه می‌شوند. در مرحلهٔ ۱۵ می‌توانید سناریوها را مقایسه کنید و در مرحلهٔ ۱۶ خلاصهٔ پروپوزال، گزارش روش‌شناسی و پیوست راستی‌آزمایی را در قالب Word بگیرید. زبان گزارش همان زبان رابط است. متن‌های آزاد و منابع را فقط در صورت نیاز به گزارش اضافه کنید.

برای امتحان یک درخواست، ابتدا «بررسی سریع» و سپس «باز کردن درخواست · JSON» را انتخاب کنید. فایل `validation/examples/recruitment.json` را باز کنید و «بررسی معیار» را بزنید. این مثال ساختگی تفاوت تقسیم ساده با احتمال رسیدن به تعداد پاسخ هدف را نشان می‌دهد. برای توقف در ترمینال `Ctrl+C` بزنید. باز کردن مستقیم `index.html` یا اجرای نسخهٔ Production ابزار را فعال نمی‌کند.

**توان رد برازش دقیق** با آزمون برازش نزدیک یا اثبات برازش خوب یکسان نیست. آزمون برازش نزدیک پیاده‌سازی نشده است. `CASE-028` فقط بررسی آمادگی است و بدون مقادیر مطالعه در وضعیت `INSUFFICIENT_INFORMATION` می‌ماند. هیچ محاسبه‌ای برای آن یا جایگزینی با روش ساده‌تر انجام نمی‌شود.

فقط از ورودی‌های تجمیعی و ترجیحاً مثال‌های ساختگی استفاده کنید. پیش‌نویس‌ها در حافظه‌اند؛ پیش از بازخوانی صفحه، درخواست را ذخیره کنید. فایل‌های خروجی حاوی مفروضات‌اند و رمزنگاری نشده‌اند. [مستندات، شواهد و محدودیت‌ها](validation/README.md)

### Developer notes

This is a **local source snapshot**, not a public release or a validated recommendation tool. Base: `main` at `ae284e9ee1024c971f5f022f16ceb9bc074ddcbd` plus working-tree changes. Use a separate directory. The source ZIP excludes `.git`, CI/deployment workflows, installed packages, build output and third-party reference runtimes. No npm dependency or lockfile change is required.

Run the commands above from the extracted project root. The registry override selects the npm registry instead of the mirror in the existing lockfile. With a populated npm cache you can add `--offline`. Use the **loopback launcher** rather than the general Vite server: it strips remote font links and limits connections via CSP. Keep the server private and stop it with `Ctrl+C`. This does not change the public template, prevent navigation via external links or control browser extensions. The public build retains card metadata and the generic tool page, not the operational workspace.

**Study planner** opens by default. Save the project JSON before reloading. **Open project** restores inputs, not results. Run the plan, compare scenarios at step 15 and export an editable proposal summary, methods report or verification appendix at step 16. The interface language determines the report language. Free text is excluded by default. Project files, records and reports are unencrypted and may contain sensitive assumptions.

For the synthetic example, choose **Quick check → Open request · JSON**, select `validation/examples/recruitment.json` and choose **Check criterion**. This evaluates 348 invitations against a 95% probability target; it is not a study recommendation. Project, request and run-record JSON serve different purposes. A record cannot be opened as a project or request.

**No-install smoke test** (Node 24, POSIX shell, no npm packages required):

```sh
node independent-runner/analytic.ts < validation/examples/recruitment.json
node --test tests/sampleSizer.test.ts
```

The CLI runs the same TypeScript core as the UI. It is not an independent statistical implementation. See [validation/README.md](validation/README.md) for the independent Python/SciPy and R checks, known discrepancies, prerequisites, test logs and the limits of the evidence.

---

## Original site template · React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
