## Student Project Review System

Full‑stack demo for managing and reviewing student projects.

- **Frontend**: React (Vite) with simple in‑memory auth
- **Backend**: Spring Boot (Java) with REST APIs
- **Database**: MySQL (via Spring Data JPA)

The system has:
- **Admin module** – manage students, projects, reviewers, rubrics, and see a dashboard
- **Reviewer module** – perform rubric‑based reviews and assign marks to projects

---

## 1. Prerequisites

- Node.js (v16+ recommended)
- Java 17+
- Maven
- MySQL server

---

## 2. Database Setup (MySQL)

1. Create a database (name is configurable; default is `student_review_db`):

   ```sql
   CREATE DATABASE student_review_db
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_unicode_ci;
   ```

2. Open `backend/src/main/resources/application.properties` and set your MySQL credentials:

   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/student_review_db?useSSL=false&serverTimezone=UTC
   spring.datasource.username=YOUR_USERNAME
   spring.datasource.password=YOUR_PASSWORD
   ```

   Leave `spring.jpa.hibernate.ddl-auto=update` so tables are created/updated automatically.

---

## 3. Backend Setup (Spring Boot)

Project path: `backend/`

1. Install dependencies and run the Spring Boot app:

   ```bash
   cd backend
   mvn spring-boot:run
   ```

2. The backend will start on `http://localhost:8080`.

   Main REST groups:
   - `/api/admin/...` – admin module
   - `/api/reviewer/...` – reviewer module

---

## 4. Frontend Setup (React + Vite)

Project root: this folder (`ReduxDemo`).

1. Install Node dependencies:

   ```bash
   npm install
   ```

2. Start the dev server:

   ```bash
   npm run dev
   ```

3. Open the printed URL (typically `http://localhost:5173`).

---

## 5. Login & Roles

Authentication is a simple in‑memory demo inside `src/contexts/AuthContext.jsx`:

- **Admin**: username `admin`, password `admin123`
- **Reviewer**: username `user`, password `user123`

After login, you are redirected to `/dashboard`:
- Admins see a link to the **Admin Panel**
- Reviewers see a link to the **Reviewer Panel**

---

## 6. Admin Module (React + APIs)

**Route**: `/admin` (protected, admin only)

Admin Panel capabilities:
- **Dashboard tab**
  - Calls `GET /api/admin/dashboard/summary`
  - Shows counts of students, projects, reviewers, rubrics, reviews
- **Students tab**
  - Create students (name, email, roll number)
  - List all students
- **Projects tab**
  - Create projects (title, description, review number)
  - List all projects
- **Reviewers tab**
  - Create reviewers (name, email)
  - List all reviewers
- **Rubrics tab**
  - Create rubrics (name, description)
  - Add criteria to rubrics (name, description, max score, optional weight %)
  - View existing rubrics with their criteria

All actions talk to the Spring Boot backend at `http://localhost:8080`.

---

## 7. Reviewer Module (React + APIs)

**Route**: `/reviewer` (protected, any authenticated user – used as reviewer)

Flow:
1. Select a **reviewer** from the list (loaded from `/api/admin/reviewers`).
2. Select a **project** for that reviewer (`/api/reviewer/projects?reviewerId=...`).
3. Select a **rubric** (loaded from `/api/admin/rubrics`).
4. For each rubric criterion, enter a score (0–max score).
5. Optionally add an overall comment.
6. Submit – sends a review payload to `POST /api/reviewer/reviews` and shows total computed score.

> Note: at the moment, all projects are returned for any reviewer; you can extend the backend to include explicit project‑reviewer assignment if needed.

---

## 8. Project Structure (High Level)

Frontend (React):
- `src/App.jsx` – router and protected routes
- `src/contexts/AuthContext.jsx` – login/logout and roles
- `src/components/LoginPage.jsx` – login screen
- `src/components/Dashboard.jsx` – main landing after login
- `src/components/AdminPanel.jsx` – admin UI (students, projects, reviewers, rubrics, dashboard)
- `src/components/ReviewerPanel.jsx` – reviewer UI for rubric‑based reviews
- `src/components/ProtectedRoute.jsx` – basic route guard

Backend (Spring Boot):
- `backend/pom.xml` – dependencies
- `backend/src/main/java/com/example/studentreview/StudentReviewBackendApplication.java` – main class
- `backend/src/main/java/com/example/studentreview/domain/...` – JPA entities (students, projects, reviewers, rubrics, reviews, scores)
- `backend/src/main/java/com/example/studentreview/repository/...` – Spring Data JPA repositories
- `backend/src/main/java/com/example/studentreview/service/...` – admin and reviewer services
- `backend/src/main/java/com/example/studentreview/controller/...` – REST controllers
- `backend/src/main/resources/application.properties` – DB + CORS configuration

---

## 9. Running Everything Together

1. Start MySQL and create the database.
2. Configure `application.properties` with your credentials.
3. In one terminal, run the **backend**:

   ```bash
   cd backend
   mvn spring-boot:run
   ```

4. In another terminal, run the **frontend**:

   ```bash
   cd ..
   npm run dev
   ```

5. Open the frontend URL, log in as admin or reviewer, and use the system.

This README is the main reference for the project overview and setup steps.
