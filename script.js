const studentBtn = document.getElementById('studentBtn');
const lecturerBtn = document.getElementById('lecturerBtn');
const logoutBtn = document.getElementById('logoutBtn');
const loginSection = document.getElementById('loginSection');
const loginForm = document.getElementById('loginForm');
const loginEmail = document.getElementById('loginEmail');
const loginPassword = document.getElementById('loginPassword');
const loginRole = document.getElementById('loginRole');
const appSection = document.getElementById('appSection');
const topNav = document.querySelector('.top-nav');
const showLoginBtn = document.getElementById('showLoginBtn');
const showRegisterBtn = document.getElementById('showRegisterBtn');
const loginView = document.getElementById('loginView');
const registerView = document.getElementById('registerView');
const registerForm = document.getElementById('registerForm');
const registerName = document.getElementById('registerName');
const registerEmail = document.getElementById('registerEmail');
const registerPassword = document.getElementById('registerPassword');
const registerRole = document.getElementById('registerRole');
const userGreeting = document.getElementById('userGreeting');
const studentPanel = document.getElementById('student-panel');
const lecturerPanel = document.getElementById('lecturer-panel');
const submissionForm = document.getElementById('submissionForm');
const studentSubmissions = document.getElementById('studentSubmissions');
const lecturerSubmissions = document.getElementById('lecturerSubmissions');

const STORAGE_KEY = 'assignmentPortalSubmissions';
const USERS_KEY = 'assignmentPortalUsers';
const SESSION_KEY = 'assignmentPortalUser';
const defaultUsers = [
    { fullName: 'Default Student', role: 'Student', email: 'student@university.edu', password: 'student123' },
    { fullName: 'Default Lecturer', role: 'Lecturer', email: 'lecturer@university.edu', password: 'lect123' }
];

function readSubmissions() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
}

function writeSubmissions(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function readUsers() {
    const saved = localStorage.getItem(USERS_KEY);
    return saved ? JSON.parse(saved) : null;
}

function writeUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function initializeUsers() {
    const existing = readUsers();
    if (!existing) {
        writeUsers(defaultUsers);
    }
}

function formatDate(value) {
    return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

function createSubmissionCard(submission, isLecturerView) {
    const card = document.createElement('article');
    card.className = 'submission-card';

    const header = document.createElement('div');
    header.innerHTML = `
        <h4>${submission.assignmentTitle}</h4>
        <div class="submission-meta">
            <span><strong>Student:</strong> ${submission.studentName}</span>
            <span><strong>Email:</strong> ${submission.studentEmail}</span>
            <span><strong>Course:</strong> ${submission.courseName}</span>
            <span><strong>Submitted:</strong> ${formatDate(submission.submittedAt)}</span>
        </div>
    `;

    const statusClass = submission.status === 'Graded' ? 'graded' : 'pending';
    const statusBadge = document.createElement('div');
    statusBadge.className = `badge ${statusClass}`;
    statusBadge.textContent = submission.status;

    card.appendChild(header);
    card.appendChild(statusBadge);

    const detailsButton = document.createElement('button');
    detailsButton.type = 'button';
    detailsButton.className = 'details-toggle';
    detailsButton.textContent = 'View details';

    const detailsContainer = document.createElement('div');
    detailsContainer.className = 'details-container hidden';

    const notes = document.createElement('p');
    notes.textContent = submission.submissionNotes || 'No additional notes provided.';
    notes.style.whiteSpace = 'pre-wrap';
    notes.style.margin = '0 0 16px 0';
    detailsContainer.appendChild(notes);

    if (submission.fileName && submission.fileData) {
        const fileBlock = document.createElement('div');
        fileBlock.innerHTML = `
            <p><strong>Uploaded file:</strong> ${submission.fileName}</p>
            <a href="${submission.fileData}" download="${submission.fileName}" class="secondary-button">Download PDF</a>
        `;
        detailsContainer.appendChild(fileBlock);
    }

    if (submission.status === 'Graded') {
        const gradeInfo = document.createElement('div');
        gradeInfo.innerHTML = `
            <p><strong>Grade:</strong> ${submission.grade}</p>
            <p><strong>Lecturer feedback:</strong></p>
            <p>${submission.feedback || 'No feedback provided.'}</p>
            <p style="margin-top: 10px; color: #475c83; font-size: 0.95rem;"><strong>Graded:</strong> ${formatDate(submission.gradedAt)}</p>
        `;
        detailsContainer.appendChild(gradeInfo);
    }

    if (isLecturerView && submission.status === 'Pending') {
        const gradeForm = document.createElement('form');
        gradeForm.className = 'grade-form hidden';
        gradeForm.innerHTML = `
            <label for="grade-${submission.id}"><strong>Assign Grade</strong></label>
            <select id="grade-${submission.id}" name="grade" required>
                <option value="">Select grade</option>
                <option value="A+">A+</option>
                <option value="A">A</option>
                <option value="B+">B+</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
                <option value="F">F</option>
            </select>
            <label for="feedback-${submission.id}">Feedback</label>
            <textarea id="feedback-${submission.id}" name="feedback" rows="4" placeholder="Enter feedback for the student..."></textarea>
            <button type="submit" class="secondary-button">Submit Grade</button>
        `;

        gradeForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const grade = gradeForm.grade.value;
            const feedback = gradeForm.feedback.value.trim();
            if (!grade) return;
            updateSubmissionGrade(submission.id, grade, feedback);
        });

        detailsContainer.appendChild(gradeForm);

        detailsButton.addEventListener('click', () => {
            const isHidden = detailsContainer.classList.toggle('hidden');
            gradeForm.classList.toggle('hidden', isHidden);
            detailsButton.textContent = isHidden ? 'View details' : 'Hide details';
        });
    } else {
        detailsButton.addEventListener('click', () => {
            const isHidden = detailsContainer.classList.toggle('hidden');
            detailsButton.textContent = isHidden ? 'View details' : 'Hide details';
        });
    }

    card.appendChild(detailsButton);
    card.appendChild(detailsContainer);

    return card;
}

