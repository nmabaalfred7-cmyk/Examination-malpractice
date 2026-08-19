async function loadDashboard() {
    try {
        showLoading();
        
        const stats = await apiRequest('/incidents/stats/dashboard');
        const user = getUser();
        
        const container = document.getElementById('content');
        container.innerHTML = `
            <h2 class="mb-20">${user.role === 'Admin' ? 'Administrator' : 'Invigilator'} Dashboard</h2>
            
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon">👨‍🎓</div>
                    <div class="stat-number">${stats.totalStudents || 0}</div>
                    <div class="stat-label">Total Students</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">📝</div>
                    <div class="stat-number">${stats.totalExaminations || 0}</div>
                    <div class="stat-label">${user.role === 'Admin' ? 'Total Examinations' : 'My Assigned Exams'}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">🚨</div>
                    <div class="stat-number">${stats.totalIncidents || 0}</div>
                    <div class="stat-label">${user.role === 'Admin' ? 'Total Incidents' : 'My Reports'}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">⚠️</div>
                    <div class="stat-number">${stats.totalSuspectedCases || 0}</div>
                    <div class="stat-label">Active Suspected Cases</div>
                </div>
            </div>
            
            ${stats.riskLevels && stats.riskLevels.length > 0 ? `
                <div class="stats-grid" style="grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));">
                    ${stats.riskLevels.map(r => `
                        <div class="stat-card">
                            <div class="stat-label">${r._id} Risk</div>
                            <div class="stat-number" style="font-size: 20px;">${r.count}</div>
                            <span class="${getRiskClass(r._id)}">${r._id}</span>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
            
            <h3 class="mt-20">Recent Cases</h3>
            ${stats.recentCases && stats.recentCases.length > 0 ? `
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Student</th>
                                <th>Examination</th>
                                <th>Incident</th>
                                <th>Score</th>
                                <th>Risk</th>
                                <th>Status</th>
                                ${user.role === 'Admin' ? '<th>Reported By</th>' : ''}
                            </tr>
                        </thead>
                        <tbody>
                            ${stats.recentCases.map(c => `
                                <tr>
                                    <td>${c.student?.studentId || 'N/A'}</td>
                                    <td>${c.examination?.courseCode || 'N/A'}</td>
                                    <td>${c.incidentType}</td>
                                    <td>${c.score}</td>
                                    <td><span class="${getRiskClass(c.riskLevel)}">${c.riskLevel}</span></td>
                                    <td><span class="${getStatusClass(c.status)}">${c.status}</span></td>
                                    ${user.role === 'Admin' ? `<td>${c.invigilator?.fullName || 'N/A'}</td>` : ''}
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            ` : `
                <p class="text-center" style="color: var(--text-muted); padding: 40px 0;">
                    No recent cases reported
                </p>
            `}
        `;
    } catch (error) {
        document.getElementById('content').innerHTML = `
            <p class="error-message">Failed to load dashboard: ${error.message}</p>
        `;
    }
}