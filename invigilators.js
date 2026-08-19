// Invigilator Management Functions
async function loadInvigilators() {
    try {
        const invigilators = await apiRequest('/auth/users/invigilators');
        const container = document.getElementById('content');
        
        container.innerHTML = `
            <div class="flex" style="justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2>Invigilator Management</h2>
                <button class="btn btn-primary" onclick="showAddInvigilatorModal()">+ Add Invigilator</button>
            </div>
            
            ${invigilators.length > 0 ? `
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Username</th>
                                <th>Full Name</th>
                                <th>Role</th>
                                <th>Created At</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${invigilators.map(i => `
                                <tr>
                                    <td><strong>${i.username}</strong></td>
                                    <td>${i.fullName}</td>
                                    <td><span class="risk-medium" style="padding: 2px 10px;">${i.role}</span></td>
                                    <td>${formatDateTime(i.createdAt)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            ` : `
                <p class="text-center" style="color: var(--text-muted); padding: 40px 0;">
                    No invigilators added yet. Click "Add Invigilator" to get started.
                </p>
            `}
        `;
    } catch (error) {
        document.getElementById('content').innerHTML = `
            <p class="error-message">Failed to load invigilators: ${error.message}</p>
        `;
    }
}

function showAddInvigilatorModal() {
    let modal = document.getElementById('invigilatorModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'invigilatorModal';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal" style="max-width: 500px;">
                <div class="modal-header">
                    <h3>Add New Invigilator</h3>
                    <button class="modal-close" onclick="closeModal('invigilatorModal')">&times;</button>
                </div>
                <form id="addInvigilatorForm">
                    <div class="form-group">
                        <label for="invigilatorUsername">Username *</label>
                        <input type="text" id="invigilatorUsername" placeholder="e.g., invigilator3" required>
                    </div>
                    <div class="form-group">
                        <label for="invigilatorFullName">Full Name *</label>
                        <input type="text" id="invigilatorFullName" placeholder="e.g., John Doe" required>
                    </div>
                    <div class="form-group">
                        <label for="invigilatorPassword">Password *</label>
                        <input type="text" id="invigilatorPassword" placeholder="Set password for invigilator" required>
                    </div>
                    <button type="submit" class="btn btn-primary btn-block">Create Invigilator</button>
                </form>
                <div id="invigilatorFormMessage"></div>
            </div>
        `;
        document.body.appendChild(modal);
        
        document.getElementById('addInvigilatorForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await addInvigilator();
        });
    }
    
    openModal('invigilatorModal');
}

async function addInvigilator() {
    const username = document.getElementById('invigilatorUsername').value.trim();
    const fullName = document.getElementById('invigilatorFullName').value.trim();
    const password = document.getElementById('invigilatorPassword').value;
    const messageEl = document.getElementById('invigilatorFormMessage');
    
    messageEl.innerHTML = '';
    
    if (!username || !fullName || !password) {
        messageEl.innerHTML = '<p class="error-message">All fields are required</p>';
        return;
    }
    
    try {
        await apiRequest('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ username, fullName, password })
        });
        
        messageEl.innerHTML = '<p class="success-message">Invigilator created successfully!</p>';
        document.getElementById('addInvigilatorForm').reset();
        
        setTimeout(() => {
            closeModal('invigilatorModal');
            loadInvigilators();
        }, 1500);
    } catch (error) {
        messageEl.innerHTML = `<p class="error-message">${error.message}</p>`;
    }
}

window.loadInvigilators = loadInvigilators;
window.showAddInvigilatorModal = showAddInvigilatorModal;
window.addInvigilator = addInvigilator;
