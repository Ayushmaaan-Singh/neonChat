# ⚡ NeonChat

### Modern Real-Time Chat Community Application

> A beautiful, real-time social chat platform built with React, Firebase, and Tailwind CSS — bringing community discussions, profiles, and private messaging together in a sleek neon-themed interface.

<p align="center">

![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Firestore](https://img.shields.io/badge/Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)

</p>

<p align="center">
  <b>💬 Community • ⚡ Real-Time Messaging • 👤 Profiles • 🔐 Google OAuth</b>
</p>

---

# ✨ Overview

**NeonChat** is a modern community-driven chat application designed around real-time interaction.

Users can:

- 💬 Share posts with the community
- ❤️ Like and comment on posts
- 👤 Create and customize their profiles
- ✉️ Send private direct messages
- 🔐 Sign in securely with Google
- ⚡ Receive real-time updates through Firestore
- 📱 Use the application seamlessly across desktop and mobile
- 🌌 Experience a custom neon-themed dark interface

The application uses **Firebase Authentication** for identity management and **Cloud Firestore** for real-time application data.

---

# 🛠️ Tech Stack

<p align="center">

<img src="https://img.shields.io/badge/REACT-61DAFB?style=for-the-badge&logo=react&logoColor=black"/>
<img src="https://img.shields.io/badge/TYPESCRIPT-3178C6?style=for-the-badge&logo=typescript&logoColor=white"/>
<img src="https://img.shields.io/badge/FIREBASE-FFCA28?style=for-the-badge&logo=firebase&logoColor=black"/>
<img src="https://img.shields.io/badge/FIRESTORE-FFCA28?style=for-the-badge&logo=firebase&logoColor=black"/>
<img src="https://img.shields.io/badge/TAILWIND_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white"/>
<img src="https://img.shields.io/badge/VITE-646CFF?style=for-the-badge&logo=vite&logoColor=white"/>
<img src="https://img.shields.io/badge/LUCIDE-000000?style=for-the-badge&logo=lucide&logoColor=white"/>

</p>

### Frontend

| Technology | Purpose |
|---|---|
| ⚛️ **React** | Component-based user interface |
| 🔷 **TypeScript** | Type-safe application development |
| 🎨 **Tailwind CSS** | Responsive UI and styling |
| ⚡ **Vite** | Development server and build tooling |
| 🖼️ **Lucide React** | Application icons |

### Backend & Infrastructure

| Technology | Purpose |
|---|---|
| 🔥 **Firebase Authentication** | User authentication |
| 🗄️ **Cloud Firestore** | Application database |
| ⚡ **Firestore Listeners** | Real-time data synchronization |
| 🔐 **Firestore Rules** | Database access control |

---

# 🏗️ Architecture

```text
                         ┌──────────────────────┐
                         │      NeonChat UI     │
                         │                      │
                         │ React + TypeScript   │
                         │ Tailwind CSS         │
                         └──────────┬───────────┘
                                    │
                                    ▼
                         ┌──────────────────────┐
                         │   Firebase Services  │
                         │                      │
                         │ Authentication      │
                         │ Firestore           │
                         └──────────┬───────────┘
                                    │
                    ┌───────────────┼────────────────┐
                    │               │                │
                    ▼               ▼                ▼
                 Users            Posts             DMs
                    │               │                │
                    ▼               ▼                ▼
                Profiles      Likes/Comments     Conversations
