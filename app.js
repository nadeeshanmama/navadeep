// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAYrcWhnG7XTG134hKB469R3dYwiXRMVAY",
    authDomain: "edupeak-5fcc2.firebaseapp.com",
    projectId: "edupeak-5fcc2",
    storageBucket: "edupeak-5fcc2.firebasestorage.app",
    messagingSenderId: "694080240583",
    appId: "1:694080240583:web:b20f13c2d1dc870c5db7e2"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// DOM Elements
const loginContainer = document.getElementById('login-container');
const dashboardContainer = document.getElementById('dashboard-container');
const adminContainer = document.getElementById('admin-container');
const loginForm = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const loginBtn = document.getElementById('login-btn');
const googleLoginBtn = document.getElementById('google-login');
const logoutBtn = document.getElementById('logout-btn');
const adminLogoutBtn = document.getElementById('admin-logout-btn');
const lessonsContainer = document.getElementById('lessons-container');
const studentEmailInput = document.getElementById('student-email');
const lessonSelect = document.getElementById('lesson-select');
const addAccessBtn = document.getElementById('add-access-btn');
const accessList = document.getElementById('access-list');

// Admin credentials
const ADMIN_PASSWORD = 'PHY123';

// Event Listeners
loginBtn.addEventListener('click', handleLogin);
googleLoginBtn.addEventListener('click', handleGoogleLogin);
logoutBtn.addEventListener('click', handleLogout);
adminLogoutBtn.addEventListener('click', handleLogout);
addAccessBtn.addEventListener('click', addLessonAccess);

// Check auth state on page load
auth.onAuthStateChanged(user => {
    if (user) {
        // Check if user is admin
        if (isAdmin()) {
            showAdminDashboard();
            loadAccessList();
        } else {
            showUserDashboard();
            loadUserLessons(user.email);
        }
    } else {
        showLoginPage();
    }
});

