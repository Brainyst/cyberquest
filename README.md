# CyberQuest

Welcome to **CyberQuest**, a comprehensive Cybersecurity Training and Quiz Web Application designed to test, train, and track users' knowledge across various domains of information security. Our goal is to provide an interactive and engaging platform where both beginners and security experts can access curated intelligence, test their skills against diverse threat categories, and track their performance via a detailed reporting dashboard.

---

## 📸 Screenshots
*(Add screenshots below)*
- `![Dashboard](link-to-dashboard-screenshot.png)`
- `![Quiz Interface](link-to-quiz-screenshot.png)`
- `![Cyber Insights](link-to-insights-screenshot.png)`
- `![Admin Panel](link-to-admin-panel-screenshot.png)`

---

## 🌟 Implemented Features

- **User Authentication:** 
  - Secure Login and Registration flows using Firebase Authentication.
  - Role-based protected routes (separating regular users from Administrators).
- **Interactive Quiz Module:**
  - Multiple security categories (e.g., Web Security, Network Security, Cryptography, Incident Response).
  - Randomized multiple-choice questions with dynamic scoring.
  - Real-time feedback and explanations upon quiz completion.
- **Dynamic Analytics Dashboard:**
  - Responsive charts (Recharts) visualizing recent performance (Line Chart) and Category Accuracy (Bar Chart).
  - General statistics grid (Total Score, Highest Score, Attempts, Average Accuracy).
- **Cyber Insights:**
  - A dedicated section featuring a curated feed of cybersecurity articles and reports.
  - Custom chronological sorting based on explicit publication dates.
  - Clean, immersive card-based UI that links users directly to external intelligence sources.
- **Comprehensive Admin Panel:**
  - Interface to easily add, edit, or delete Cyber Insights articles (with backdating support).
  - Ability to create new Quiz Categories with custom theme colors and Lucide icons.
  - Management forms to deploy new quiz questions directly into the Firestore database.
  - Convenient 1-click seeding to deploy foundational quiz content instantly.

---

## 💻 Tech Stack

- **Frontend Framework:** React 19 + Vite
- **Styling:** Tailwind CSS 4, Glassmorphism UI effects
- **Routing:** React Router v7 (`react-router-dom`)
- **Backend & Database:** Firebase (Authentication, Firestore)
- **Data Visualization:** Recharts
- **Icons:** Lucide-React
- **Animations:** Framer Motion

---

## 🚀 Setup & Installation

Follow these steps to run CyberQuest locally:

### 1. Get the Project
- Download or copy the project files to your local system

### 2. Install Dependencies
```bash
npm install

### 3. Start the Development Server
```bash
npm run dev
```
The application will be accessible at `http://localhost:5173`.

---

## 🔧 Firebase Configuration

To get Firebase fully functional, create a new Firebase project and fulfill the following steps:

1. **Enable Authentication:**
   - Navigate to your Firebase Console -> **Authentication** -> **Sign-in method**.
   - Enable **Email/Password** authentication.

2. **Initialize Firestore Database:**
   - Go to **Firestore Database** and click **Create database**.
   - Ensure you deploy the appropriate Security Rules (or start in Test Mode for development).
   - CyberQuest utilizes the following collections: `categories`, `questions`, `articles`, `attempts`, and `users`.

3. **Set Up Environment Variables:**
   - In the root partition of your project (same level as `package.json`), create a file named `.env.local` or `.env`.
   - Add your Firebase SDK Configuration parameters prefixed with `VITE_`:
   ```env
   VITE_FIREBASE_API_KEY="your-api-key"
   VITE_FIREBASE_AUTH_DOMAIN="your-auth-domain"
   VITE_FIREBASE_PROJECT_ID="your-project-id"
   VITE_FIREBASE_STORAGE_BUCKET="your-storage-bucket"
   VITE_FIREBASE_MESSAGING_SENDER_ID="your-messaging-sender-id"
   VITE_FIREBASE_APP_ID="your-app-id"
   ```

---

## 📖 Usage Instructions

### For Users (Cyber Agents)
1. **Register/Login:** Create a new account to begin tracking your progress.
2. **Dashboard:** Monitor your lifetime stats and review where you excel and where you need improvement utilizing the built-in charts.
3. **Quizzes:** Navigate to the **Quizzes** tab, pick a category (e.g., Malware Analysis), and answer questions. Upon completion, explanations are provided to reinforce learning.
4. **Cyber Insights:** Explore the latest curated security articles. Click **Read More** to view the original source externally in a new tab.

### For Administrators
1. Navigate to the hidden **Admin Command Center** (visible only if your account is flagged with the `admin` role).
2. **Category & Question Management:** Create new tailored domains or add questions to existing modules directly via the form. Use the "Seed" buttons at the bottom if deploying to a fresh database.
3. **Article Curation:** Jump to the "Add Article" tab under the Admin Panel to curate reports. Populate titles, descriptions, image URLs, and explicitly input publication dates to ensure accurate timeline matching. You can also edit or remove deprecated articles.

---

## 📂 Project Structure

```text
cyberquest/
│
├── public/                 # Static assets (favicons, etc.)
├── src/                    # Source code directory
│   ├── assets/             # Internal images, SVGs
│   ├── components/         # Reusable UI components (Navbar, ProtectedRoute)
│   ├── context/            # React Contexts (AuthContext)
│   ├── hooks/              # Custom React hooks
│   ├── pages/              # Main route views (Dashboard, AdminDashboard, CyberInsights, etc.)
│   ├── services/           # External service configurations (firebase.js)
│   ├── utils/              # Helper utilities
│   ├── App.jsx             # Root React component tying routes & context
│   ├── index.css           # Global Tailwind CSS directives & custom class definitions
│   └── main.jsx            # React root mount
│
├── .env                    # Firebase environment variables
├── package.json            # Project dependencies and script endpoints
├── postcss.config.js       # PostCSS Config
├── tailwind.config.js      # Tailwind configuration settings
└── vite.config.js          # Vite configuration settings
```

---

## 🔮 Future Enhancements

- **Leaderboards:** Implement a global ranking system comparing maximum scores against peers.
- **Learning Tracks:** Group categories into progressive learning levels (Beginner -> Intermediate -> Advanced).
- **Gamification:** Add badges/achievements for hitting milestones (e.g., "Cryptography Master").
- **Dark/Light Mode:** Full color theme toggles.
- **Article Bookmark Support:** Allow users to save/bookmark specific Cyber Insights articles for later reading.

---

## 👨‍💻 Author

**Your Name / Organization**  
Full-stack Developer prioritizing secure, performant, and reliable web applications.
