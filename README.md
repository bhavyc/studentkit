# StudentKit — Free All-in-One Student Utility Platform

**Everything Students Need. One Free Platform.**

StudentKit is a static, browser-based productivity suite built for college and university students. All 32 tools—across PDF management, study utilities, assignment document generation, academic calculators, semester planners, and APA/MLA citations—run entirely inside the user's browser with zero login, zero file uploads, and zero backend infrastructure.

---

## Architecture & Zero-Backend Guarantee

- **Next.js App Router Static Export**: Configured with `output: "export"`, `trailingSlash: true`, and `images: { unoptimized: true }` in `next.config.ts`.
- **100% Client-Side Processing**:
  - PDF merging, splitting, rotation, extraction, deletion, and image-to-PDF via `pdf-lib`
  - PDF-to-JPG rendering and scan compression via `pdfjs-dist` (local worker `/pdf.worker.min.mjs`) + `jszip`
  - Assignment covers, project covers, certificates, acknowledgements, and Markdown-to-PDF via `jsPDF` + `marked`
  - QR code PNG/SVG generation via `qrcode`
  - Date countdowns and scheduling via `date-fns`
  - Preferences, flashcards, quizzes, timetables, exam countdowns, study tasks, and saved citations in browser `localStorage`
- **No Server Runtime**: No API routes (`app/api/`), no Cloudflare Functions (`functions/`), no Workers, no SSR at runtime, no Server Actions, no middleware, and no database connections.

---

## 1. Install Dependencies

Prerequisites: **Node.js 20+** and **npm**.

```bash
git clone <your-github-repo-url>
cd Studentkit
npm install
```

> Note: The PDF.js worker file is already committed/copied at `public/pdf.worker.min.mjs` so PDF rendering works locally without external CDN requests.

---

## 2. Run Locally

Start the Next.js development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

To run TypeScript and ESLint checks:

```bash
npx tsc --noEmit
npm run lint
```

---

## 3. Generate the Static Build

Run the production static export:

```bash
npm run build
```

This compiles the entire site into the **`out/`** directory as static HTML, CSS, JavaScript, `sitemap.xml`, `robots.txt`, and `404.html`.

You can preview the exact static build locally before deploying:

```bash
npx serve out
```

---

## 4. Connect GitHub to Cloudflare Pages

1. Push this repository to a GitHub repository (`main` branch).
2. Log in to the [Cloudflare Dashboard](https://dash.cloudflare.com/) and go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Authorize Cloudflare to access your GitHub account and select the **StudentKit** repository.
4. Enter the exact build settings below and click **Save and Deploy**.
5. Once the build finishes, Cloudflare assigns a free `*.pages.dev` subdomain (for example, `https://studentkit.pages.dev`).

---

## 5. Exact Cloudflare Pages Build Settings

| Setting | Value |
| --- | --- |
| **Framework preset** | `Next.js (Static HTML Export)` (or `None`) |
| **Production branch** | `main` |
| **Build command** | `npm run build` |
| **Build output directory** | `out` |
| **Root directory** | `/` (leave empty if repo root) |
| **Environment variables (optional)** | `NEXT_PUBLIC_SITE_URL=https://your-domain.pages.dev` |

> Setting `NEXT_PUBLIC_SITE_URL` ensures `<link rel="canonical">`, Open Graph URLs, `sitemap.xml`, and `robots.txt` match your live `.pages.dev` or custom domain.

---

## 6. Deploy Updates

Every `git push` to your configured production branch (`main`) automatically triggers a new Cloudflare Pages build and atomic static deployment. Pull requests targeting `main` automatically receive isolated preview URLs on `*.pages.dev`.

---

## 7. Configure a Custom Domain Later

1. In Cloudflare Dashboard, open your Pages project → **Custom domains** → **Set up a custom domain**.
2. Enter your domain (e.g., `studentkit.org` or `app.yourdomain.com`).
3. If your domain's DNS is already on Cloudflare, Cloudflare creates the `CNAME` record and provisions a free SSL/TLS certificate automatically.
4. If your DNS is hosted elsewhere, add the `CNAME` record shown by Cloudflare at your registrar.
5. Update `NEXT_PUBLIC_SITE_URL` in **Settings → Environment variables** to `https://yourdomain.com` and trigger a redeploy so canonical URLs and `sitemap.xml` reflect your custom domain.

---

## 8. Verify Zero Backend or Database Is Required

You can verify that StudentKit has zero runtime server dependencies in three ways:

1. **Inspect build output**: Running `npm run build` succeeds with `output: "export"` in `next.config.ts` and prints every route as static (`○` Static / `●` SSG). Next.js immediately fails `next build` if any route relies on runtime SSR, cookies, headers, dynamic route handlers, or Server Actions.
2. **Check repository structure**: There is no `app/api/` directory, no `functions/` directory, no `middleware.ts`, and no database SDKs in `package.json`.
3. **Serve `out/` offline with any static file server**: Running `npx serve out` (or opening any static host such as Cloudflare Pages, GitHub Pages, or Nginx) serves every route cleanly with zero Node.js server processes.
4. **Network inspection**: Opening any tool (including Merge PDF, Split PDF, PDF to JPG, Cover Page Generators, and Calculators) and inspecting browser DevTools → Network confirms zero file uploads leave the device.

---

## Cloudflare Pages Free-Tier Limits & Operational Notes

While StudentKit incurs no server or database costs because all files and compute run on the user's device, Cloudflare Pages' Free plan still enforces platform quotas and terms:

- **Monthly builds**: 500 builds per month (account-wide)
- **Concurrent builds**: 1 build at a time (20-minute build timeout)
- **Files per deployment**: Up to 20,000 files per site deployment
- **Maximum single asset size**: 25 MiB per individual file in `out/`
- **Projects**: Default account project caps apply (typically 100 Pages projects)
- **Scale & Fair Use**: Static asset delivery on the Free plan is not billed per GB, but Cloudflare does not guarantee unlimited capacity at arbitrary scale and enforces acceptable-use / abuse protections. Always review the official [Cloudflare Pages Limits Documentation](https://developers.cloudflare.com/pages/platform/limits/) and Cloudflare's current Terms of Service before expecting high-volume traffic.
- **Visitor Analytics (Optional)**: To view aggregate visitor traffic across users without adding Workers or a backend, enable **Cloudflare Web Analytics** (free, cookie-less) from your Cloudflare Pages dashboard.
