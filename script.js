// Modern Stopwatch Application
class Stopwatch {
    constructor() {
        this.startTime = 0;
        this.elapsedTime = 0;
        this.timerInterval = null;
        this.isRunning = false;
        this.isPaused = false;
        this.laps = [];
        this.lastLapTime = 0;
        
        this.initializeElements();
        this.attachEventListeners();
        this.initializeTheme();
    }
    
    initializeElements() {
        this.timeDisplay = document.getElementById('timeDisplay');
        this.timeMain = this.timeDisplay.querySelector('.time-main');
        this.timeMilliseconds = this.timeDisplay.querySelector('.time-milliseconds');
        this.statusIndicator = document.getElementById('statusIndicator');
        this.statusText = this.statusIndicator.querySelector('.status-text');
        
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.lapBtn = document.getElementById('lapBtn');
        this.resetBtn = document.getElementById('resetBtn');
        
        this.lapsList = document.getElementById('lapsList');
        this.lapCount = document.getElementById('lapCount');
        this.lapsSection = document.getElementById('lapsSection');
        
        this.themeToggle = document.querySelector('.theme-toggle');
        this.themeIcon = document.getElementById('theme-icon');
    }
    
    attachEventListeners() {
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.lapBtn.addEventListener('click', () => this.addLap());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                if (this.isRunning) {
                    this.pause();
                } else {
                    this.start();
                }
            } else if (e.code === 'KeyL' && this.isRunning) {
                this.addLap();
            } else if (e.code === 'KeyR') {
                this.reset();
            }
        });
    }
    
    initializeTheme() {
        const savedTheme = localStorage.getItem('stopwatch-theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.updateThemeIcon(savedTheme);
    }
    
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('stopwatch-theme', newTheme);
        this.updateThemeIcon(newTheme);
        
        // Add a subtle animation to the theme toggle
        this.themeToggle.style.transform = 'scale(0.9)';
        setTimeout(() => {
            this.themeToggle.style.transform = 'scale(1)';
        }, 150);
    }
    
    updateThemeIcon(theme) {
        this.themeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
    
    start() {
        if (!this.isRunning) {
            this.startTime = Date.now() - this.elapsedTime;
            this.timerInterval = setInterval(() => this.updateDisplay(), 10);
            this.isRunning = true;
            this.isPaused = false;
            this.updateUI();
            this.updateStatus('running');
        }
    }
    
    pause() {
        if (this.isRunning) {
            clearInterval(this.timerInterval);
            this.isRunning = false;
            this.isPaused = true;
            this.updateUI();
            this.updateStatus('paused');
        }
    }
    
    reset() {
        clearInterval(this.timerInterval);
        this.startTime = 0;
        this.elapsedTime = 0;
        this.isRunning = false;
        this.isPaused = false;
        this.laps = [];
        this.lastLapTime = 0;
        
        // Reset display to 00:00:00.00
        this.timeMain.textContent = '00:00:00';
        this.timeMilliseconds.textContent = '.00';
        
        this.updateUI();
        this.updateStatus('ready');
        this.clearLaps();
    }
    
    addLap() {
        if (this.isRunning) {
            const currentTime = this.elapsedTime;
            const lapTime = currentTime - this.lastLapTime;
            const lapNumber = this.laps.length + 1;
            
            this.laps.push({
                number: lapNumber,
                time: currentTime,
                lapTime: lapTime
            });
            
            this.lastLapTime = currentTime;
            this.displayLap(lapNumber, this.formatTime(currentTime), lapTime);
            this.updateLapCount();
        }
    }
    
    updateDisplay() {
        this.elapsedTime = Date.now() - this.startTime;
        const timeString = this.formatTime(this.elapsedTime);
        const [main, milliseconds] = timeString.split('.');
        
        this.timeMain.textContent = main;
        this.timeMilliseconds.textContent = '.' + milliseconds;
    }
    
    formatTime(milliseconds) {
        const totalSeconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const ms = Math.floor((milliseconds % 1000) / 10);
        
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}:${ms.toString().padStart(2, '0')}`;
    }
    
    updateUI() {
        if (this.isRunning) {
            this.startBtn.disabled = true;
            this.pauseBtn.disabled = false;
            this.lapBtn.disabled = false;
            this.resetBtn.disabled = true;
            
            this.startBtn.innerHTML = '<i class="fas fa-play"></i> Running';
            this.pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
        } else if (this.isPaused) {
            this.startBtn.disabled = false;
            this.pauseBtn.disabled = true;
            this.lapBtn.disabled = true;
            this.resetBtn.disabled = false;
            
            this.startBtn.innerHTML = '<i class="fas fa-play"></i> Resume';
            this.pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Paused';
        } else {
            this.startBtn.disabled = false;
            this.pauseBtn.disabled = true;
            this.lapBtn.disabled = true;
            this.resetBtn.disabled = false;
            
            this.startBtn.innerHTML = '<i class="fas fa-play"></i> Start';
            this.pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
        }
    }
    
    updateStatus(status) {
        this.statusIndicator.className = `status-indicator ${status}`;
        
        const statusTexts = {
            ready: 'Ready',
            running: 'Running',
            paused: 'Paused'
        };
        
        this.statusText.textContent = statusTexts[status];
    }
    
    displayLap(lapNumber, totalTime, lapTime) {
        // Remove the "no laps" message if it exists
        const noLaps = this.lapsList.querySelector('.no-laps');
        if (noLaps) {
            noLaps.remove();
        }
        
        const lapItem = document.createElement('div');
        lapItem.className = 'lap-item';
        
        // Calculate lap difference
        let difference = '';
        let differenceClass = 'neutral';
        
        if (this.laps.length > 1) {
            const previousLap = this.laps[this.laps.length - 2];
            const diff = lapTime - previousLap.lapTime;
            
            if (diff < 0) {
                difference = `-${this.formatTime(Math.abs(diff))}`;
                differenceClass = 'faster';
            } else if (diff > 0) {
                difference = `+${this.formatTime(diff)}`;
                differenceClass = 'slower';
            } else {
                difference = '±0:00:00';
                differenceClass = 'neutral';
            }
        } else {
            difference = '—';
        }
        
        lapItem.innerHTML = `
            <div class="lap-number">Lap ${lapNumber}</div>
            <div class="lap-time">${totalTime}</div>
            <div class="lap-difference ${differenceClass}">${difference}</div>
        `;
        
        this.lapsList.appendChild(lapItem);
        
        // Scroll to the latest lap
        lapItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    
    updateLapCount() {
        const count = this.laps.length;
        this.lapCount.textContent = `${count} lap${count !== 1 ? 's' : ''}`;
    }
    
    clearLaps() {
        this.lapsList.innerHTML = `
            <div class="no-laps">
                <i class="fas fa-flag"></i>
                <p>No laps recorded yet</p>
            </div>
        `;
        this.lapCount.textContent = '0 laps';
    }
}

// Initialize the stopwatch when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new Stopwatch();
    
    // Add some initial animations
    const stopwatchCard = document.querySelector('.stopwatch-card');
    stopwatchCard.style.opacity = '0';
    stopwatchCard.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        stopwatchCard.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
        stopwatchCard.style.opacity = '1';
        stopwatchCard.style.transform = 'translateY(0)';
    }, 100);
});

// Add service worker for offline functionality (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}
