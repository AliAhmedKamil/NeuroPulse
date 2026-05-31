// === NeuroPulse App ===
// Made by Ali Ahmed Kamil 🧠

// Global Variables
let currentGroup = 1;
let sessionStartTime = 0;
let sessionTime = 0;
let isRunning = false;
let isPaused = false;
let mainTimerInterval = null;
let sessionTimerInterval = null;
let currentCountdown = null;

// Themes for each group
const themes = [
    { bg: 'linear-gradient(45deg, #6366f1, #8b5cf6)', name: 'Purple' },
    { bg: 'linear-gradient(45deg, #10b981, #059669)', name: 'Green' },
    { bg: 'linear-gradient(45deg, #f59e0b, #d97706)', name: 'Orange' },
    { bg: 'linear-gradient(45deg, #ef4444, #dc2626)', name: 'Red' },
    { bg: 'linear-gradient(45deg, #3b82f6, #2563eb)', name: 'Blue' },
    { bg: 'linear-gradient(45deg, #ec4899, #db2777)', name: 'Pink' },
    { bg: 'linear-gradient(45deg, #8b5cf6, #7c3aed)', name: 'Violet' },
    { bg: 'linear-gradient(45deg, #14b8a6, #0d9488)', name: 'Turquoise' }
];

// === Initialization ===
document.addEventListener('DOMContentLoaded', () => {
    loadProfile();
    loadQuotes();
    loadStats();
    setupNavigation();
    setupTimerControls();
    setupProfile();
    setupQuotes();
});

// === Navigation ===
function setupNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const pages = document.querySelectorAll('.page');
    
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetPage = btn.dataset.page;
            
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            pages.forEach(page => {
                page.classList.remove('active');
                if (page.id === targetPage) {
                    page.classList.add('active');
                }
            });
            
            if (targetPage === 'stats') {
                loadStats();
            }
            if (targetPage === 'profile') {
                loadProfile();
            }
        });
    });
}

// === Timer Functions ===
function setupTimerControls() {
    document.getElementById('startBtn').addEventListener('click', startTimer);
    document.getElementById('pauseBtn').addEventListener('click', pauseTimer);
    document.getElementById('stopBtn').addEventListener('click', stopTimer);
    document.getElementById('resetBtn').addEventListener('click', resetTimer);
}

function startTimer() {
    if (!isRunning) {
        isRunning = true;
        isPaused = false;
        sessionStartTime = Date.now();
        
        document.getElementById('startBtn').style.display = 'none';
        document.getElementById('pauseBtn').style.display = 'inline-block';
        document.getElementById('stopBtn').style.display = 'inline-block';
        
        startSessionTimer();
        startCountdown();
    } else if (isPaused) {
        isPaused = false;
        document.getElementById('startBtn').style.display = 'none';
        document.getElementById('pauseBtn').style.display = 'inline-block';
        resumeCountdown();
    }
}

function startSessionTimer() {
    sessionTimerInterval = setInterval(() => {
        sessionTime = Math.floor((Date.now() - sessionStartTime) / 1000);
        document.getElementById('sessionTime').textContent = formatTimeFull(sessionTime);
    }, 1000);
}

function startCountdown() {
    const randomSeconds = Math.floor(Math.random() * 9) + 7; // 7-15 seconds
    currentCountdown = randomSeconds;
    
    updateTimerDisplay();
    
    mainTimerInterval = setInterval(() => {
        currentCountdown--;
        updateTimerDisplay();
        
        if (currentCountdown <= 0) {
            clearInterval(mainTimerInterval);
            newGroup();
        }
    }, 1000);
}

