# Cloudflare Pages Deployment Guide

## 📋 Prerequisites

1. **Cloudflare Account** - สมัครที่ https://dash.cloudflare.com
2. **Wrangler CLI** - ติดตั้งแล้วในโปรเจคนี้

## 🚀 Quick Deploy

### วิธีที่ 1: Deploy ด้วย Wrangler CLI (แนะนำ)

```bash
# Login เข้า Cloudflare (ครั้งแรก)
pnpm wrangler login

# Build และ Deploy
pnpm pages:deploy
```

### วิธีที่ 2: Deploy ผ่าน Git Integration (Auto Deploy)

1. Push code ขึ้น GitHub (ทำอยู่แล้ว)
2. ไปที่ Cloudflare Dashboard → Pages → Create a project
3. เชื่อมต่อกับ GitHub repository
4. ตั้งค่า Build:
   - **Build command**: `pnpm build`
   - **Build output directory**: `out`
   - **Environment variables**: (ถ้ามี)
5. Cloudflare จะ auto deploy ทุกครั้งที่ push ไปยัง main branch

## 📝 Scripts ที่มี

```bash
# Development
pnpm dev                    # รัน local development server
pnpm pages:dev             # รัน preview ด้วย wrangler (build แล้ว preview)

# Build & Deploy
pnpm build                 # Build static site (output: out/)
pnpm pages:build           # เหมือน build
pnpm pages:deploy          # Build + Deploy ไปยัง Cloudflare Pages
```

## ⚙️ Configuration Files

### wrangler.toml
```toml
name = "wallet-payso"
compatibility_date = "2024-01-01"
pages_build_output_dir = "out"

[env.production]
name = "wallet-payso"
```

### next.config.mjs
```javascript
const nextConfig = {
  output: 'export',        // Static export
  trailingSlash: true,     // เพิ่ม trailing slash สำหรับ static
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,     // ไม่ optimize images (static)
  },
}
```

## 🔧 Custom Domain

1. ไปที่ Cloudflare Dashboard → Pages → wallet-payso
2. เลือก **Custom domains**
3. คลิก **Set up a custom domain**
4. เพิ่ม domain (เช่น `wallet.paysonow.com`)
5. Cloudflare จะจัดการ DNS ให้โดยอัตโนมัติ

## 🌍 Environment Variables

ถ้าต้องการใช้ environment variables:

### วิธีที่ 1: ผ่าน Wrangler CLI
```bash
pnpm wrangler pages secret put MY_SECRET_KEY
```

### วิธีที่ 2: ผ่าน Dashboard
1. ไปที่ Pages → wallet-payso → Settings
2. เลือก **Environment variables**
3. เพิ่ม variables สำหรับ Production/Preview

## 📊 Build Output

หลังจาก build สำเร็จ ไฟล์ทั้งหมดจะอยู่ใน `out/` folder:

```
out/
├── index.html              # Home page
├── about/
│   └── index.html         # About page
├── login/
│   └── index.html         # Login page
├── _next/                  # Next.js assets (JS, CSS)
├── favicon.ico             # Favicon
└── ...
```

## 🐛 Troubleshooting

### Build Failed
```bash
# ลองลบ .next folder และ build ใหม่
rm -rf .next out
pnpm build
```

### Wrangler Login Issue
```bash
# Logout และ login ใหม่
pnpm wrangler logout
pnpm wrangler login
```

### Pages Not Loading
- ตรวจสอบว่า `out/` folder มีไฟล์ครบ
- ตรวจสอบ browser console สำหรับ errors
- ตรวจสอบว่า API endpoints ถูกต้อง

## 📝 Notes

- ✅ โปรเจคนี้เป็น **Static Site** 100%
- ✅ ไม่มี server-side code
- ✅ API calls ทำจาก browser (client-side)
- ✅ รองรับ PocketBase authentication
- ✅ ใช้ external APIs (exp.paysonow.com, wallet.paysonow.com)

## 🔗 Useful Links

- [Cloudflare Pages Docs](https://developers.cloudflare.com/pages/)
- [Wrangler CLI Docs](https://developers.cloudflare.com/workers/wrangler/)
- [Next.js Static Export](https://nextjs.org/docs/app/building-your-application/deploying/static-exports)
