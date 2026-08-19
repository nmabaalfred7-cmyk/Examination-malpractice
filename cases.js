// Cases Page Functions
let allCases = [];

async function loadCases() {
    try {
        const cases = await apiRequest('/incidents');
        allCases = cases;
        renderCases(cases);
    } catch (error) {
        document.getElementById('content').innerHTML = `
            <p class="error-message">Failed to load cases: ${error.message}</p>
        `;
    }
}

function renderCases(cases) {
    const container = document.getElementById('content');
    const isAdminUser = isAdmin();
    
    container.innerHTML = `
        <div class="flex" style="justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <h2>Suspected Cases</h2>
            <div class="flex">
                <select id="filterStatus" onchange="filterCases()" style="padding: 8px 12px; background: #dc2626; border: 1px solid #dc2626; border-radius: 8px; color: #ffffff;">
                    <option value="all">All Status</option>
                    <option value="Reported">Reported</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Resolved">Resolved</option>
                </select>
                <select id="filterRisk" onchange="filterCases()" style="padding: 8px 12px; background: #dc2626; border: 1px solid #dc2626; border-radius: 8px; color: #ffffff;">
                    <option value="all">All Risk Levels</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                </select>
                <button class="btn btn-primary btn-sm" onclick="exportCases()">📥 Export CSV</button>
                <button class="btn btn-outline btn-sm" onclick="printCases()">🖨️ Print</button>
            </div>
        </div>
        
        ${cases.length > 0 ? `
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Case ID</th>
                            <th>Student</th>
                            <th>Examination</th>
                            <th>Incident</th>
                            <th>Score</th>
                            <th>Risk Level</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${cases.map(c => `
                            <tr>
                                <td><strong>#${c._id.slice(-6)}</strong></td>
                                <td>${c.student?.studentId || 'N/A'}<br><small style="color: var(--text-muted);">${c.student?.name || ''}</small></td>
                                <td>${c.examination?.courseCode || 'N/A'}</td>
                                <td>${c.incidentType}</td>
                                <td>${c.score}</td>
                                <td><span class="${getRiskClass(c.riskLevel)}">${c.riskLevel}</span></td>
                                <td><span class="${getStatusClass(c.status)}">${c.status}</span></td>
                                <td>
                                    <button class="btn btn-primary btn-sm" onclick="viewCase('${c._id}')">View</button>
                                    ${isAdminUser ? `
                                        <button class="btn btn-warning btn-sm" onclick="reviewCase('${c._id}')">Review</button>
                                    ` : ''}
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            <div style="margin-top: 15px; color: var(--text-muted); font-size: 13px;">
                Showing ${cases.length} case(s)
            </div>
        ` : `
            <p class="text-center" style="color: var(--text-muted); padding: 40px 0;">
                No cases reported yet.
            </p>
        `}
    `;
}

function filterCases() {
    const statusFilter = document.getElementById('filterStatus').value;
    const riskFilter = document.getElementById('filterRisk').value;
    
    let filtered = allCases;
    
    if (statusFilter !== 'all') {
        filtered = filtered.filter(c => c.status === statusFilter);
    }
    
    if (riskFilter !== 'all') {
        filtered = filtered.filter(c => c.riskLevel === riskFilter);
    }
    
    renderCases(filtered);
}

async function viewCase(caseId) {
    try {
        const caseData = await apiRequest(`/incidents/${caseId}`);
        showCaseModal(caseData);
    } catch (error) {
        showToast('Failed to load case details: ' + error.message, 'error');
    }
}

function showCaseModal(caseData) {
    let modal = document.getElementById('caseModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'caseModal';
        modal.className = 'modal-overlay';
        document.body.appendChild(modal);
    }
    
    modal.innerHTML = `
        <div class="modal" style="max-width: 700px;">
            <div class="modal-header">
                <h3>Case Details</h3>
                <button class="modal-close" onclick="closeModal('caseModal')">&times;</button>
            </div>
            <div id="caseDetails">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                    <div><strong>Case ID:</strong> #${caseData._id.slice(-6)}</div>
                    <div><strong>Status:</strong> <span class="${getStatusClass(caseData.status)}">${caseData.status}</span></div>
                </div>
                
                <div style="background: rgba(255,255,255,0.03); padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                    <h4 style="color: var(--accent); margin-bottom: 10px;">Student Information</h4>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 14px;">
                        <div><strong>ID:</strong> ${caseData.student?.studentId || 'N/A'}</div>
                        <div><strong>Name:</strong> ${caseData.student?.name || 'N/A'}</div>
                        <div><strong>Programme:</strong> ${caseData.student?.programme || 'N/A'}</div>
                        <div><strong>Level:</strong> ${caseData.student?.level || 'N/A'}</div>
                    </div>
                </div>
                
                <div style="background: rgba(255,255,255,0.03); padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                    <h4 style="color: var(--accent); margin-bottom: 10px;">Examination Information</h4>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 14px;">
                        <div><strong>Course Code:</strong> ${caseData.examination?.courseCode || 'N/A'}</div>
                        <div><strong>Course Title:</strong> ${caseData.examination?.courseTitle || 'N/A'}</div>
                        <div><strong>Date:</strong> ${formatDate(caseData.date)}</div>
                        <div><strong>Venue:</strong> ${caseData.venue}</div>
                    </div>
                </div>
                
                <div style="background: rgba(255,255,255,0.03); padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                    <h4 style="color: var(--accent); margin-bottom: 10px;">Incident Details</h4>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 14px;">
                        <div><strong>Type:</strong> ${caseData.incidentType}</div>
                        <div><strong>Time:</strong> ${caseData.time}</div>
                        <div><strong>Score:</strong> ${caseData.score}</div>
                        <div><strong>Risk Level:</strong> <span class="${getRiskClass(caseData.riskLevel)}">${caseData.riskLevel}</span></div>
                    </div>
                    <div style="margin-top: 10px;">
                        <strong>Description:</strong>
                        <p style="margin-top: 5px; color: var(--text-muted);">${caseData.description}</p>
                    </div>
                </div>
                
                <div style="background: rgba(255,255,255,0.03); padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                    <h4 style="color: var(--accent); margin-bottom: 10px;">Review Information</h4>
                    <div style="font-size: 14px;">
                        <div><strong>Reported by:</strong> ${caseData.invigilator?.fullName || 'N/A'}</div>
                        ${caseData.reviewerComment ? `
                            <div style="margin-top: 8px;">
                                <strong>Reviewer Comment:</strong>
                                <p style="margin-top: 5px; color: var(--text-muted);">${caseData.reviewerComment}</p>
                            </div>
                        ` : ''}
                        ${caseData.reviewedBy ? `
                            <div style="margin-top: 8px;">
                                <strong>Reviewed by:</strong> ${caseData.reviewedBy?.fullName || 'N/A'}
                            </div>
                            <div><strong>Reviewed at:</strong> ${formatDateTime(caseData.reviewedAt)}</div>
                        ` : ''}
                    </div>
                </div>
            </div>
            <div class="flex" style="margin-top: 15px;">
                <button class="btn btn-outline" onclick="closeModal('caseModal')">Close</button>
                <button class="btn btn-primary" onclick="window.print()">🖨️ Print</button>
                ${isAdmin() ? `<button class="btn btn-warning" onclick="reviewCase('${caseData._id}')">Review Case</button>` : ''}
            </div>
        </div>
    `;
    
    openModal('caseModal');
}

function exportCases() {
    const exportData = allCases.map(c => ({
        'Case ID': c._id.slice(-6),
        'Student ID': c.student?.studentId || 'N/A',
        'Student Name': c.student?.name || 'N/A',
        'Course Code': c.examination?.courseCode || 'N/A',
        'Incident Type': c.incidentType,
        'Score': c.score,
        'Risk Level': c.riskLevel,
        'Status': c.status,
        'Date': formatDate(c.date),
        'Time': c.time,
        'Venue': c.venue
    }));
    exportToCSV(exportData, 'suspected_cases');
}

function printCases() {
    const printContent = document.querySelector('.table-container');
    if (printContent) {
        const originalTitle = document.title;
        document.title = 'Suspected Cases Report';
        printElement('content');
        document.title = originalTitle;
    }
}