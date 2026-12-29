
# 🎓 Student Management REST API

A professional RESTful API designed to manage student information efficiently using **Node.js, Express.js, and MySQL**.

This project provides complete CRUD (Create, Read, Update, Delete) operations, allowing users to register students, retrieve student records, update details, and delete records through structured API endpoints.

---

## 🚀 Project Overview

The Student Management REST API is developed to simplify student record management through a backend application connected to a MySQL database.

It provides reliable API endpoints for managing student information and supports testing through Postman.

## ✨ Key Features

- 📝 Student Registration – Add new student records.
- 📋 View Students – Retrieve all registered students.
- 🔍 Search Students – Find student records using API requests.
- ✏️ Update Details – Modify existing student information.
- 🗑️ Delete Students – Remove student records.
- 🗄️ MySQL Integration – Store and manage student data.
- 🔗 RESTful API Architecture – Organized API endpoints.
- ⚡ API Health Check – Verify server availability and status.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime environment |
| Express.js | REST API development |
| MySQL | Database management |
| JavaScript | Backend programming |
| Postman | API testing |
| HTML, CSS | Frontend interface (if included) |

## 📁 Project Structure

```text
Student-Management-REST-API/
│
├── config/
│   └── db.js
│
├── routes/
│   └── students.js
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── server.js
├── package.json
├── package-lock.json
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project

```bash
cd Student-Management-REST-API
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure MySQL Database

- Start your MySQL server.
- Create the required database.
- Configure your database name, username, password and host in the database configuration file.
- Ensure the required student table exists.

### 5. Start the Server

```bash
node server.js
```

The server will run at:

```text
http://localhost:5000
```

## 🔗 API Endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API status |
| POST | `/api/students` | Register a student |
| GET | `/api/students` | Retrieve students |
| PUT | `/api/students/:id` | Update student details |
| DELETE | `/api/students/:id` | Delete a student |

*Note: Endpoint paths should match your actual backend implementation.*

## 🧪 API Testing

API endpoints can be tested using **Postman**.

Testing includes:
- GET requests
- POST requests
- PUT requests
- DELETE requests
- Database connectivity verification

## 🎯 Project Objectives

- Understand RESTful API development.
- Implement CRUD operations.
- Integrate Node.js with MySQL.
- Manage student information efficiently.
- Gain practical backend development experience.

## 🔮 Future Enhancements

- Student authentication and authorization.
- Input validation and error handling.
- Pagination and advanced search.
- Role-based access control.
- API documentation using Swagger.

## 👩‍💻 Developed By

**Rubika Sakthi M**

Computer Science and Engineering Student

## ⭐ Conclusion

This project demonstrates practical knowledge of backend development, REST API architecture, database integration, and API testing using modern web technologies.

---

⭐ If you find this project useful, consider giving it a star!
