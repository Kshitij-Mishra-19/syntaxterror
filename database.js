// Enhanced Database Service Layer
class Database {
    constructor() {
        this.init();
    }

    init() {
        // Migrate old data if exists
        if (!localStorage.getItem('database') && localStorage.getItem('users')) {
            // Old format detected, migrate data
            const oldUsers = JSON.parse(localStorage.getItem('users') || '{"citizens":[],"ngos":[],"admin":[{"username":"admin","password":"admin123"}]}');
            const oldProblems = JSON.parse(localStorage.getItem('problems') || '[]');
            
            const initialData = {
                users: oldUsers,
                problems: oldProblems,
                notifications: [],
                assignments: [],
                ngoSelections: [],
                statistics: {
                    totalProblems: 0,
                    solvedProblems: 0,
                    pendingProblems: 0,
                    inProgressProblems: 0,
                    totalNGOs: 0,
                    activeAssignments: 0
                }
            };
            
            localStorage.setItem('database', JSON.stringify(initialData));
            // Clean up old storage
            localStorage.removeItem('users');
            localStorage.removeItem('problems');
            this.updateStatistics();
        } else if (!localStorage.getItem('database')) {
            // No data at all, create fresh
            const initialData = {
                users: {
                    citizens: [],
                    ngos: [],
                    admin: [{ username: 'admin', password: 'admin123' }]
                },
                problems: [],
                notifications: [],
                assignments: [],
                ngoSelections: [],
                statistics: {
                    totalProblems: 0,
                    solvedProblems: 0,
                    pendingProblems: 0,
                    inProgressProblems: 0,
                    totalNGOs: 0,
                    activeAssignments: 0
                }
            };
            localStorage.setItem('database', JSON.stringify(initialData));
        }
    }

    // Generic get and save methods
    get(table) {
        const db = JSON.parse(localStorage.getItem('database'));
        return db[table];
    }

    save(table, data) {
        const db = JSON.parse(localStorage.getItem('database'));
        db[table] = data;
        localStorage.setItem('database', JSON.stringify(db));
        this.updateStatistics();
    }

    // User management
    getUsers() {
        return this.get('users');
    }

    saveUsers(users) {
        this.save('users', users);
    }

    // Problem management
    getProblems() {
        return this.get('problems');
    }

    saveProblems(problems) {
        this.save('problems', problems);
    }

    addProblem(problem) {
        const problems = this.getProblems();
        problems.push(problem);
        this.saveProblems(problems);
        this.addNotification({
            type: 'new_problem',
            message: `New problem reported: ${problem.title}`,
            timestamp: new Date().toISOString(),
            read: false
        });
    }

    updateProblemStatus(problemId, status) {
        const problems = this.getProblems();
        const problem = problems.find(p => p.id === problemId);
        if (problem) {
            problem.status = status;
            this.saveProblems(problems);
            this.addNotification({
                type: 'status_update',
                message: `Problem status updated: ${problem.title} - ${status}`,
                timestamp: new Date().toISOString(),
                read: false
            });
        }
    }

    deleteProblem(problemId) {
        const problems = this.getProblems();
        const filtered = problems.filter(p => p.id !== problemId);
        this.saveProblems(filtered);
    }

    // Assignment management
    getAssignments() {
        return this.get('assignments');
    }

    assignProblemToNGO(problemId, ngoUsername) {
        const assignments = this.getAssignments();
        const newAssignment = {
            id: Date.now(),
            problemId: problemId,
            ngoUsername: ngoUsername,
            assignedDate: new Date().toISOString(),
            status: 'active'
        };
        assignments.push(newAssignment);
        this.save('assignments', assignments);
        this.addNotification({
            type: 'assignment',
            message: `Problem assigned to NGO`,
            timestamp: new Date().toISOString(),
            read: false
        });
    }

    // Notification management
    getNotifications() {
        return this.get('notifications');
    }

