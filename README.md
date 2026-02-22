# 🎵 KickTock

A TikTok-inspired short video platform built from scratch as a fullstack pet project.  
Android client (Kotlin) + REST API backend (TypeScript).

https://github.com/user-attachments/assets/fc67fe86-2d17-4536-a732-a2261e78fa4d

---

## 🛠 Tech Stack

### 📱 Android Client
| Technology | Purpose |
|---|---|
| **Kotlin** | Primary language |
| **Jetpack Compose** | Declarative UI framework |
| **MVVM + Hilt** | Architecture & Dependency Injection |
| **ExoPlayer** | Video playback with caching |
| **Room** | Local database for offline support |
| **Retrofit + OkHttp** | HTTP client with JWT interceptor |
| **Material 3** | Design system with custom Inter font |

### 🖥 Backend
| Technology | Purpose |
|---|---|
| **TypeScript** | Primary language |
| **NestJS** | Server framework |
| **PostgreSQL** | Database |
| **Prisma** | ORM & migrations |
| **JWT + bcrypt** | Authentication & password hashing |
| **Cloudinary** | Video storage & processing |
| **Multer** | File upload handling |
| **class-validator** | Input validation |

---

## ✨ Features

- 📱 **Vertical video feed** — TikTok-style swipe navigation with VerticalPager
- 🔐 **Authentication** — Registration & Login with JWT tokens
- 📤 **Video upload** — Async upload to Cloudinary with server-side processing
- ❤️ **Like system** — Like / Unlike with optimistic UI updates
- 👤 **User profiles** — Profile page with video grid & user stats
- 👥 **Follow system** — Follow & Unfollow other users
- 🎥 **Video caching** — ExoPlayer cache + Room DB for offline support
- 🔇 **Playback controls** — Tap to pause/play, mute/unmute
- 📊 **View counter** — Tracks video views
- ✅ **Input validation** — Client-side + server-side validation
- 🎨 **Custom typography** — Inter font across all screens

---

## 🏗 Architecture
┌─────────────────┐ ┌──────────────────┐ ┌─────────────┐ │ Android Client │ REST │ NestJS Backend │ ORM │ PostgreSQL │ │ Kotlin/Compose │ ◄─────► │ TypeScript │ ◄─────► │ Database │ │ MVVM + Hilt │ JWT │ Prisma + JWT │ Prisma │ │ └─────────────────┘ └──────────────────┘ └─────────────┘ │ │ Upload ▼ ┌──────────────────┐ │ Cloudinary CDN │ │ Video Storage │ └──────────────────┘
- **MVVM architecture.**

---
## 🚀 Getting Started
### Prerequisites
- **Node.js** 18+
- **PostgreSQL** (or Docker)
- **Android Studio** Hedgehog+
### Database
Using Docker:
```bash
docker-compose up -d

Backend
bash
cd backend
npm install
cp .env.example .env         # Fill in your values
npx prisma migrate dev       # Run database migrations
npm run start:dev     # Starts on port 3000

Android
Open android/ folder in Android Studio
Update BASE_URL in app/.../di/NetworkModule.kt:
Emulator: http://10.0.2.2:3000/
Physical device: http://<your-pc-ip>:3000/
Remote: use ngrok → ngrok http 3000
Sync Gradle and run on device/emulator