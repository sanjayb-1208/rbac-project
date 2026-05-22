# 🛡️ Role-Based Access Control (RBAC) Transaction System

A secure, full-stack web application designed to manage financial transactions with strict role-based permissions. Built using Spring Boot, React, and MongoDB, this project demonstrates enterprise-level security patterns, stateless authentication, hierarchical user management, and state-machine data workflows.

## 🚀 Tech Stack

**Frontend:**
* React.js (Hooks, Context API)
* React Router DOM (Protected Routes & Role-Based Guards)
* Tailwind CSS
* Axios (with Global Interceptors)

**Backend:**
* Java 17+
* Spring Boot 3
* Spring Security 6
* JSON Web Tokens (JWT)

**Database:**
* MongoDB Atlas (Cloud)

---

## ✨ Key Features & Architecture

### 1. Hierarchical Role-Based Routing & Access
The application enforces strict boundaries based on user roles at both the UI and backend API levels:
* **👑 Admin:** The highest level of access. Admins have a dedicated dashboard for User Management. They can create new users, update existing user credentials, and dynamically assign or revoke roles (Admin, Manager, Operator).
* **👔 Manager:** The reviewer role. Managers can view all global transactions across the system and update their statuses to either `ACCEPTED` or `REJECTED`. 
* **🧑‍💻 Operator:** The creator role. Operators can create new transactions and view their personal transaction history. 

### 2. State-Machine Workflow
Transactions follow a strict, mathematically enforced lifecycle to prevent data tampering:
* **`PENDING`**: Initial state upon creation. Locked from operator editing. Awaiting Manager review.
* **`ACCEPTED`**: Finalized state. Permanently locked.
* **`REJECTED`**: Kicked back to the Operator. **Only** in this state can an Operator update the transaction details. Upon saving the edit, the backend forcibly resets the state back to `PENDING`.

### 3. Advanced Spring Security Filter Chain
Replaced default session-based authentication with a custom, stateless JWT filter chain. Security rules and role-checks (`hasRole('ADMIN')`, `hasRole('MANAGER')`) are enforced directly at the API controller level, ensuring unauthorized or cross-role requests are blocked before execution.

### 4. Global Error Handling & Axios Interceptors
The frontend utilizes a global Axios Interceptor to act as a "border patrol." If a JWT mathematically expires and the backend throws an `HTTP 401 Unauthorized` or `403 Forbidden` error, the interceptor automatically catches it, clears the local storage, and gracefully kicks the user back to the login screen without crashing the app.

---

## 🛠️ How to Run Locally

### Prerequisites
* Java 17 or higher
* Node.js and npm
* A MongoDB Atlas Cluster (or local MongoDB instance)

### 1. Backend Setup
1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Open `src/main/resources/application.properties` and add your MongoDB connection string and JWT Secret:
   ```properties
   spring.data.mongodb.uri=mongodb+srv://<username>:<password>@cluster.mongodb.net/rbac?retryWrites=true&w=majority&connectTimeoutMS=30000&socketTimeoutMS=30000
   jwt.secret=your_super_secret_key_here
   ```
3. Run the Spring Boot application:
   ```bash
   ./mvnw spring-boot:run
   ```
   *The backend will start on `http://localhost:8080`*

### 2. Frontend Setup
1. Open a new terminal and navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install the required dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend will start on `http://localhost:5173` (or 3000 depending on your Vite config).*

---

## 🔒 Security Notes
* **CSRF Protection:** Disabled intentionally as the application relies on stateless JWTs stored securely on the client side, mitigating traditional session-based CSRF vulnerabilities.
* **CORS:** Explicitly configured in the Spring Security chain to only accept `OPTIONS`, `GET`, `POST`, `PUT`, and `DELETE` requests from the designated frontend origin.