// Login with email and password
async function handleLogin() {
    const email = emailInput.value;
    const password = passwordInput.value;
    
    if (!email || !password) {
        alert('Please enter both email and password');
        return;
    }
    
    try {
        // Check if admin login
        if (password === ADMIN_PASSWORD) {
            await auth.signInWithEmailAndPassword(email, password);
            localStorage.setItem('isAdmin', 'true');
            showAdminDashboard();
            loadAccessList();
        } else {
            await auth.signInWithEmailAndPassword(email, password);
            localStorage.setItem('isAdmin', 'false');
            showUserDashboard();
            loadUserLessons(email);
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('Login failed: ' + error.message);
    }
}

// Login with Google
function handleGoogleLogin() {
    const provider = new firebase.auth.GoogleAuthProvider();
    
    auth.signInWithPopup(provider)
        .then(result => {
            const user = result.user;
            localStorage.setItem('isAdmin', 'false');
            showUserDashboard();
            loadUserLessons(user.email);
        })
        .catch(error => {
            console.error('Google login error:', error);
            alert('Google login failed: ' + error.message);
        });
}

// Logout
function handleLogout() {
    auth.signOut()
        .then(() => {
            localStorage.removeItem('isAdmin');
            showLoginPage();
        })
        .catch(error => {
            console.error('Logout error:', error);
            alert('Logout failed: ' + error.message);
        });
}

// Check if current user is admin
function isAdmin() {
    return localStorage.getItem('isAdmin') === 'true';
}

// Show login page
function showLoginPage() {
    loginContainer.classList.remove('hidden');
    dashboardContainer.classList.add('hidden');
    adminContainer.classList.add('hidden');
}

// Show user dashboard
function showUserDashboard() {
    loginContainer.classList.add('hidden');
    dashboardContainer.classList.remove('hidden');
    adminContainer.classList.add('hidden');
}

// Show admin dashboard
function showAdminDashboard() {
    loginContainer.classList.add('hidden');
    dashboardContainer.classList.add('hidden');
    adminContainer.classList.remove('hidden');
}

// Load user's lessons
async function loadUserLessons(userEmail) {
    try {
        lessonsContainer.innerHTML = '';
        
        const lessonsSnapshot = await db.collection('lessons')
            .where('accessEmails', 'array-contains', userEmail)
            .get();
        
        if (lessonsSnapshot.empty) {
            lessonsContainer.innerHTML = '<p>No lessons available. Please contact your administrator.</p>';
            return;
        }
        
        lessonsSnapshot.forEach(doc => {
            const lessonData = doc.data();
            const lessonCard = createLessonCard(doc.id, lessonData);
            lessonsContainer.appendChild(lessonCard);
        });
    } catch (error) {
        console.error('Error loading lessons:', error);
        lessonsContainer.innerHTML = '<p>Error loading lessons. Please try again later.</p>';
    }
}

// Create lesson card element
function createLessonCard(lessonId, lessonData) {
    const card = document.createElement('div');
    card.className = 'lesson-card';
    
    const header = document.createElement('div');
    header.className = 'lesson-header';
    
    const title = document.createElement('h2');
    title.textContent = lessonData.title || 'Untitled Lesson';
    
    const type = document.createElement('p');
    type.textContent = lessonData.type || 'No type specified';
    
    header.appendChild(title);
    header.appendChild(type);
    
    const description = document.createElement('div');
    description.className = 'lesson-description';
    description.textContent = lessonData.description || 'No description available.';
    
    const videoContainer = document.createElement('div');
    videoContainer.className = 'video-container';
    
    if (lessonData.videoUrl) {
        const iframe = document.createElement('iframe');
        iframe.src = lessonData.videoUrl;
        iframe.allowFullscreen = true;
        videoContainer.appendChild(iframe);
    }
    
    const footer = document.createElement('div');
    footer.className = 'lesson-footer';
    
    const visitBtn = document.createElement('button');
    visitBtn.className = 'visit-btn';
    visitBtn.textContent = 'Visit';
    visitBtn.addEventListener('click', () => {
        // Handle lesson visit (e.g., open full lesson page)
        alert('Opening full lesson: ' + lessonData.title);
    });
    
    footer.appendChild(visitBtn);
    
    card.appendChild(header);
    if (lessonData.videoUrl) {
        card.appendChild(videoContainer);
    }
    card.appendChild(description);
    card.appendChild(footer);
    
    return card;
}

// Add lesson access for a student
async function addLessonAccess() {
    const studentEmail = studentEmailInput.value;
    const lessonId = lessonSelect.value;
    
    if (!studentEmail || !lessonId) {
        alert('Please enter student email and select a lesson');
        return;
    }
    
    try {
        // Check if lesson exists
        const lessonRef = db.collection('lessons').doc(lessonId);
        const lessonDoc = await lessonRef.get();
        
        if (!lessonDoc.exists) {
            // Create new lesson if it doesn't exist
            const lessonTitle = lessonSelect.options[lessonSelect.selectedIndex].text;
            await lessonRef.set({
                title: lessonTitle,
                type: lessonTitle.split(' - ')[1] || 'General',
                description: `This is the ${lessonTitle} lesson.`,
                accessEmails: [studentEmail],
                videoUrl: getDefaultVideoUrl(lessonId)
            });
        } else {
            // Update existing lesson
            const lessonData = lessonDoc.data();
            const accessEmails = lessonData.accessEmails || [];
            
            if (!accessEmails.includes(studentEmail)) {
                accessEmails.push(studentEmail);
                await lessonRef.update({ accessEmails });
            } else {
                alert(`Student ${studentEmail} already has access to this lesson`);
                return;
            }
        }
        
        alert(`Access granted to ${studentEmail} for the selected lesson`);
        studentEmailInput.value = '';
        loadAccessList();
    } catch (error) {
        console.error('Error adding lesson access:', error);
        alert('Failed to add lesson access: ' + error.message);
    }
}

// Get default video URL based on lesson ID
function getDefaultVideoUrl(lessonId) {
    // Example YouTube URLs for different lessons
    const videoUrls = {
        'january-mechanics': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        'february-calculus': 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        'march-probability': 'https://www.youtube.com/embed/dQw4w9WgXcQ'
    };
    
    return videoUrls[lessonId] || 'https://www.youtube.com/embed/dQw4w9WgXcQ';
}

// Load access list for admin dashboard
async function loadAccessList() {
    try {
        accessList.innerHTML = '';
        
        const lessonsSnapshot = await db.collection('lessons').get();
        
        if (lessonsSnapshot.empty) {
            accessList.innerHTML = '<p>No lessons have been assigned yet.</p>';
            return;
        }
        
        lessonsSnapshot.forEach(doc => {
            const lessonData = doc.data();
            const lessonId = doc.id;
            const lessonTitle = lessonData.title || 'Untitled Lesson';
            const accessEmails = lessonData.accessEmails || [];
            
            accessEmails.forEach(email => {
                const accessItem = document.createElement('div');
                accessItem.className = 'access-item';
                
                const accessInfo = document.createElement('div');
                accessInfo.innerHTML = `<strong>${email}</strong> - ${lessonTitle}`;
                
                const removeBtn = document.createElement('button');
                removeBtn.textContent = 'Remove';
                removeBtn.addEventListener('click', () => removeAccess(lessonId, email));
                
                accessItem.appendChild(accessInfo);
                accessItem.appendChild(removeBtn);
                accessList.appendChild(accessItem);
            });
        });
    } catch (error) {
        console.error('Error loading access list:', error);
        accessList.innerHTML = '<p>Error loading access list. Please try again later.</p>';
    }
}

// Remove access for a student
async function removeAccess(lessonId, email) {
    try {
        const lessonRef = db.collection('lessons').doc(lessonId);
        const lessonDoc = await lessonRef.get();
        
        if (lessonDoc.exists) {
            const lessonData = lessonDoc.data();
            const accessEmails = lessonData.accessEmails || [];
            const updatedEmails = accessEmails.filter(e => e !== email);
            
            await lessonRef.update({ accessEmails: updatedEmails });
            alert(`Access removed for ${email}`);
            loadAccessList();
        }
    } catch (error) {
        console.error('Error removing access:', error);
        alert('Failed to remove access: ' + error.message);
    }
}

// Create folder for images if it doesn't exist
function createImagesFolder() {
    // This would typically be done server-side
    console.log('Images folder would be created server-side');
}

// Initialize the application
function init() {
    createImagesFolder();
}

// Call init function when the page loads
window.addEventListener('DOMContentLoaded', init);