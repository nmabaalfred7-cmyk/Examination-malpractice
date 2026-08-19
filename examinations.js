// Examination Management Functions
async function loadExaminations() {
    try {
        const examinations = await apiRequest('/examinations');
        const container = document.getElementById('content');
        const isAdminUser = isAdmin();
        
        container.innerHTML = `
            <div class="flex" style="justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2>${isAdminUser ? 'Examination Management' : 'My Assigned Examinations'}</h2>
                ${isAdminUser ? '<button class="btn btn-primary" onclick="showAddExamModal()">+ Add Examination</button>' : ''}
            </div>
            
            ${examinations.length > 0 ? `
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Course Code</th>
                                <th>Course Title</th>
                                <th>Faculty</th>
                                <th>Date</th>
                                <th>Time</th>
                                <th>Venue</th>
                                ${isAdminUser ? '<th>Assigned Invigilators</th>' : ''}
                                ${isAdminUser ? '<th>Actions</th>' : ''}
                            </tr>
                        </thead>
                        <tbody>
                            ${examinations.map(e => `
                                <tr>
                                    <td><strong>${e.courseCode}</strong></td>
                                    <td>${e.courseTitle}</td>
                                    <td>${e.faculty}</td>
                                    <td>${formatDate(e.date)}</td>
                                    <td>${e.time}</td>
                                    <td>${e.venue}</td>
                                    ${isAdminUser ? `
                                        <td>
                                            ${e.assignedInvigilators?.map(i => 
                                                `<span style="background: rgba(74, 154, 224, 0.1); padding: 2px 10px; border-radius: 4px; margin: 2px; display: inline-block; font-size: 12px;">${i.fullName}</span>`
                                            ).join('') || 'N/A'}
                                        </td>
                                        <td>
                                            <button class="btn btn-danger btn-sm" onclick="deleteExamination('${e._id}')">Delete</button>
                                        </td>
                                    ` : ''}
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            ` : `
                <p class="text-center" style="color: var(--text-muted); padding: 40px 0;">
                    ${isAdminUser ? 'No examinations scheduled yet.' : 'You have no assigned examinations.'}
                </p>
            `}
        `;
    } catch (error) {
        document.getElementById('content').innerHTML = `
            <p class="error-message">Failed to load examinations: ${error.message}</p>
        `;
    }
}

// This function is ONLY for admins - check at the very start
async function showAddExamModal() {
    // IMMEDIATE CHECK - If not admin, show error and return
    if (!isAdmin()) {
        showToast('Access denied. Only administrators can add examinations.', 'error');
        return;
    }
    
    try {
        // Fetch invigilators for dropdown
        const invigilators = await apiRequest('/examinations/invigilators');
        
        let modal = document.getElementById('examModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'examModal';
            modal.className = 'modal-overlay';
            document.body.appendChild(modal);
        }
        
        modal.innerHTML = `
            <div class="modal" style="max-width: 600px;">
                <div class="modal-header">
                    <h3>Add New Examination</h3>
                    <button class="modal-close" onclick="closeModal('examModal')">&times;</button>
                </div>
                <form id="addExamForm">
                    <div class="form-group">
                        <label for="courseCode">Course Code *</label>
                        <input type="text" id="courseCode" placeholder="e.g., CSC401" required>
                    </div>
                    <div class="form-group">
                        <label for="courseTitle">Course Title *</label>
                        <input type="text" id="courseTitle" placeholder="e.g., Software Engineering" required>
                    </div>
                    <div class="form-group">
                        <label for="faculty">Faculty *</label>
                        <input type="text" id="faculty" placeholder="e.g., Faculty of Science and Technology" required>
                    </div>
                    <div class="form-group">
                        <label for="examDate">Examination Date *</label>
                        <input type="date" id="examDate" required>
                    </div>
                    <div class="form-group">
                        <label for="examTime">Examination Time *</label>
                        <input type="text" id="examTime" placeholder="e.g., 09:00 - 12:00" required>
                    </div>
                    <div class="form-group">
                        <label for="examVenue">Examination Venue *</label>
                        <input type="text" id="examVenue" placeholder="e.g., LT 201" required>
                    </div>
                    <div class="form-group">
                        <label for="assignedInvigilators">Assigned Invigilators *</label>
                        <select id="assignedInvigilators" multiple required style="min-height: 100px;">
                            ${invigilators.map(i => `
                                <option value="${i._id}">${i.fullName} (${i.username})</option>
                            `).join('')}
                        </select>
                        <small style="color: var(--text-muted);">Hold Ctrl (Windows) or Cmd (Mac) to select multiple invigilators</small>
                    </div>
                    <button type="submit" class="btn btn-primary btn-block">Add Examination</button>
                </form>
                <div id="examFormMessage"></div>
            </div>
        `;
        
        document.getElementById('addExamForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await addExamination();
        });
        
        openModal('examModal');
    } catch (error) {
        // Don't show the error if it's an access denied error (we already handled it)
        if (error.message !== 'Access denied. Admin only.') {
            showToast('Failed to load invigilators: ' + error.message, 'error');
        }
    }
}

async function addExamination() {
    // Double check - Only admins can add examinations
    if (!isAdmin()) {
        showToast('Access denied. Only administrators can add examinations.', 'error');
        return;
    }
    
    const courseCode = document.getElementById('courseCode').value.trim();
    const courseTitle = document.getElementById('courseTitle').value.trim();
    const faculty = document.getElementById('faculty').value.trim();
    const date = document.getElementById('examDate').value;
    const time = document.getElementById('examTime').value.trim();
    const venue = document.getElementById('examVenue').value.trim();
    const assignedInvigilatorsSelect = document.getElementById('assignedInvigilators');
    const assignedInvigilators = Array.from(assignedInvigilatorsSelect.selectedOptions).map(option => option.value);
    const messageEl = document.getElementById('examFormMessage');
    
    messageEl.innerHTML = '';
    
    if (!courseCode || !courseTitle || !faculty || !date || !time || !venue || assignedInvigilators.length === 0) {
        messageEl.innerHTML = '<p class="error-message">All fields are required. Please select at least one invigilator.</p>';
        return;
    }
    
    try {
        await apiRequest('/examinations', {
            method: 'POST',
            body: JSON.stringify({ 
                courseCode, 
                courseTitle, 
                faculty, 
                date, 
                time, 
                venue, 
                assignedInvigilators 
            })
        });
        
        messageEl.innerHTML = '<p class="success-message">✅ Examination added successfully!</p>';
        document.getElementById('addExamForm').reset();
        
        setTimeout(() => {
            closeModal('examModal');
            loadExaminations();
            showToast('Examination added successfully');
        }, 1500);
    } catch (error) {
        messageEl.innerHTML = `<p class="error-message">${error.message}</p>`;
    }
}

async function deleteExamination(id) {
    // Only admins can delete examinations
    if (!isAdmin()) {
        showToast('Access denied. Only administrators can delete examinations.', 'error');
        return;
    }
    
    if (!confirm('Are you sure you want to delete this examination?')) return;
    
    try {
        await apiRequest(`/examinations/${id}`, {
            method: 'DELETE'
        });
        showToast('Examination deleted successfully');
        loadExaminations();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// Make functions available globally
window.showAddExamModal = showAddExamModal;
window.addExamination = addExamination;
window.deleteExamination = deleteExamination;
window.loadExaminations = loadExaminations;