function resumeCountdown() {
    mainTimerInterval = setInterval(() => {
        currentCountdown--;
        updateTimerDisplay();
        
        if (currentCountdown <= 0) {
            clearInterval(mainTimerInterval);
            newGroup();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(currentCountdown / 60);
    const seconds = currentCountdown % 60;
    document.getElementById('mainTimer').textContent = 
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function newGroup() {
    currentGroup++;
    document.getElementById('groupNumber').textContent = currentGroup;
    
    // Change theme
    const themeIndex = (currentGroup - 1) % themes.length;
    const theme = themes[themeIndex];
    document.getElementById('currentTheme').style.background = theme.bg;
    
    startCountdown();
}

function pauseTimer() {
    isPaused = true;
    isRunning = false;
    clearInterval(mainTimerInterval);
    
    document.getElementById('startBtn').textContent = 'Resume';
    document.getElementById('startBtn').style.display = 'inline-block';
    document.getElementById('pauseBtn').style.display = 'none';
}

function stopTimer() {
    clearInterval(mainTimerInterval);
    clearInterval(sessionTimerInterval);
    
    saveSession();
    resetTimer();
}

function resetTimer() {
    clearInterval(mainTimerInterval);
    clearInterval(sessionTimerInterval);
    
    isRunning = false;
    isPaused = false;
    currentGroup = 1;
    sessionTime = 0;
    
    document.getElementById('groupNumber').textContent = '1';
    document.getElementById('mainTimer').textContent = '00:00';
    document.getElementById('sessionTime').textContent = '00:00:00';
    document.getElementById('startBtn').textContent = 'Start Plank';
    document.getElementById('startBtn').style.display = 'inline-block';
    document.getElementById('pauseBtn').style.display = 'none';
    document.getElementById('stopBtn').style.display = 'none';
    
    document.getElementById('currentTheme').style.background = themes[0].bg;
}

function formatTimeFull(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function saveSession() {
    let sessions = JSON.parse(localStorage.getItem('neuroPulseSessions') || '[]');
    
    const session = {
        date: new Date().toISOString(),
        totalTime: sessionTime,
        groups: currentGroup,
        dateFormatted: new Date().toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    };
    
    sessions.push(session);
    localStorage.setItem('neuroPulseSessions', JSON.stringify(sessions));
}

// === Profile Functions ===
function setupProfile() {
    document.getElementById('saveProfile').addEventListener('click', saveProfile);
    
    document.getElementById('imageUpload').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById('profileImage').src = e.target.result;
                localStorage.setItem('neuroPulseProfileImage', e.target.result);
            };
            reader.readAsDataURL(file);
        }
    });
}

function saveProfile() {
    const name = document.getElementById('nameInput').value;
    const bio = document.getElementById('bioInput').value;
    
    const profile = {
        name: name || 'Your Name',
        bio: bio || 'Add a bio here',
        image: document.getElementById('profileImage').src
    };
    
    localStorage.setItem('neuroPulseProfile', JSON.stringify(profile));
    
    document.getElementById('profileName').textContent = profile.name;
    document.getElementById('profileBio').textContent = profile.bio;
    
    alert('Profile saved successfully! 🎉');
}

function loadProfile() {
    const profile = JSON.parse(localStorage.getItem('neuroPulseProfile'));
    const sessions = JSON.parse(localStorage.getItem('neuroPulseSessions') || '[]');
    
    if (profile) {
        document.getElementById('profileName').textContent = profile.name;
        document.getElementById('profileBio').textContent = profile.bio;
        document.getElementById('profileImage').src = profile.image || 'https://via.placeholder.com/150/6366f1/ffffff?text=🧠';
        document.getElementById('nameInput').value = profile.name !== 'Your Name' ? profile.name : '';
        document.getElementById('bioInput').value = profile.bio !== 'Add a bio here' ? profile.bio : '';
    }
    
    // Update profile stats
    const totalSessions = sessions.length;
    const totalGroups = sessions.reduce((sum, s) => sum + s.groups, 0);
    const totalTime = sessions.reduce((sum, s) => sum + s.totalTime, 0);
    
    document.getElementById('totalSessions').textContent = totalSessions;
    document.getElementById('totalGroups').textContent = totalGroups;
    document.getElementById('totalPlankTime').textContent = (totalTime / 60).toFixed(1);
}

// === Quotes Functions ===
function setupQuotes() {
    document.getElementById('addQuote').addEventListener('click', addQuote);
}

function addQuote() {
    const quoteText = document.getElementById('quoteInput').value.trim();
    
    if (!quoteText) {
        alert('Please enter a quote!');
        return;
    }
    
    let quotes = JSON.parse(localStorage.getItem('neuroPulseQuotes') || '[]');
    
    const quote = {
        id: Date.now(),
        text: quoteText,
        date: new Date().toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        })
    };
    
    quotes.unshift(quote);
    localStorage.setItem('neuroPulseQuotes', JSON.stringify(quotes));
    
    document.getElementById('quoteInput').value = '';
    loadQuotes();
}

function loadQuotes() {
    const quotes = JSON.parse(localStorage.getItem('neuroPulseQuotes') || '[]');
    const quotesList = document.getElementById('quotesList');
    
    quotesList.innerHTML = '';
    
    quotes.forEach(quote => {
        const quoteItem = document.createElement('div');
        quoteItem.className = 'quote-item';
        quoteItem.innerHTML = `
            <button class="delete-quote" onclick="deleteQuote(${quote.id})">Delete</button>
            <div class="quote-text">${quote.text}</div>
            <div class="quote-date">${quote.date}</div>
        `;
        quotesList.appendChild(quoteItem);
    });
}

window.deleteQuote = function(id) {
    let quotes = JSON.parse(localStorage.getItem('neuroPulseQuotes') || '[]');
    quotes = quotes.filter(q => q.id !== id);
    localStorage.setItem('neuroPulseQuotes', JSON.stringify(quotes));
    loadQuotes();
};

// === Stats Functions ===
function loadStats() {
    const sessions = JSON.parse(localStorage.getItem('neuroPulseSessions') || '[]');
    
    const totalSessions = sessions.length;
    const totalGroups = sessions.reduce((sum, s) => sum + s.groups, 0);
    const totalTime = sessions.reduce((sum, s) => sum + s.totalTime, 0);
    const avgTime = totalSessions > 0 ? (totalTime / totalSessions / 60).toFixed(1) : 0;
    
    document.getElementById('statTotalTime').textContent = (totalTime / 60).toFixed(1);
    document.getElementById('statTotalGroups').textContent = totalGroups;
    document.getElementById('statTotalSessions').textContent = totalSessions;
    document.getElementById('statAverageTime').textContent = avgTime;
    
    // Load history
    const historyList = document.getElementById('historyList');
    historyList.innerHTML = '';
    
    if (sessions.length === 0) {
        historyList.innerHTML = '<p style="text-align:center;opacity:0.7;">No sessions yet. Start your first session! 💪</p>';
        return;
    }
    
    sessions.slice().reverse().forEach(session => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <div class="history-info">
                <div class="history-date">${session.dateFormatted}</div>
                <div class="history-details">Groups: ${session.groups} | Time: ${(session.totalTime/60).toFixed(1)} min</div>
            </div>
            <div class="history-time">${formatTimeFull(session.totalTime)}</div>
        `;
        historyList.appendChild(historyItem);
    });
}