# ☁️ CloudShare — Cloud File Upload & Sharing System

A full-stack, production-ready web app using **Cloudinary** (FREE 25GB) for storage, **MongoDB Atlas** (FREE) for database, and **React + Node.js** for the full stack.

> 💚 **100% Free — No credit card required anywhere!**

---

## 🆓 Free Services Used

| Service | Free Tier | Sign Up |
|---------|-----------|---------|
| **Cloudinary** | 25 GB storage + 25 GB bandwidth/month | [cloudinary.com](https://cloudinary.com) |
| **MongoDB Atlas** | 512 MB database (shared cluster) | [mongodb.com/atlas](https://mongodb.com/atlas) |
| **Render.com** | Free backend hosting | [render.com](https://render.com) |
| **Vercel** | Free frontend hosting | [vercel.com](https://vercel.com) |

---

## 🗂 Folder Structure

```
cloudshare/
├── backend/
│   ├── config/
│   │   ├── db.js               # MongoDB Atlas connection
│   │   └── cloudinary.js       # Cloudinary SDK init
│   ├── controllers/
│   │   ├── authController.js
│   │   └── fileController.js
│   ├── middleware/
│   │   ├── auth.js             # JWT protect
│   │   ├── upload.js           # Multer memory storage
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   └── File.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── files.js
│   │   └── share.js
│   ├── utils/
│   │   ├── cloudinaryStorage.js  # Upload/delete via Cloudinary
│   │   └── generateToken.js
│   ├── server.js
│   └── .env.example
│
└── frontend/
    └── src/
        ├── pages/
        │   ├── SplashScreen.js
        │   ├── LoginPage.js
        │   ├── RegisterPage.js
        │   ├── Dashboard.js
        │   ├── UploadPage.js
        │   ├── FileDetailPage.js
        │   ├── SharePage.js
        │   └── NotFoundPage.js
        ├── components/
        │   ├── Navbar.js
        │   └── FileCard.js
        ├── context/AuthContext.js
        └── utils/
            ├── api.js
            └── fileHelpers.js
```

---

## 🚀 Complete Setup Guide

### ✅ Step 1 — Get Cloudinary (Free, No Card)

1. Go to **[cloudinary.com](https://cloudinary.com)**
2. Click **Sign Up Free** — use your email/Google
3. After signup, go to your **Dashboard**
4. You'll see 3 values — copy them:
   - **Cloud Name** (e.g., `dxyz1234`)
   - **API Key** (e.g., `123456789012345`)
   - **API Secret** (e.g., `abcDEFghiJKLmno123`)

That's it! No billing, no card. You get **25 GB free forever**.

---

### ✅ Step 2 — Get MongoDB Atlas (Free, No Card)

1. Go to **[mongodb.com/atlas](https://mongodb.com/atlas)**
2. Sign up → Create a **Free M0 cluster** (shared, always free)
3. **Database Access** → Add user → set username + password
4. **Network Access** → Add IP: `0.0.0.0/0` (allow all)
5. **Connect** → Drivers → Copy the URI:
   ```
   mongodb+srv://youruser:yourpass@cluster0.abc123.mongodb.net/cloudshare
   ```

---

### ✅ Step 3 — Setup Backend

```bash
cd cloudshare/backend
cp .env.example .env
```

Open `.env` and fill in:

```env
PORT=5000
NODE_ENV=development

JWT_SECRET=any_random_string_at_least_32_characters_long_make_it_complex

MONGODB_URI=mongodb+srv://youruser:yourpass@cluster0.abc.mongodb.net/cloudshare

CLOUDINARY_CLOUD_NAME=dxyz1234
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=abcDEFghiJKLmno123

CLIENT_URL=http://localhost:3000
```

Then run:
```bash
npm install
npm run dev
```

✅ You should see:
```
🚀 CloudShare server running on port 5000
✅ MongoDB Connected: cluster0.abc.mongodb.net
✅ Cloudinary connected
```

Test: open `http://localhost:5000/api/health`

---

### ✅ Step 4 — Setup Frontend

```bash
cd cloudshare/frontend
cp .env.example .env
```

`.env` should have:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

Then run:
```bash
npm install
npm start
```

✅ App opens at `http://localhost:3000`

---

## 📤 Push to GitHub

```bash
cd cloudshare

# Create .gitignore at root
echo "node_modules/\n.env\nbuild/\n.DS_Store" > .gitignore

git init
git add .
git commit -m "feat: CloudShare full-stack app with Cloudinary"
git branch -M main

# Create repo at github.com first, then:
git remote add origin https://github.com/YOUR_USERNAME/cloudshare.git
git push -u origin main
```

---

## 🌐 Deploy for Free

### Backend → Render.com

1. Go to [render.com](https://render.com) → **New → Web Service**
2. Connect your GitHub repo
3. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
4. Add **Environment Variables** (all from your `.env`)
5. Deploy ✅

Your backend URL: `https://cloudshare-api.onrender.com`

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repo
3. Settings:
   - **Root Directory:** `frontend`
   - **Framework:** Create React App
4. Add **Environment Variable:**
   - `REACT_APP_API_URL` = `https://cloudshare-api.onrender.com/api`
5. Deploy ✅

---

## 📡 API Reference

### Auth

| Method | Endpoint | Body | Auth |
|--------|----------|------|------|
| POST | `/api/auth/register` | `{ name, email, password }` | ❌ |
| POST | `/api/auth/login` | `{ email, password }` | ❌ |
| GET | `/api/auth/me` | — | ✅ JWT |

### Files (all need `Authorization: Bearer <token>`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/files` | List files (`?search=&sort=`) |
| POST | `/api/files/upload` | Upload (`multipart/form-data`, field: `file`) |
| GET | `/api/files/:id` | Get single file |
| PUT | `/api/files/:id/rename` | `{ displayName }` |
| DELETE | `/api/files/:id` | Delete file |
| POST | `/api/files/:id/share` | `{ isPublic, password?, expiresAt? }` |
| PUT | `/api/files/:id/share` | Update share settings |
| DELETE | `/api/files/:id/share` | Revoke share link |

### Public Share

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/share/:token` | Get shared file info |
| POST | `/api/share/:token/verify` | `{ password }` — verify & get URL |
| POST | `/api/share/:token/download` | Record download |

---

## 🔐 Security

- Passwords hashed with **bcryptjs** (12 rounds)
- **JWT** tokens (7-day expiry)
- **Rate limiting:** 200 req/15min (API), 20 req/15min (auth)
- File access **scoped per user** (Cloudinary folder: `cloudshare/{userId}/`)
- Share links can have **passwords** + **expiry dates**
- CORS restricted to frontend origin

---

## 🎨 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Tailwind CSS, Framer Motion |
| Backend | Node.js 18+, Express |
| Auth | JWT, bcryptjs |
| Database | MongoDB Atlas + Mongoose |
| Storage | **Cloudinary (Free 25GB)** |
| Upload | Multer (memory) + streamifier |
| UI Components | lucide-react, react-hot-toast, react-dropzone |
