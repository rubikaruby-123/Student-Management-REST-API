CREATE DATABASE IF NOT EXISTS student_management;
USE student_management;

CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone VARCHAR(20),
  course VARCHAR(100) NOT NULL,
  year_of_study TINYINT NOT NULL,
  department VARCHAR(100) NOT NULL,
  status ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Optional sample records for testing the dashboard.
INSERT IGNORE INTO students (full_name, email, phone, course, year_of_study, department, status) VALUES
('Aarav Kumar', 'aarav@example.com', '9876543210', 'B.Tech', 2, 'Computer Science', 'Active'),
('Meera S', 'meera@example.com', '9876501234', 'B.Sc', 3, 'Information Technology', 'Active'),
('Rohan Patel', 'rohan@example.com', '9123456780', 'BCA', 1, 'Computer Applications', 'Inactive');
