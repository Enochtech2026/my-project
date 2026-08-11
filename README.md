# Assignment Submission Portal

A static web-based portal for university students to submit assignments and for lecturers to grade them.

## Features

- User registration and login
- Role-based views for students and lecturers
- Student assignment submission with PDF upload
- Predefined course selection
- Lecturer grading interface with comments
- Collapsible submission details for clean layout
- Data stored locally using browser `localStorage`

## How to Use

1. Open `index.html` in your browser.
2. Register a new account or login with an existing one.
3. Students can submit assignment details and upload a PDF.
4. Lecturers can view pending submissions, grade them, and add feedback.

## Default Accounts

- Student: `student@university.edu` / `student123`
- Lecturer: `lecturer@university.edu` / `lect123`

## File Structure

- `index.html` — user interface and page layout
- `main.css` — design and styling
- `script.js` — login, registration, submission, and grading logic
- `README.md` — project documentation

## Notes

- This project is a front-end demo and uses browser storage only.
- Uploaded PDFs are saved as Base64 data in `localStorage`.
- Clearing browser storage will remove users, sessions, and submissions.

## Future Improvements

- Add secure server-side login and database storage
- Add profile pages and session expiration
- Add support for multiple assignment deadlines
- Add admin user management
