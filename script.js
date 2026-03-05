// Coaching Management System - JavaScript

// Data Storage
let students = JSON.parse(localStorage.getItem('students')) || [];
let attendance = JSON.parse(localStorage.getItem('attendance')) || {};
let fees = JSON.parse(localStorage.getItem('fees')) || [];
let credentials = JSON.parse(localStorage.getItem('credentials')) || { username: 'admin', password: 'admin' };

// Initialize
window.onload = function() {
    document.getElementById('admissionDate').valueAsDate = new Date();
    document.getElementById('attendanceDate').valueAsDate = new Date();
    document.getElementById('paymentDate').valueAsDate = new Date();
    document.getElementById('feesYear').value = new Date().getFullYear();
    updateDashboard();
    loadStudentsTable();
    loadAttendanceTable();
    loadFeesTable();
    updateFeesStudentSelect();
};

// Login Function
function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorElement = document.getElementById('loginError');
    
    if (username === credentials.username && password === credentials.password) {
        document.getElementById('loginPage').classList.add('hidden');
        document.getElementById('dashboard').classList.remove('hidden');
        errorElement.textContent = '';
        updateDashboard();
    } else {
        errorElement.textContent = 'Invalid username or password!';
    }
}

// Logout Function
function logout() {
    document.getElementById('dashboard').classList.add('hidden');
    document.getElementById('loginPage').classList.remove('hidden');
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
}

// Show Section
function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => section.classList.remove('active'));
    
    // Show selected section
    document.getElementById(sectionId).classList.add('active');
    
    // Update nav buttons
    const navBtns = document.querySelectorAll('.line-nav-btn');
    navBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-section') === sectionId) {
            btn.classList.add('active');
        }
    });
    
    // Refresh data
    if (sectionId === 'studentsList') loadStudentsTable();
    if (sectionId === 'attendance') loadAttendanceTable();
    if (sectionId === 'fees') {
        loadFeesTable();
        updateFeesStudentSelect();
    }
    if (sectionId === 'home') updateDashboard();
}

// Add Student
function addStudent() {
    const name = document.getElementById('studentName').value;
    const fatherName = document.getElementById('fatherName').value;
    const studentClass = document.getElementById('studentClass').value;
    const phone = document.getElementById('phoneNumber').value;
    const address = document.getElementById('address').value;
    const admissionDate = document.getElementById('admissionDate').value;
    const monthlyFees = document.getElementById('monthlyFees').value;
    const admissionFees = document.getElementById('admissionFees').value;
    
    if (!name || !fatherName || !studentClass || !phone || !monthlyFees) {
        alert('Please fill all required fields!');
        return;
    }
    
    const student = {
        id: Date.now(),
        name,
        fatherName,
        class: studentClass,
        phone,
        address,
        admissionDate,
        monthlyFees: parseFloat(monthlyFees),
        admissionFees: parseFloat(admissionFees) || 0,
        totalFeesPaid: parseFloat(admissionFees) || 0
    };
    
    students.push(student);
    localStorage.setItem('students', JSON.stringify(students));
    
    // Clear form
    document.getElementById('studentName').value = '';
    document.getElementById('fatherName').value = '';
    document.getElementById('studentClass').value = '';
    document.getElementById('phoneNumber').value = '';
    document.getElementById('address').value = '';
    document.getElementById('monthlyFees').value = '';
    document.getElementById('admissionFees').value = '';
    
    alert('Student added successfully!');
    updateDashboard();
}

// Load Students Table
function loadStudentsTable() {
    const tbody = document.getElementById('studentsTableBody');
    tbody.innerHTML = '';
    
    students.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.id}</td>
            <td>${student.name}</td>
            <td>${student.fatherName}</td>
            <td>Class ${student.class}</td>
            <td>${student.phone}</td>
            <td>Rs. ${student.monthlyFees}</td>
            <td>Rs. ${student.admissionFees}</td>
            <td>${student.admissionDate}</td>
            <td>
                <button class="action-btn view-btn" onclick="viewStudent(${student.id})">View</button>
                <button class="action-btn delete-btn" onclick="deleteStudent(${student.id})">Delete</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// View Student
