# 🎓 Examify — Quick Setup Guide (Windows Only)

---

## Step 1 — Install Node.js

1. Download from **https://nodejs.org** (LTS version)
2. Run the installer → Next → Next → Install → Finish
3. Open **PowerShell** and verify:

```powershell
node --version
npm --version
```

---

## Step 2 — Install MongoDB

1. Download from **https://www.mongodb.com/try/download/community**
   - Version: **7.0** (or latest)
   - Platform: **Windows**
   - Package: **MSI**
2. Run installer → Choose **"Complete"** → ✅ Check **"Install MongoDB as a Service"** → Install → Finish

### Verify MongoDB is running:

```powershell
# Check if MongoDB service is running
Get-Service MongoDB

# If status is NOT "Running", start it:
net start MongoDB
```

### Test connection:

```powershell
mongosh
```

If you see `test>` prompt — MongoDB is working! Type `exit` to leave.

> ⚠️ If `mongosh` is not recognized, add MongoDB to PATH:
> 1. Search **"Environment Variables"** in Start Menu
> 2. Edit **Path** under System variables
> 3. Add: `C:\Program Files\MongoDB\Server\7.0\bin`
> 4. Restart PowerShell

---

## Step 3 — Install Dependencies

```powershell
# Backend
cd d:\online test\online-examination-system\backend
npm install

# Frontend
cd d:\online test\online-examination-system\frontend
npm install
```

---

## Step 4 — Configure .env (Backend)

Open `d:\online test\online-examination-system\backend\.env` and make sure it has:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/online_exam_system
JWT_SECRET=oes_jwt_secret_key_2026_enterprise_grade_xK9mP2vL
JWT_REFRESH_SECRET=oes_refresh_secret_key_2026_enterprise_grade_qR7nW3tY
JWT_EXPIRE=1h
JWT_REFRESH_EXPIRE=7d
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
FROM_EMAIL=noreply@onlineexam.com
FROM_NAME=Online Exam System
CLIENT_URL=http://localhost:5173
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
```

> The key line is `MONGODB_URI=mongodb://localhost:27017/online_exam_system` — this connects backend to your local MongoDB.

---

## Step 5 — Run the App

### Terminal 1 — Start Backend:

```powershell
cd d:\online test\online-examination-system\backend
npm run dev
```

✅ You should see:
```
Server running on port 5000
MongoDB Connected: localhost
```

### Terminal 2 — Start Frontend:

```powershell
cd d:\online test\online-examination-system\frontend
npm run dev
```

✅ You should see:
```
VITE ready
➜  Local: http://localhost:5173/
```

---

## Step 6 — Open in Browser

Go to: **http://localhost:5173**

1. Click **Register** → create a **Teacher** account
2. Login → Create tests, add questions, publish exams
3. Create a **Student** account to take exams

---

## Seed Sample Exam (Optional)

After creating a teacher account:

```powershell
cd d:\online test\online-examination-system\backend
node seed-exam.js
```

This adds a 60-question MERN Stack exam automatically.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `MongoDB Connected: localhost` not showing | Run `net start MongoDB` in PowerShell (as Admin) |
| `ECONNREFUSED 127.0.0.1:27017` | MongoDB is not running → `net start MongoDB` |
| `mongosh` not recognized | Add `C:\Program Files\MongoDB\Server\7.0\bin` to PATH |
| Port 5000 already in use | `netstat -ano \| findstr :5000` then `taskkill /PID <PID> /F` |
| Frontend blank page | `cd frontend` → `npm install` → `npm run dev` |
| CORS error | Check `.env` has `CLIENT_URL=http://localhost:5173` |