function renderStudentSubmissions() {
    const submissions = readSubmissions();
    studentSubmissions.innerHTML = '';
    if (!submissions.length) {
        studentSubmissions.innerHTML = '<p>No submissions yet. Fill out the form to submit your assignment.</p>';
        return;
    }
    submissions.slice().reverse().forEach((submission) => {
        studentSubmissions.appendChild(createSubmissionCard(submission, false));
    });
}

function renderLecturerSubmissions() {
    const submissions = readSubmissions();
    lecturerSubmissions.innerHTML = '';
    if (!submissions.length) {
        lecturerSubmissions.innerHTML = '<p>No student submissions are available yet.</p>';
        return;
    }
    submissions.slice().reverse().forEach((submission) => {
        lecturerSubmissions.appendChild(createSubmissionCard(submission, true));
    });
}

function updateSubmissionGrade(id, grade, feedback) {
    const submissions = readSubmissions();
    const index = submissions.findIndex((item) => item.id === id);
    if (index === -1) return;
    submissions[index].status = 'Graded';
    submissions[index].grade = grade;
    submissions[index].feedback = feedback;
    submissions[index].gradedAt = new Date().toISOString();
    writeSubmissions(submissions);
    renderLecturerSubmissions();
    renderStudentSubmissions();
    alert('Grade submitted successfully. Students can now review the result.');
}

function readSession() {
    const saved = localStorage.getItem(SESSION_KEY);
    return saved ? JSON.parse(saved) : null;
}