function viewStudent(id) {
    const student = students.find(s => s.id === id);
    if (student) {
        const totalFeesPaid = fees
            .filter(f => f.studentId === id)
            .reduce((sum, f) => sum + f.amount, 0) + student.admissionFees;
        
        alert(`
Student Details:

Name: ${student.name}
Father Name: ${student.fatherName}
Class: ${student.class}
Phone: ${student.phone}
Address: ${student.address}
Monthly Fees: Rs. ${student.monthlyFees}
Admission Fees: Rs. ${student.admissionFees}
Total Fees Paid: Rs. ${totalFeesPaid}
        `);
    }
}

// Delete Student
function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this student?')) {
        students = students.filter(s => s.id !== id);
        localStorage.setItem('students', JSON.stringify(students));
        loadStudentsTable();
        updateDashboard();
        alert('Student deleted successfully!');
    }
}

// Load Attendance Table
function loadAttendanceTable() {
    const tbody = document.getElementById('attendanceTableBody');
    const date = document.getElementById('attendanceDate').value;
    tbody.innerHTML = '';
    
    students.forEach(student => {
        const status = getAttendanceStatus(student.id, date);
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.id}</td>
            <td>${student.name}</td>
            <td>Class ${student.class}</td>
            <td class="status-${status}">${status.toUpperCase()}</td>
            <td>
                <button class="attendance-btn btn-present" onclick="markAttendance(${student.id}, 'present')">Present</button>
                <button class="attendance-btn btn-absent" onclick="markAttendance(${student.id}, 'absent')">Absent</button>
                <button class="attendance-btn btn-leave" onclick="markAttendance(${student.id}, 'leave')">Leave</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Get Attendance Status
function getAttendanceStatus(studentId, date) {
    const key = `${date}_${studentId}`;
    return attendance[key] || 'not-marked';
}

// Mark Attendance
function markAttendance(studentId, status) {
    const date = document.getElementById('attendanceDate').value;
    const key = `${date}_${studentId}`;
    attendance[key] = status;
    localStorage.setItem('attendance', JSON.stringify(attendance));
    loadAttendanceTable();
}

// Mark All Present
function markAllPresent() {
    const date = document.getElementById('attendanceDate').value;
    students.forEach(student => {
        const key = `${date}_${student.id}`;
        attendance[key] = 'present';
    });
    localStorage.setItem('attendance', JSON.stringify(attendance));
    loadAttendanceTable();
}

// Mark All Absent
function markAllAbsent() {
    const date = document.getElementById('attendanceDate').value;
    students.forEach(student => {
        const key = `${date}_${student.id}`;
        attendance[key] = 'absent';
    });
    localStorage.setItem('attendance', JSON.stringify(attendance));
    loadAttendanceTable();
}

// Save Attendance
function saveAttendance() {
    alert('Attendance saved successfully!');
    updateDashboard();
}

// Update Fees Student Select
function updateFeesStudentSelect() {
    const select = document.getElementById('feesStudentSelect');
    select.innerHTML = '<option value="">Select Student</option>';
    
    students.forEach(student => {
        const option = document.createElement('option');
        option.value = student.id;
        option.textContent = `${student.name} (Class ${student.class})`;
        select.appendChild(option);
    });
}

// Add Fees
function addFees() {
    const studentId = document.getElementById('feesStudentSelect').value;
    const month = document.getElementById('feesMonth').value;
    const year = document.getElementById('feesYear').value;
    const amount = document.getElementById('feesAmount').value;
    const date = document.getElementById('paymentDate').value;
    
    if (!studentId || !amount) {
        alert('Please select student and enter amount!');
        return;
    }
    
    const student = students.find(s => s.id === parseInt(studentId));
    
    const feeRecord = {
        id: Date.now(),
        studentId: parseInt(studentId),
        studentName: student.name,
        month,
        year: parseInt(year),
        amount: parseFloat(amount),
        date
    };
    
    fees.push(feeRecord);
    localStorage.setItem('fees', JSON.stringify(fees));
    
    document.getElementById('feesAmount').value = '';
    
    alert('Fees added successfully!');
    loadFeesTable();
    updateDashboard();
}

// Load Fees Table
function loadFeesTable() {
    const tbody = document.getElementById('feesTableBody');
    tbody.innerHTML = '';
    
    // Sort by date (newest first)
    const sortedFees = [...fees].sort((a, b) => b.id - a.id);
    
    sortedFees.forEach(fee => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${fee.studentName}</td>
            <td>${fee.month}</td>
            <td>${fee.year}</td>
            <td>Rs. ${fee.amount}</td>
            <td>${fee.date}</td>
        `;
        tbody.appendChild(row);
    });
}

// Search Student
function searchStudent() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const resultsDiv = document.getElementById('searchResults');
    resultsDiv.innerHTML = '';
    
    if (!query) {
        alert('Please enter search term!');
        return;
    }
    
    const results = students.filter(student => 
        student.name.toLowerCase().includes(query) ||
        student.class.toString().includes(query) ||
        student.phone.includes(query) ||
        student.fatherName.toLowerCase().includes(query)
    );
    
    if (results.length === 0) {
        resultsDiv.innerHTML = '<p style="color: #888; text-align: center;">No students found!</p>';
        return;
    }
    
    results.forEach(student => {
        const totalFeesPaid = fees
            .filter(f => f.studentId === student.id)
            .reduce((sum, f) => sum + f.amount, 0) + student.admissionFees;
        
        const card = document.createElement('div');
        card.className = 'result-card';
        card.innerHTML = `
            <h4>${student.name}</h4>
            <p><strong>Father Name:</strong> ${student.fatherName}</p>
            <p><strong>Class:</strong> ${student.class}</p>
            <p><strong>Phone:</strong> ${student.phone}</p>
            <p><strong>Monthly Fees:</strong> Rs. ${student.monthlyFees}</p>
            <p><strong>Total Fees Paid:</strong> Rs. ${totalFeesPaid}</p>
            <p><strong>Admission Date:</strong> ${student.admissionDate}</p>
        `;
        resultsDiv.appendChild(card);
    });
}

// Update Dashboard Stats
function updateDashboard() {
    const date = new Date().toISOString().split('T')[0];
    
    // Total Students
    document.getElementById('totalStudents').textContent = students.length;
    
    // Present Today
    let presentCount = 0;
    let absentCount = 0;
    let leaveCount = 0;
    
    students.forEach(student => {
        const status = getAttendanceStatus(student.id, date);
        if (status === 'present') presentCount++;
        else if (status === 'absent') absentCount++;
        else if (status === 'leave') leaveCount++;
    });
    
    document.getElementById('presentToday').textContent = presentCount;
    document.getElementById('absentToday').textContent = absentCount;
    document.getElementById('onLeave').textContent = leaveCount;
    
    // Total Fees Collected
    const totalAdmissionFees = students.reduce((sum, s) => sum + s.admissionFees, 0);
    const totalMonthlyFees = fees.reduce((sum, f) => sum + f.amount, 0);
    const totalFeesCollected = totalAdmissionFees + totalMonthlyFees;
    document.getElementById('totalFees').textContent = `Rs. ${totalFeesCollected.toLocaleString()}`;
    
    // Pending Fees (approximate - monthly fees * students - collected)
    const estimatedMonthlyTotal = students.reduce((sum, s) => sum + s.monthlyFees, 0);
    const pendingFees = Math.max(0, estimatedMonthlyTotal - totalMonthlyFees);
    document.getElementById('pendingFees').textContent = `Rs. ${pendingFees.toLocaleString()}`;
}

// ==================== SETTINGS FUNCTIONS ====================

// Change Credentials
function changeCredentials() {
    const currentUsername = document.getElementById('currentUsername').value;
    const currentPassword = document.getElementById('currentPassword').value;
    const newUsername = document.getElementById('newUsername').value;
    const newPassword = document.getElementById('newPassword').value;
    const messageEl = document.getElementById('credentialsMessage');
    
    // Verify current credentials
    if (currentUsername !== credentials.username || currentPassword !== credentials.password) {
        messageEl.textContent = 'Current username or password is incorrect!';
        messageEl.className = 'message-text error';
        return;
    }
    
    // Validate new credentials
    if (!newUsername || !newPassword) {
        messageEl.textContent = 'Please enter new username and password!';
        messageEl.className = 'message-text error';
        return;
    }
    
    // Update credentials
    credentials = { username: newUsername, password: newPassword };
    localStorage.setItem('credentials', JSON.stringify(credentials));
    
    // Clear form
    document.getElementById('currentUsername').value = '';
    document.getElementById('currentPassword').value = '';
    document.getElementById('newUsername').value = '';
    document.getElementById('newPassword').value = '';
    
    messageEl.textContent = 'Credentials updated successfully!';
    messageEl.className = 'message-text success';
    
    setTimeout(() => {
        messageEl.className = 'message-text';
        messageEl.textContent = '';
    }, 3000);
}

// Create Backup
function createBackup() {
    const backupData = {
        credentials: credentials,
        students: students,
        attendance: attendance,
        fees: fees,
        backupDate: new Date().toISOString()
    };
    
    // Convert to base64
    const backupString = btoa(JSON.stringify(backupData));
    
    // Display backup code
    const backupCodeEl = document.getElementById('backupCode');
    backupCodeEl.textContent = backupString;
    backupCodeEl.classList.add('show');
    
    // Also copy to clipboard
    navigator.clipboard.writeText(backupString).then(() => {
        alert('Backup code copied to clipboard! Save this code to restore on another device.');
    }).catch(() => {
        alert('Backup created! Please copy the code shown below.');
    });
}

// Restore Backup
function restoreBackup() {
    const restoreCode = document.getElementById('restoreCode').value.trim();
    const messageEl = document.getElementById('restoreMessage');
    
    if (!restoreCode) {
        messageEl.textContent = 'Please enter backup code!';
        messageEl.className = 'message-text error';
        return;
    }
    
    try {
        // Decode backup
        const backupData = JSON.parse(atob(restoreCode));
        
        // Verify password matches
        if (backupData.credentials.password !== credentials.password) {
            messageEl.textContent = 'Backup password does not match your current password!';
            messageEl.className = 'message-text error';
            return;
        }
        
        // Confirm restore
        if (!confirm('This will replace all current data with backup data. Continue?')) {
            return;
        }
        
        // Restore data
        students = backupData.students || [];
        attendance = backupData.attendance || {};
        fees = backupData.fees || [];
        
        // Save to localStorage
        localStorage.setItem('students', JSON.stringify(students));
        localStorage.setItem('attendance', JSON.stringify(attendance));
        localStorage.setItem('fees', JSON.stringify(fees));
        
        // Clear restore code
        document.getElementById('restoreCode').value = '';
        
        messageEl.textContent = 'Data restored successfully! Please refresh the page.';
        messageEl.className = 'message-text success';
        
        // Refresh all data
        updateDashboard();
        loadStudentsTable();
        loadAttendanceTable();
        loadFeesTable();
        updateFeesStudentSelect();
        
    } catch (error) {
        messageEl.textContent = 'Invalid backup code! Please check and try again.';
        messageEl.className = 'message-text error';
    }
}

// Clear All Data
function clearAllData() {
    if (!confirm('⚠️ WARNING: This will delete ALL data including students, attendance, and fees. This cannot be undone!\n\nAre you sure?')) {
        return;
    }
    
    if (!confirm('Are you absolutely sure? All your data will be permanently deleted!')) {
        return;
    }
    
    // Clear all data
    students = [];
    attendance = {};
    fees = [];
    
    // Save to localStorage
    localStorage.setItem('students', JSON.stringify(students));
    localStorage.setItem('attendance', JSON.stringify(attendance));
    localStorage.setItem('fees', JSON.stringify(fees));
    
    // Refresh
    updateDashboard();
    loadStudentsTable();
    loadAttendanceTable();
    loadFeesTable();
    updateFeesStudentSelect();
    
    alert('All data has been cleared!');
}

// Handle Enter key on login
document.addEventListener('DOMContentLoaded', function() {
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                login();
            }
        });
    }
});
