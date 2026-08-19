// Report Malpractice Functions
async function loadReportPage() {
    try {
        // Only invigilators can access this page
        if (!isInvigilator()) {
            showAccessDenied('This feature is only available to Invigilators.');
            return;
        }
        
        const [students, examinations] = await Promise.all([
            apiRequest('/students'),
            apiRequest('/examinations')
        ]);
        
        const container = document.getElementById('content');
        const user = getUser();
        
        container.innerHTML = `
            <h2 class="mb-20">Report Examination Malpractice</h2>
            
            <div style="background: rgba(255, 152, 0, 0.1); padding: 15px; border-radius: 8px; margin-bottom: 20px; border: 1px solid rgba(255, 152, 0, 0.2);">
                <p style="color: var(--text-muted); font-size: 14px;">
                    <strong>ℹ️ Information:</strong> As an invigilator, you can only report malpractice for examinations assigned to you.
                    ${examinations.length === 0 ? ' You have no assigned examinations.' : ''}
                </p>
            </div>
            
            <form id="reportForm" style="max-width: 700px;">
                <div class="form-group">
                    <label for="reportStudent">Student *</label>
                    <select id="reportStudent" required>
                        <option value="">Select Student</option>
                        ${students.map(s => `
                            <option value="${s._id}">${s.studentId} - ${s.name}</option>
                        `).join('')}
                    </select>
                </div>
                
                <div class="form-group">
                    <label for="reportExam">Examination *</label>
                    <select id="reportExam" required>
                        <option value="">Select Examination</option>
                        ${examinations.map(e => `
                            <option value="${e._id}">${e.courseCode} - ${e.courseTitle} (${formatDate(e.date)})</option>
                        `).join('')}
                    </select>
                </div>
                
                <div class="form-group">
                    <label for="reportIncidentType">Incident Type *</label>
                    <select id="reportIncidentType" required>
                        <option value="">Select Incident Type</option>
                        <option value="Unauthorized Notes/Materials">Unauthorized Notes/Materials</option>
                        <option value="Writing on Body">Writing on Body</option>
                        <option value="Communication/Collusion">Communication/Collusion</option>
                        <option value="Copying">Copying</option>
                        <option value="Unusual Answer Similarity">Unusual Answer Similarity</option>
                        <option value="Suspicious Performance">Suspicious Performance</option>
                        <option value="Handwriting Inconsistency">Handwriting Inconsistency</option>
                        <option value="Identity/Examination Irregularity">Identity/Examination Irregularity</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label for="reportDescription">Description *</label>
                    <textarea id="reportDescription" placeholder="Describe the incident in detail..." required></textarea>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                    <div class="form-group">
                        <label for="reportDate">Date *</label>
                        <input type="date" id="reportDate" required>
                    </div>
                    <div class="form-group">
                        <label for="reportTime">Time *</label>
                        <input type="time" id="reportTime" required>
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="reportVenue">Venue *</label>
                    <input type="text" id="reportVenue" placeholder="e.g., LT 201" required>
                </div>
                
                <div style="background: rgba(74, 154, 224, 0.1); padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                    <p style="font-size: 13px; color: var(--text-muted);">
                        <strong>📊 Scoring System:</strong> The system will automatically calculate the risk score based on the incident type.
                        Scores range from 0-100 and are classified as Low, Medium, High, or Critical.
                    </p>
                </div>
                
                <button type="submit" class="btn btn-primary btn-block">Submit Report</button>
            </form>
            <div id="reportMessage"></div>
        `;
        
        // Set default date to today
        document.getElementById('reportDate').value = new Date().toISOString().split('T')[0];
        
        // Form submission
        document.getElementById('reportForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            await submitReport();
        });
        
        // Show score preview when incident type changes
        document.getElementById('reportIncidentType').addEventListener('change', function() {
            const score = getIncidentScore(this.value);
            const riskLevel = getRiskLevel(score);
            let preview = document.getElementById('scorePreview');
            if (!preview) {
                preview = document.createElement('div');
                preview.id = 'scorePreview';
                preview.style.cssText = `
                    background: rgba(74, 154, 224, 0.1);
                    padding: 10px 15px;
                    border-radius: 8px;
                    margin-top: 5px;
                    font-size: 14px;
                `;
                this.parentNode.appendChild(preview);
            }
            if (this.value) {
                preview.innerHTML = `
                    <strong>Score:</strong> ${score} | 
                    <strong>Risk Level:</strong> <span class="${getRiskClass(riskLevel)}">${riskLevel}</span>
                `;
                preview.style.display = 'block';
            } else {
                preview.style.display = 'none';
            }
        });
    } catch (error) {
        document.getElementById('content').innerHTML = `
            <p class="error-message">Failed to load report page: ${error.message}</p>
        `;
    }
}

async function submitReport() {
    const studentId = document.getElementById('reportStudent').value;
    const examinationId = document.getElementById('reportExam').value;
    const incidentType = document.getElementById('reportIncidentType').value;
    const description = document.getElementById('reportDescription').value.trim();
    const date = document.getElementById('reportDate').value;
    const time = document.getElementById('reportTime').value;
    const venue = document.getElementById('reportVenue').value.trim();
    const messageEl = document.getElementById('reportMessage');
    
    messageEl.innerHTML = '';
    
    if (!studentId || !examinationId || !incidentType || !description || !date || !time || !venue) {
        messageEl.innerHTML = '<p class="error-message">All fields are required</p>';
        return;
    }
    
    try {
        const result = await apiRequest('/incidents', {
            method: 'POST',
            body: JSON.stringify({
                studentId,
                examinationId,
                incidentType,
                description,
                date,
                time,
                venue
            })
        });
        
        messageEl.innerHTML = `
            <div style="background: rgba(76, 175, 80, 0.1); padding: 15px; border-radius: 8px; border: 1px solid rgba(76, 175, 80, 0.2);">
                <p class="success-message" style="margin: 0;">✅ Report submitted successfully!</p>
                <div style="margin-top: 10px; font-size: 14px;">
                    <p><strong>Incident:</strong> ${result.incidentType}</p>
                    <p><strong>Score:</strong> ${result.score} | <strong>Risk Level:</strong> 
                        <span class="${getRiskClass(result.riskLevel)}">${result.riskLevel}</span>
                    </p>
                    <p><strong>Case ID:</strong> #${result._id.slice(-6)}</p>
                    <p style="color: var(--text-muted); font-size: 13px; margin-top: 5px;">
                        Status: <span class="${getStatusClass(result.status)}">${result.status}</span>
                    </p>
                </div>
            </div>
        `;
        
        document.getElementById('reportForm').reset();
        document.getElementById('reportDate').value = new Date().toISOString().split('T')[0];
        
        setTimeout(() => {
            showToast('Report submitted successfully!');
            loadReportPage();
        }, 2000);
    } catch (error) {
        messageEl.innerHTML = `<p class="error-message">${error.message}</p>`;
    }
}

// Make functions global
window.loadReportPage = loadReportPage;
window.submitReport = submitReport;