// Audit Log Functions

// Store audit logs for export
let allAuditLogs = [];

async function loadAuditLog() {
    try {
        const logs = await apiRequest('/audit');
        allAuditLogs = logs;
        
        const container = document.getElementById('content');
        
        container.innerHTML = `
            <div class="flex" style="justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2>Audit Log</h2>
                <div class="flex">
                    <button class="btn btn-primary btn-sm" onclick="exportAuditLog()">📥 Export CSV</button>
                    <button class="btn btn-outline btn-sm" onclick="refreshAuditLog()">🔄 Refresh</button>
                </div>
            </div>
            
            <div style="background: rgba(255,255,255,0.03); padding: 10px 15px; border-radius: 8px; margin-bottom: 15px;">
                <p style="font-size: 13px; color: var(--text-muted);">
                    <strong>Total Entries:</strong> ${logs.length} | 
                    <strong>Last Updated:</strong> ${formatDateTime(new Date())}
                </p>
            </div>
            
            ${logs.length > 0 ? `
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Timestamp</th>
                                <th>User</th>
                                <th>Role</th>
                                <th>Action</th>
                                <th>Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${logs.map(log => `
                                <tr>
                                    <td style="font-size: 12px; white-space: nowrap;">${formatDateTime(log.timestamp)}</td>
                                    <td><strong>${log.username}</strong></td>
                                    <td><span class="${log.role === 'Admin' ? 'risk-high' : 'risk-medium'}" style="padding: 2px 10px;">${log.role}</span></td>
                                    <td><span style="background: rgba(74, 154, 224, 0.1); padding: 2px 10px; border-radius: 4px; font-size: 12px;">${log.action}</span></td>
                                    <td style="font-size: 13px;">${log.details}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            ` : `
                <p class="text-center" style="color: var(--text-muted); padding: 40px 0;">
                    No audit logs available.
                </p>
            `}
        `;
    } catch (error) {
        document.getElementById('content').innerHTML = `
            <p class="error-message">Failed to load audit log: ${error.message}</p>
        `;
    }
}

function exportAuditLog() {
    const logs = allAuditLogs || [];
    const exportData = logs.map(log => ({
        'Timestamp': formatDateTime(log.timestamp),
        'Username': log.username,
        'Role': log.role,
        'Action': log.action,
        'Details': log.details
    }));
    exportToCSV(exportData, 'audit_log');
}

async function refreshAuditLog() {
    await loadAuditLog();
    showToast('Audit log refreshed');
}