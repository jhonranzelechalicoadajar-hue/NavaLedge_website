// Mock data
let users = JSON.parse(localStorage.getItem('users')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let files = JSON.parse(localStorage.getItem('files')) || {1: [], 2: [], 3: [], 4: []};

// Auth functions
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('dashboard.html') && !currentUser) {
        window.location.href = 'index.html';
    }
    if (window.location.pathname.includes('profile.html') && !currentUser) {
        window.location.href = 'index.html';
    }
    loadProfile();
});

function signup() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    if (users.find(u => u.email === email)) {
        document.getElementById('message').textContent = 'User already exists.';
        return;
    }
    // Simulate email verification
    if (confirm('Check your email for verification link. Click OK to verify.')) {
        users.push({email, password, verified: true, name: '', photo: '', preferences: {darkMode: false, notifications: false}});
        localStorage.setItem('users', JSON.stringify(users));
        document.getElementById('message').textContent = 'Signed up successfully!';
    }
}

function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const user = users.find(u => u.email === email && u.password === password && u.verified);
    if (user) {
        currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        window.location.href = 'dashboard.html';
    } else {
        document.getElementById('message').textContent = 'Invalid credentials or unverified email.';
    }
}

document.getElementById('auth-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    login();
});

document.getElementById('signup-btn')?.addEventListener('click', signup);

// Dashboard functions
function openYear(year) {
    document.getElementById('year-title').textContent = `${year}st Year`;
    document.getElementById('year-content').style.display = 'block';
    const fileList = document.getElementById('file-list');
    fileList.innerHTML = '';
    files[year].forEach(file => {
        const link = document.createElement('a');
        link.href = file.url;
        link.download = file.name;
        link.textContent = file.name;
        fileList.appendChild(link);
    });
}

// Enhanced Search function (connected to Google Books API and AI suggestions)
async function performSearch() {
    const query = document.getElementById('search-input').value;
    const resultsDiv = document.getElementById('search-results');
    resultsDiv.style.display = 'block';
    resultsDiv.innerHTML = '<p>Searching Google Books and AI suggestions...</p>';
    
    // Google Books API call
    const googleResponse = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${query}&key=YOUR_GOOGLE_API_KEY`); // Replace with your free Google API key
    const googleData = await googleResponse.json();
    
    // Mock AI suggestion (e.g., integrate OpenAI API for smarter results)
    const aiSuggestion = await fetch('https://api.openai.com/v1/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer YOUR_OPENAI_API_KEY` // Replace with your OpenAI key
        },
        body: JSON.stringify({
            model: 'text-davinci-003',
            prompt: `Suggest books related to: ${query}, based on college student preferences.`,
            max_tokens: 100
        })
    });
    const aiData = await aiSuggestion.json();
    
    resultsDiv.innerHTML = '<h3>Results from Google Books:</h3>';
    if (googleData.items) {
        googleData.items.slice(0, 5).forEach(book => {
            const title = book.volumeInfo.title;
            const link = book.volumeInfo.previewLink || book.volumeInfo.infoLink || '#';
            resultsDiv.innerHTML += `<p><a href="${link}" target="_blank">${title}</a> - Download or preview available.</p>`;
        });
    } else {
        resultsDiv.innerHTML += '<p>No Google Books results.</p>';
    }
    
    resultsDiv.innerHTML += '<h3>AI Suggestions:</h3>';
    if (aiData.choices && aiData.choices[0]) {
        resultsDiv.innerHTML += `<p>${aiData.choices[0].text}</p>`;
    } else {
        resultsDiv.innerHTML += '<p>No AI suggestions available.</p>';
    }
}

// Profile functions
function loadProfile() {
    if (currentUser) {
        document.getElementById('name').value = currentUser.name;
        document.getElementById('dark-mode').checked = currentUser.preferences.darkMode;
        document.getElementById('notifications').checked = currentUser.preferences.notifications;
    }
}

document.getElementById('profile-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    currentUser.name = document.getElementById('name').value;
    currentUser.preferences.darkMode = document.getElementById('dark-mode').checked;
    currentUser.preferences.notifications = document.getElementById('notifications').checked;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    alert('Profile updated!');
});

function changePassword() {
    const newPass = prompt('Enter new password:');
    if (newPass) {
        currentUser.password = newPass;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        alert('Password changed!');
    }
}