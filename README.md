# 🎓 CampusFlow — Student Management REST API

A full-stack student directory built with **Node.js, Express.js, and MySQL**, featuring a responsive dark dashboard. Create, view, search, update, and delete student records through a REST API.

## Features
- Student registration with server-side validation.
- View all students and retrieve a student by ID.
- Search by name, email, course, or department; filter by status.
- Update and delete student records.
- MySQL persistence using a connection pool and parameterized queries.
- Responsive dashboard with live statistics, edit/delete actions, and toast feedback.
- Postman collection included for API testing.

## Requirements
- Node.js 18 or later and npm
- XAMPP with MySQL/MariaDB enabled (or another compatible MySQL server)
- Postman (optional, for API testing)

## 1. Create the database
Start **MySQL** in XAMPP, open `http://localhost/phpmyadmin`, select the **SQL** tab, open `sql/schema.sql`, paste its contents, and click **Go**. This project expects the `students` table columns defined in that script. If you previously created a different `students` table using an older SQL example, back up any records you need, drop that old `students` table in phpMyAdmin, and then run the current `sql/schema.sql`.

You can also open MySQL Workbench or the MySQL command line and run the script:

```sql
SOURCE /full/path/to/student-management-rest-api/sql/schema.sql;
```

Alternatively, open `sql/schema.sql` in MySQL Workbench and execute it. This creates the `student_management` database and `students` table, plus three optional sample records.

## 2. Configure environment variables
In the project folder, create a copy of `.env.example` named `.env`, then enter your local MySQL details:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=student_management
DB_PORT=3306
```

Do not share or commit your `.env` file.

## 3. Install and run
Open a terminal in this project folder:

```bash
npm install
npm start
```

For development with automatic restarts:

```bash
npm install
npm run dev
```

For a default XAMPP installation, the MySQL username is usually `root` and the password is blank; keep `DB_PASSWORD=` empty unless you set a password. Save the copied file as `.env` (not `.env.example`). Open **http://localhost:5000** to use the CampusFlow dashboard. The server verifies the database connection before it starts listening. If the database is unavailable, check XAMPP MySQL and `.env`.

## REST API endpoints
Base URL: `http://localhost:5000/api`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Check API status |
| GET | `/students` | List students |
| GET | `/students?search=anu` | Search students |
| GET | `/students?status=Active` | Filter by status |
| GET | `/students/:id` | Retrieve one student |
| POST | `/students` | Register a student |
| PUT | `/students/:id` | Update a student |
| DELETE | `/students/:id` | Delete a student |

### Example POST / PUT JSON body

```json
{
  "full_name": "Ananya Sharma",
  "email": "ananya@example.com",
  "phone": "9876543210",
  "course": "B.Tech",
  "year_of_study": 2,
  "department": "Computer Science",
  "status": "Active"
}
```

Successful creation returns HTTP `201`; successful reads and updates return `200`. Validation errors return `400`, duplicate email returns `409`, missing student returns `404`, and unexpected server errors return `500`.

## Test with Postman
1. Start the Express server and confirm MySQL is running.
2. In Postman, choose **Import** and select `postman/Student-Management-API.postman_collection.json`.
3. Run the health check, then try GET, POST, GET by ID, PUT, and DELETE requests.
4. For POST and PUT, use the JSON example above. Replace `:id` with an existing student ID for update/delete.

The collection uses `http://localhost:5000` as its base URL.

## Project structure

```text
student-management-rest-api/
├── config/
│   └── db.js
├── postman/
│   └── Student-Management-API.postman_collection.json
├── public/
│   ├── app.js
│   ├── index.html
│   └── styles.css
├── routes/
│   └── students.js
├── sql/
│   └── schema.sql
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## New features
- Attendance, fee and marks records (`GET`/`POST /api/records/{attendance|fees|marks}`, `DELETE .../:id`)
- Analytics (`GET /api/records/stats`) and CSV export (`GET /api/records/export/students.csv`)
- Purple glass theme and a task checklist
- New files: `routes/records.js`, `sql/features.sql` (tables are created at startup), `public/features.js`, `public/theme.css`

- Planner for notices, exams and classes (`GET`/`POST /api/board`, `DELETE /api/board/:id`)
- Top marks list, five themes, animations and image cards

## How to complete this task
1. Develop the API with Node.js, Express.js and MySQL.
2. Copy `.env.example` to `.env`, run `sql/schema.sql`, then `npm install` and `npm start`.
3. Import the Postman collection and test each request.
4. Optional YouTube reference only. Build your own implementation.
5. Submit your GitHub repository and LinkedIn post links on the dashboard.

## Notes
- The dashboard is served by Express from the `public` directory; no separate frontend server is needed.
- Student data is stored in MySQL, not browser local storage.
- This is an educational starter project. Before production use, add authentication/authorization, rate limiting, stricter phone validation, logging, HTTPS, and database backups.
