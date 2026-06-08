# Naqrah ERP - Testing Environment & Structure

This document outlines the project structure and the testing accounts created for verifying the platform's features.

## 📁 Project Structure

The project is divided into two main parts:

### 1. `backend/` (Django REST Framework)
The backend is built with Django and Django REST Framework, using SQLite for the local testing database.
- **`apps/`**: Contains the core business logic, separated into different domains:
  - `core/`: Base configurations, custom exception handlers, and shared permissions.
  - `users/`: Authentication (JWT), user models (`NaqrahUser`, `Role`, `Company`), and rate throttling.
  - `hr/`: Human Resources module (job applications, employees).
  - `finance/`, `inventory/`, `manager/`: Additional ERP modules with their respective endpoints.
- **`config/`**: Django project settings (e.g., `settings/base.py`, `urls.py`, ASGI/WSGI configs).
- **`manage.py`**: The main entry point for running Django commands.
- **`setup_test_data.py`**: A script to seed the database with the test users and roles.
- **`test_endpoints.py`**: An automated Python script to verify API health and authentication flows.
- **`db.sqlite3`**: The local SQLite database containing the seeded test data.

### 2. `frontend/` (React + Vite)
The frontend is a modern React application.
- **`src/`**: Contains the main React code.
  - `context/`: React contexts, specifically `AuthContext.jsx` which handles JWT tokens, login, and `/auth/auth/me/` profile fetching.
  - `modules/`: Contains the UI pages and components separated by features (e.g., `auth/`, `dashboard/`).
  - `services/`: API utility services like `apiFetch` to interact with the Django backend.

---

## 🔑 Test Users & Passwords

The database has been seeded with a default `Company` and `Role`s. The following users have been created for testing the different Role-Based Access Control (RBAC) dashboards.

**Universal Password for all accounts:** `password123`

| Role / Department | Login Email | Assigned Role |
| :--- | :--- | :--- |
| **Manager / Admin** | `manager@naqrah.com` | Manager |
| **Human Resources** | `hr@naqrah.com` | HR |
| **Finance / Accounting** | `accountant@naqrah.com` | Accountant |
| **Inventory / Warehouse**| `warehouse@naqrah.com` | Warehouse |

*Note: All users belong to the "Naqrah Testing Corp" company in the database.*

---

## 🚀 How to Run the Project Locally

### Start the Backend
1. Open a terminal and navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Activate your virtual environment (if you have one).
3. Start the Django development server:
   ```bash
   python manage.py runserver
   ```
   *(The server will run at `http://localhost:8000`)*

### Start the Frontend
1. Open a new terminal and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *(The app will be accessible at `http://localhost:5173` or as indicated in the terminal)*