    addNotification(notification) {
        const notifications = this.getNotifications();
        notifications.push(notification);
        if (notifications.length > 50) {
            notifications.splice(0, notifications.length - 50);
        }
        this.save('notifications', notifications);
    }

    markNotificationAsRead(notificationId) {
        const notifications = this.getNotifications();
        const notification = notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            this.save('notifications', notifications);
        }
    }

    getUnreadNotificationsCount() {
        const notifications = this.getNotifications();
        return notifications.filter(n => !n.read).length;
    }

    // Statistics management
    updateStatistics() {
        const problems = this.getProblems();
        const ngos = this.getUsers().ngos;
        const assignments = this.getAssignments();
        
        const stats = {
            totalProblems: problems.length,
            solvedProblems: problems.filter(p => p.status === 'solved').length,
            pendingProblems: problems.filter(p => p.status === 'pending').length,
            inProgressProblems: problems.filter(p => p.status === 'in_progress').length,
            totalNGOs: ngos.filter(n => n.approved).length,
            activeAssignments: assignments.filter(a => a.status === 'active').length
        };
        
        this.save('statistics', stats);
        return stats;
    }

    getStatistics() {
        return this.get('statistics');
    }

    // Search and filter
    searchProblems(query) {
        const problems = this.getProblems();
        const lowerQuery = query.toLowerCase();
        return problems.filter(problem => 
            problem.title.toLowerCase().includes(lowerQuery) ||
            problem.description.toLowerCase().includes(lowerQuery) ||
            problem.location.toLowerCase().includes(lowerQuery) ||
            problem.category.toLowerCase().includes(lowerQuery)
        );
    }

    filterProblems(category, status) {
        let problems = this.getProblems();
        if (category) {
            problems = problems.filter(p => p.category === category);
        }
        if (status) {
            problems = problems.filter(p => p.status === status);
        }
        return problems;
    }

    // Current user management
    getCurrentUser() {
        return JSON.parse(localStorage.getItem('currentUser') || 'null');
    }

    setCurrentUser(user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
    }

    removeCurrentUser() {
        localStorage.removeItem('currentUser');
    }

    // Export database for backup
    exportDatabase() {
        return localStorage.getItem('database');
    }

    // Import database from backup
    importDatabase(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            localStorage.setItem('database', JSON.stringify(data));
            this.updateStatistics();
            return true;
        } catch (error) {
            console.error('Invalid database format:', error);
            return false;
        }
    }

    // NGO Problem Selection Management
    getNGOSelections() {
        return this.get('ngoSelections') || [];
    }

    saveNGOSelections(selections) {
        this.save('ngoSelections', selections);
    }

    // NGO accepts a problem (can solve it)
    acceptProblem(problemId, ngoUsername) {
        const selections = this.getNGOSelections();
        const existing = selections.find(s => s.problemId === problemId && s.ngoUsername === ngoUsername);
        
        if (existing) {
            existing.status = 'accepted';
            existing.updatedAt = new Date().toISOString();
        } else {
            selections.push({
                id: Date.now(),
                problemId: problemId,
                ngoUsername: ngoUsername,
                status: 'accepted',
                workDone: 0,
                isCompleted: false,
                completionDate: null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
        }
        
        this.saveNGOSelections(selections);
        
        // Update problem status if not already assigned
        const problems = this.getProblems();
        const problem = problems.find(p => p.id === problemId);
        if (problem && !problem.assignedTo) {
            problem.assignedTo = ngoUsername;
            problem.status = 'in_progress';
            this.saveProblems(problems);
        }
        
        this.addNotification({
            type: 'ngo_accept',
            message: `NGO accepted problem: ${problem?.title || 'Unknown'}`,
            timestamp: new Date().toISOString(),
            read: false
        });
    }

    // NGO declines a problem (cannot solve it)
    declineProblem(problemId, ngoUsername) {
        const selections = this.getNGOSelections();
        const existing = selections.find(s => s.problemId === problemId && s.ngoUsername === ngoUsername);
        
        if (existing) {
            existing.status = 'declined';
            existing.updatedAt = new Date().toISOString();
        } else {
            selections.push({
                id: Date.now(),
                problemId: problemId,
                ngoUsername: ngoUsername,
                status: 'declined',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
        }
        
        this.saveNGOSelections(selections);
        
        // Add notification
        const problems = this.getProblems();
        const problem = problems.find(p => p.id === problemId);
        this.addNotification({
            type: 'ngo_decline',
            message: `NGO declined problem: ${problem?.title || 'Unknown'}`,
            timestamp: new Date().toISOString(),
            read: false
        });
    }

    // Get problem selection status for an NGO
    getProblemSelection(problemId, ngoUsername) {
        const selections = this.getNGOSelections();
        return selections.find(s => s.problemId === problemId && s.ngoUsername === ngoUsername);
    }

    // Get all problems selected by an NGO
    getNGOSelectedProblems(ngoUsername) {
        const selections = this.getNGOSelections();
        const ngoSelections = selections.filter(s => s.ngoUsername === ngoUsername);
        const problems = this.getProblems();
        
        return ngoSelections.map(selection => {
            const problem = problems.find(p => p.id === selection.problemId);
            return problem ? { ...problem, selectionStatus: selection.status } : null;
        }).filter(p => p !== null);
    }

    // Remove problem selection (undo action)
    removeProblemSelection(problemId, ngoUsername) {
        const selections = this.getNGOSelections();
        const selection = selections.find(s => s.problemId === problemId && s.ngoUsername === ngoUsername);
        
        // If removing an accepted problem, reset the problem status
        if (selection && selection.status === 'accepted') {
            const problems = this.getProblems();
            const problem = problems.find(p => p.id === problemId);
            if (problem && problem.assignedTo === ngoUsername) {
                problem.assignedTo = null;
                problem.status = 'pending';
                this.saveProblems(problems);
            }
        }
        
        const filtered = selections.filter(s => !(s.problemId === problemId && s.ngoUsername === ngoUsername));
        this.saveNGOSelections(filtered);
    }

    // Update work progress for NGO
    updateWorkProgress(problemId, ngoUsername, workDone) {
        const selections = this.getNGOSelections();
        const selection = selections.find(s => s.problemId === problemId && s.ngoUsername === ngoUsername);
        
        if (selection && selection.status === 'accepted') {
            selection.workDone = Math.max(0, Math.min(100, workDone));
            selection.updatedAt = new Date().toISOString();
            this.saveNGOSelections(selections);
            return true;
        }
        return false;
    }

    // Mark problem as completed
    markProblemCompleted(problemId, ngoUsername) {
        const selections = this.getNGOSelections();
        const selection = selections.find(s => s.problemId === problemId && s.ngoUsername === ngoUsername);
        
        if (selection && selection.status === 'accepted') {
            selection.isCompleted = true;
            selection.workDone = 100;
            selection.completionDate = new Date().toISOString();
            selection.updatedAt = new Date().toISOString();
            this.saveNGOSelections(selections);
            
            // Update problem status
            const problems = this.getProblems();
            const problem = problems.find(p => p.id === problemId);
            if (problem) {
                problem.status = 'solved';
                this.saveProblems(problems);
            }
            
            this.addNotification({
                type: 'problem_completed',
                message: `Problem completed: ${problem?.title || 'Unknown'}`,
                timestamp: new Date().toISOString(),
                read: false
            });
            
            return true;
        }
        return false;
    }

    // Get progress for a problem
    getProblemProgress(problemId) {
        const selections = this.getNGOSelections();
        const selection = selections.find(s => s.problemId === problemId && s.status === 'accepted');
        if (selection) {
            return {
                workDone: selection.workDone || 0,
                isCompleted: selection.isCompleted || false,
                completionDate: selection.completionDate || null,
                ngoUsername: selection.ngoUsername
            };
        }
        return null;
    }
}

// Create global database instance
const db = new Database();