function writeSession(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function clearSession() {
    localStorage.removeItem(SESSION_KEY);
}

function showLogin() {
    loginSection.classList.remove('hidden');
    appSection.classList.add('hidden');
    logoutBtn.classList.add('hidden');
    lecturerBtn.classList.add('hidden');
    studentBtn.classList.add('hidden');
    topNav.classList.add('hidden');
    showLoginView();
}

function showApp(user) {
    loginSection.classList.add('hidden');
    appSection.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');
    topNav.classList.remove('hidden');
    userGreeting.textContent = `Welcome, ${user.fullName || user.email} (${user.role})`;
    userGreeting.classList.remove('hidden');

    if (user.role === 'Student') {
        studentBtn.classList.remove('hidden');
        lecturerBtn.classList.add('hidden');
        switchToStudent();
    } else if (user.role === 'Lecturer') {
        lecturerBtn.classList.remove('hidden');
        studentBtn.classList.add('hidden');
        switchToLecturer();
    }
}

function authenticate(email, password, role) {
    const users = readUsers() || defaultUsers;
    return users.find((user) => user.email === email && user.password === password && user.role === role) || null;
}

function showLoginView() {
    loginView.classList.remove('hidden');
    registerView.classList.add('hidden');
    showLoginBtn.classList.add('active');
    showRegisterBtn.classList.remove('active');
}

function showRegisterView() {
    loginView.classList.add('hidden');
    registerView.classList.remove('hidden');
    showLoginBtn.classList.remove('active');
    showRegisterBtn.classList.add('active');
}

function registerUser(name, email, password, role) {
    const users = readUsers() || defaultUsers;
    if (users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
        return { error: 'This email is already registered.' };
    }
    const newUser = { fullName: name, email, password, role };
    users.push(newUser);
    writeUsers(users);
    return { user: newUser };
}

loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = loginEmail.value.trim();
    const password = loginPassword.value.trim();
    const role = loginRole.value;
    const user = authenticate(email, password, role);
    if (!user) {
        alert('Invalid login credentials. Please use the correct role and password.');
        return;
    }
    writeSession(user);
    showApp(user);
    loginForm.reset();
});

registerForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = registerName.value.trim();
    const email = registerEmail.value.trim();
    const password = registerPassword.value.trim();
    const role = registerRole.value;
    if (!name || !email || !password || !role) {
        alert('Please complete all registration fields.');
        return;
    }
    const result = registerUser(name, email, password, role);
    if (result.error) {
        alert(result.error);
        return;
    }
    writeSession(result.user);
    showApp(result.user);
    registerForm.reset();
    alert('Registration successful. You are now logged in.');
});

showLoginBtn.addEventListener('click', showLoginView);
showRegisterBtn.addEventListener('click', showRegisterView);

logoutBtn.addEventListener('click', () => {
    clearSession();
    showLogin();
});

function initSession() {
    initializeUsers();
    const sessionUser = readSession();
    if (sessionUser) {
        showApp(sessionUser);
    } else {
        showLogin();
    }
}

function switchToStudent() {
    studentBtn.classList.add('active');
    lecturerBtn.classList.remove('active');
    studentPanel.classList.remove('hidden');
    lecturerPanel.classList.add('hidden');
}

function switchToLecturer() {
    lecturerBtn.classList.add('active');
    studentBtn.classList.remove('active');
    lecturerPanel.classList.remove('hidden');
    studentPanel.classList.add('hidden');
}

submissionForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(submissionForm);
    const file = submissionForm.submissionFile.files[0];
    if (!file) {
        alert('Please upload a PDF file before submitting.');
        return;
    }
    if (file.type !== 'application/pdf') {
        alert('Only PDF uploads are allowed.');
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        const newSubmission = {
            id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            studentName: formData.get('studentName').trim(),
            studentEmail: formData.get('studentEmail').trim(),
            courseName: formData.get('courseName').trim(),
            assignmentTitle: formData.get('assignmentTitle').trim(),
            submissionNotes: formData.get('submissionNotes').trim(),
            fileName: file.name,
            fileType: file.type,
            fileData: reader.result,
            status: 'Pending',
            grade: null,
            feedback: null,
            submittedAt: new Date().toISOString(),
            gradedAt: null,
        };
        const submissions = readSubmissions();
        submissions.push(newSubmission);
        writeSubmissions(submissions);
        submissionForm.reset();
        renderStudentSubmissions();
        renderLecturerSubmissions();
        alert('Submission received! Your assignment is now ready for grading.');
    };
    reader.readAsDataURL(file);
});

studentBtn.addEventListener('click', switchToStudent);
lecturerBtn.addEventListener('click', switchToLecturer);

window.addEventListener('DOMContentLoaded', () => {
    initSession();
    renderStudentSubmissions();
    renderLecturerSubmissions();
});
