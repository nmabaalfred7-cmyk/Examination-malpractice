// Case Review Functions
async function reviewCase(caseId) {
    try {
        const caseData = await apiRequest(`/incidents/${caseId}`);
        showReviewModal(caseData);
    } catch (error) {
        showToast('Failed to load case for review: ' + error.message, 'error');
    }
}

function showReviewModal(caseData) {
    let modal = document.getElementById('reviewModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'reviewModal';
        modal.className = 'modal-overlay';
        document.body.appendChild(modal);
    }
    
    modal.innerHTML = `
        <div class="modal" style="max-width: 600px;">
            <div class="modal-header">
                <h3>Review Case</h3>
                <button class="modal-close" onclick="closeModal('reviewModal')">&times;</button>
            </div>
            <form id="reviewForm">
                <div style="background: rgba(255,255,255,0.03); padding: 15px; border-radius: 8px; margin-bottom: 15px;">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 14px;">
                        <div><strong>Case ID:</strong> #${caseData._id.slice(-6)}</div>
                        <div><strong>Student:</strong> ${caseData.student?.name || 'N/A'}</div>
                        <div><strong>Incident:</strong> ${caseData.incidentType}</div>
                        <div><strong>Score:</strong> ${caseData.score}</div>
                        <div><strong>Risk Level:</strong> <span class="${getRiskClass(caseData.riskLevel)}">${caseData.riskLevel}</span></div>
                        <div><strong>Current Status:</strong> <span class="${getStatusClass(caseData.status)}">${caseData.status}</span></div>
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="reviewStatus">Update Status *</label>
                    <select id="reviewStatus" required>
                        <option value="Reported" ${caseData.status === 'Reported' ? 'selected' : ''}>Reported</option>
                        <option value="Under Review" ${caseData.status === 'Under Review' ? 'selected' : ''}>Under Review</option>
                        <option value="Resolved" ${caseData.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label for="reviewComment">Reviewer Comment</label>
                    <textarea id="reviewComment" placeholder="Add your review comments here..." rows="4">${caseData.reviewerComment || ''}</textarea>
                </div>
                
                <div style="background: rgba(255, 152, 0, 0.1); padding: 12px; border-radius: 8px; margin-bottom: 15px; border: 1px solid rgba(255, 152, 0, 0.2);">
                    <p style="font-size: 13px; color: var(--text-muted); margin: 0;">
                        <strong>⚠️ Note:</strong> Changing the status to "Resolved" will mark this case as completed and 
                        will record your review in the audit log.
                    </p>
                </div>
                
                <div class="flex" style="gap: 10px;">
                    <button type="submit" class="btn btn-primary">Update Case</button>
                    <button type="button" class="btn btn-outline" onclick="closeModal('reviewModal')">Cancel</button>
                </div>
            </form>
            <div id="reviewMessage"></div>
        </div>
    `;
    
    document.getElementById('reviewForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await updateCaseStatus(caseData._id);
    });
    
    openModal('reviewModal');
}

async function updateCaseStatus(caseId) {
    const status = document.getElementById('reviewStatus').value;
    const comment = document.getElementById('reviewComment').value.trim();
    const messageEl = document.getElementById('reviewMessage');
    
    messageEl.innerHTML = '';
    
    try {
        await apiRequest(`/incidents/${caseId}`, {
            method: 'PUT',
            body: JSON.stringify({ 
                status, 
                reviewerComment: comment 
            })
        });
        
        messageEl.innerHTML = `
            <p class="success-message">✅ Case status updated successfully!</p>
        `;
        
        setTimeout(() => {
            closeModal('reviewModal');
            loadCases();
            showToast('Case updated successfully');
        }, 1500);
    } catch (error) {
        messageEl.innerHTML = `<p class="error-message">${error.message}</p>`;
    }
}