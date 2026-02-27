// Moving Average Algorithm for OPD Wait Time Prediction
// Calculates estimated wait time based on last 5 patients' completion times

class MovingAverageCalculator {
    constructor() {
        this.windowSize = 5; // Number of recent completions to consider
    }

    /**
     * Calculate moving average wait time for a department
     * @param {string} department - Department name
     * @returns {number} Estimated wait time in minutes
     */
    calculateWaitTime(department) {
        const completionTimes = hospitalData.completionTimes[department];
        
        // If no historical data, return default estimate
        if (!completionTimes || completionTimes.length === 0) {
            return this.getDefaultWaitTime(department);
        }

        // Calculate simple moving average
        const sum = completionTimes.reduce((acc, time) => acc + time, 0);
        const average = sum / completionTimes.length;
        
        return Math.round(average);
    }

    /**
     * Calculate total wait time for a patient based on queue position
     * @param {string} department - Department name
     * @param {number} queuePosition - Position in queue (0 = next)
     * @returns {number} Estimated total wait time in minutes
     */
    calculateTotalWaitTime(department, queuePosition) {
        const avgServiceTime = this.calculateWaitTime(department);
        
        // Total wait = (people ahead in queue + 1) * average service time
        // The +1 accounts for the patient currently being served
        const totalWait = (queuePosition + 1) * avgServiceTime;
        
        return Math.round(totalWait);
    }

    /**
     * Calculate wait time with weighted moving average
     * More recent completions have higher weight
     * @param {string} department - Department name
     * @returns {number} Weighted average wait time in minutes
     */
    calculateWeightedWaitTime(department) {
        const completionTimes = hospitalData.completionTimes[department];
        
        if (!completionTimes || completionTimes.length === 0) {
            return this.getDefaultWaitTime(department);
        }

        // Assign weights: most recent gets highest weight
        // For 5 items: weights = [1, 2, 3, 4, 5]
        let weightedSum = 0;
        let totalWeight = 0;
        
        completionTimes.forEach((time, index) => {
            const weight = index + 1; // More recent = higher weight
            weightedSum += time * weight;
            totalWeight += weight;
        });
        
        const weightedAverage = weightedSum / totalWeight;
        return Math.round(weightedAverage);
    }

    /**
     * Get queue statistics for a department
     * @param {string} department - Department name
     * @returns {object} Queue statistics
     */
    getQueueStats(department) {
        const queue = getOpdQueue(department);
        const avgWaitTime = this.calculateWaitTime(department);
        const queueLength = queue.length;
        
        // Calculate estimated wait for last person in queue
        const maxWaitTime = queueLength > 0 ? 
            this.calculateTotalWaitTime(department, queueLength - 1) : 0;

        return {
            queueLength,
            avgServiceTime: avgWaitTime,
            estimatedMaxWait: maxWaitTime,
            department
        };
    }

    /**
     * Get default wait time estimates by department
     * Used when no historical data is available
     * @param {string} department - Department name
     * @returns {number} Default wait time in minutes
     */
    getDefaultWaitTime(department) {
        const defaults = {
            'Emergency': 10,
            'General Ward': 15,
            'ICU': 20,
            'Cardiology': 25,
            'Orthopedics': 20,
            'Pediatrics': 12,
            'Neurology': 30
        };
        
        return defaults[department] || 20;
    }

    /**
     * Update completion time when a patient finishes consultation
     * @param {string} department - Department name
     * @param {number} completionTime - Time taken in minutes
     */
    updateCompletionTime(department, completionTime) {
        if (!hospitalData.completionTimes[department]) {
            hospitalData.completionTimes[department] = [];
        }

        // Add new completion time
        hospitalData.completionTimes[department].push(completionTime);

        // Keep only last 5 values (sliding window)
        if (hospitalData.completionTimes[department].length > this.windowSize) {
            hospitalData.completionTimes[department].shift();
        }

        saveData();
    }

    /**
     * Get wait time trend (increasing/decreasing/stable)
     * @param {string} department - Department name
     * @returns {string} Trend indicator
     */
    getWaitTimeTrend(department) {
        const completionTimes = hospitalData.completionTimes[department];
        
        if (!completionTimes || completionTimes.length < 3) {
            return 'stable';
        }

        // Compare first half vs second half
        const mid = Math.floor(completionTimes.length / 2);
        const firstHalf = completionTimes.slice(0, mid);
        const secondHalf = completionTimes.slice(mid);
        
        const avgFirst = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
        const avgSecond = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
        
        const difference = avgSecond - avgFirst;
        const threshold = 2; // minutes
        
        if (difference > threshold) return 'increasing';
        if (difference < -threshold) return 'decreasing';
        return 'stable';
    }

    /**
     * Get real-time wait time for all departments
     * @returns {array} Array of department wait times
     */
    getAllDepartmentWaitTimes() {
        const departments = ['General Ward', 'Cardiology', 'Orthopedics', 'Pediatrics', 'Neurology'];
        
        return departments.map(dept => {
            const stats = this.getQueueStats(dept);
            const trend = this.getWaitTimeTrend(dept);
            
            return {
                department: dept,
                avgWaitTime: stats.avgServiceTime,
                queueLength: stats.queueLength,
                estimatedWait: stats.estimatedMaxWait,
                trend: trend
            };
        });
    }

    /**
     * Format wait time for display
     * @param {number} minutes - Wait time in minutes
     * @returns {string} Formatted wait time
     */
    formatWaitTime(minutes) {
        if (minutes < 60) {
            return `${minutes} min`;
        }
        
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        
        if (mins === 0) {
            return `${hours} hr`;
        }
        
        return `${hours} hr ${mins} min`;
    }

    /**
     * Get estimated appointment time based on current queue
     * @param {string} department - Department name
     * @returns {string} Estimated time
     */
    getEstimatedAppointmentTime(department) {
        const queue = getOpdQueue(department);
        const avgWaitTime = this.calculateWaitTime(department);
        
        if (queue.length === 0) {
            return 'Available now';
        }

        const totalMinutes = queue.length * avgWaitTime;
        const estimatedTime = new Date(Date.now() + totalMinutes * 60 * 1000);
        
        return estimatedTime.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    /**
     * Calculate efficiency score (patients/hour)
     * @param {string} department - Department name
     * @returns {number} Efficiency score
     */
    calculateEfficiency(department) {
        const avgWaitTime = this.calculateWaitTime(department);
        
        if (avgWaitTime === 0) return 0;
        
        // Patients per hour
        const efficiency = 60 / avgWaitTime;
        
        return Math.round(efficiency * 10) / 10; // Round to 1 decimal
    }
}

// Create global instance
const movingAverage = new MovingAverageCalculator();

// Simulate real-time updates (optional - for demonstration)
function simulateRealTimeUpdates() {
    setInterval(() => {
        // Randomly update completion times for active departments
        const activeDepts = ['General Ward', 'Cardiology', 'Orthopedics', 'Pediatrics'];
        
        if (Math.random() > 0.7) { // 30% chance each interval
            const randomDept = activeDepts[Math.floor(Math.random() * activeDepts.length)];
            const baseTime = movingAverage.getDefaultWaitTime(randomDept);
            const variation = Math.floor(Math.random() * 10) - 5; // -5 to +5 minutes
            const newTime = Math.max(5, baseTime + variation);
            
            movingAverage.updateCompletionTime(randomDept, newTime);
            
            // Trigger UI update if needed
            if (typeof updateOpdDisplay === 'function') {
                updateOpdDisplay();
            }
        }
    }, 30000); // Check every 30 seconds
}

// Auto-start simulation (comment out if not needed)
// simulateRealTimeUpdates();
