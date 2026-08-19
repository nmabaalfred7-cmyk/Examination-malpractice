// Student Management Functions
async function loadStudents() {
    try {
        const students = await apiRequest('/students');
        const container = document.getElementById('content');
        
        container.innerHTML = `
            <div class="flex" style="justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2>Student Management</h2>
                <button class="btn btn-primary" onclick="showAddStudentModal()">+ Add Student</button>
            </div>
            
            ${students.length > 0 ? `
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Student ID</th>
                                <th>Name</th>
                                <th>Programme</th>
                                <th>Level</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${students.map(s => `
                                <tr>
                                    <td><strong>${s.studentId}</strong></td>
                                    <td>${s.name}</td>
                                    <td>${s.programme}</td>
                                    <td>${s.level}</td>
                                    <td>
                                        <button class="btn btn-danger btn-sm" onclick="deleteStudent('${s._id}')">Delete</button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            ` : `
                <p class="text-center" style="color: var(--text-muted); padding: 40px 0;">
                    No students registered yet. Click "Add Student" to get started.
                </p>
            `}
        `;
    } catch (error) {
        document.getElementById('content').innerHTML = `
            <p class="error-message">Failed to load students: ${error.message}</p>
        `;
    }
}

function showAddStudentModal() {
    // Create modal if it doesn't exist
    let modal = document.getElementById('studentModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'studentModal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal">
                <div class="modal-header">
                    <h3>Add New Student</h3>
                    <button class="modal-close" onclick="closeModal('studentModal')">&times;</button>
                </div>
                <form id="addStudentForm">
                    <div class="form-group">
                        <label for="studentId">Student ID</label>
                        <input type="text" id="studentId" placeholder="e.g., UDS001" required>
                    </div>
                    <div class="form-group">
                        <label for="studentName">Full Name</label>
                        <input type="text" id="studentName" placeholder="e.g., Ama Mensah" required>
                    </div>
                    <div class="form-group">
                        <label for="studentProgramme">Programme</label>
                        <input type="text" id="studentProgramme" placeholder="e.g., BSc Computer Science" required>
                    </div>
                    <div class="form-group">
                        <label for="studentLevel">Level</label>
                        <select id="studentLevel" required>
                            <option value="">Select Level</option>
                            <option value="Level 100">Level 100</option>
                            <option value="Level 200">Level 200</option>
                            <option value="Level 300">Level 300</option>
                            <option value="Level 400">Level 400</option>
                        </select>
                    </div>
                    <button type="submit" class="btn btn-primary btn-block">Add Student</button>
                </form>
                <div id="studentFormMessage"></div>
            </div>
        `;
        document.body.appendChild(modal);
        
        document.getElementById('addStudentForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await addStudent();
        });
    }
    
    openModal('studentModal');
}

async function addStudent() {
    const studentId = document.getElementById('studentId').value.trim();
    const name = document.getElementById('studentName').value.trim();
    const programme = document.getElementById('studentProgramme').value.trim();
    const level = document.getElementById('studentLevel').value;
    const messageEl = document.getElementById('studentFormMessage');
    
    messageEl.innerHTML = '';
    
    if (!studentId || !name || !programme || !level) {
        messageEl.innerHTML = '<p class="error-message">All fields are required</p>';
        return;
    }
    
    try {
        await apiRequest('/students', {
            method: 'POST',
            body: JSON.stringify({ studentId, name, programme, level })
        });
        
        messageEl.innerHTML = '<p class="success-message">Student added successfully!</p>';
        document.getElementById('addStudentForm').reset();
        
        setTimeout(() => {
            closeModal('studentModal');
            loadStudents();
        }, 1500);
    } catch (error) {
        messageEl.innerHTML = `<p class="error-message">${error.message}</p>`;
    }
}

async function deleteStudent(id) {
    if (!confirm('Are you sure you want to delete this student?')) return;
    
    try {
        await apiRequest(`/students/${id}`, {
            method: 'DELETE'
        });
        showToast('Student deleted successfully');
        loadStudents();
    } catch (error) {
        showToast(error.message, 'error');
    }
}