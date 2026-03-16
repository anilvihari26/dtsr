// ====================================
// Public Safety and Government Connect
// Sector-Based Problem Reporting System
// ====================================

console.log("=== APP STARTING ===");

// EmailJS Configuration - Replace with your own credentials
var EMAILJS_PUBLIC_KEY = "YOUR_PUBLIC_KEY";
var EMAILJS_SERVICE_ID = "YOUR_SERVICE_ID";
var EMAILJS_TEMPLATE_ID = "YOUR_TEMPLATE_ID";

// Initialize EmailJS
(function() {
    try {
        emailjs.init(EMAILJS_PUBLIC_KEY);
        console.log("EmailJS initialized");
    } catch(e) {
        console.log("EmailJS not configured:", e);
    }
})();

// Global variables
var familyContacts = [];
var currentLocationLink = '';
var currentPhotoData = null;
var currentBlobUrl = null;
var pendingReportData = null;

// Sector email mapping
var SECTOR_EMAILS = {
    'Agriculture': 'anilvihari26@gmail.com',
    'Roads': 'roads@gov.in',
    'Healthcare': 'health@gov.in',
    'Education': 'education@gov.in',
    'Environment': 'environment@gov.in',
    'Water': 'water@gov.in',
    'Electricity': 'electricity@gov.in',
    'Waste': 'waste@gov.in'
};

// ====================================
// INITIALIZATION
// ====================================

document.addEventListener('DOMContentLoaded', function() {
    console.log("=== DOM LOADED ===");
    
    var isLoginPage = document.getElementById('loginForm') !== null;
    var isDashboard = document.getElementById('home') !== null;
    
    console.log("Login page:", isLoginPage, "Dashboard:", isDashboard);
    
    // Check authentication
    var user = localStorage.getItem('safeguard_current_user');
    
    if (isDashboard && !user) {
        console.log("Not logged in, redirecting...");
        window.location.href = 'index.html';
        return;
    }
    
    if (isLoginPage && user) {
        console.log("Already logged in, redirecting to dashboard...");
        window.location.href = 'dashboard.html';
        return;
    }
    
    // Initialize dashboard
    if (isDashboard) {
        initDashboard();
    }
    
    console.log("=== APP READY ===");
});

function initDashboard() {
    console.log("Initializing dashboard...");
    
    // Load user info
    var user = JSON.parse(localStorage.getItem('safeguard_current_user'));
    if (user) {
        document.getElementById('userName').textContent = user.name || 'User';
        document.getElementById('settingsUserName').textContent = user.name || '-';
        document.getElementById('settingsUserEmail').textContent = user.email || '-';
    }
    
    // Setup navigation
    var navLinks = document.querySelectorAll('.sidebar-nav a');
    for (var i = 0; i < navLinks.length; i++) {
        navLinks[i].addEventListener('click', function(e) {
            e.preventDefault();
            var pageId = this.getAttribute('data-page');
            showPage(pageId);
        });
    }
    
    // Load user's reports
    loadMyReports();
    
    console.log("Dashboard ready");
}

// ====================================
// NAVIGATION
// ====================================

function showPage(pageId) {
    console.log("Showing page:", pageId);
    
    // Hide all pages
    var pages = document.querySelectorAll('.page');
    for (var i = 0; i < pages.length; i++) {
        pages[i].classList.remove('active');
    }
    
    // Show selected page
    var page = document.getElementById(pageId);
    if (page) {
        page.classList.add('active');
    }
    
    // Update nav
    var navLinks = document.querySelectorAll('.sidebar-nav a');
    for (var i = 0; i < navLinks.length; i++) {
        navLinks[i].classList.remove('active');
        if (navLinks[i].getAttribute('data-page') === pageId) {
            navLinks[i].classList.add('active');
        }
    }
    
    // Update page title
    var titles = {
        'home': 'Report a Problem',
        'myreports': 'My Reports',
        'settings': 'Settings'
    };
    document.getElementById('pageTitle').textContent = titles[pageId] || 'Dashboard';
    
    // Load reports if on myreports page
    if (pageId === 'myreports') {
        loadMyReports();
    }
}

function toggleSidebar() {
    var sidebar = document.getElementById('sidebar');
    if (sidebar) {
        sidebar.classList.toggle('active');
    }
}

// ====================================
// AUTHENTICATION
// ====================================

function loginUser() {
    console.log("=== LOGIN CLICKED ===");
    
    var emailEl = document.getElementById('loginEmail');
    var passwordEl = document.getElementById('loginPassword');
    
    if (!emailEl || !passwordEl) {
        alert('Login form not found!');
        return;
    }
    
    var email = emailEl.value.trim();
    var password = passwordEl.value;
    
    if (!email || !password) {
        alert('Please enter email and password');
        return;
    }
    
    // Check stored users
    var users = [];
    try {
        users = JSON.parse(localStorage.getItem('safeguard_users')) || [];
    } catch(e) { users = []; }
    
    console.log("Stored users:", users.length);
    
    // Find matching user
    for (var i = 0; i < users.length; i++) {
        if (users[i].email === email && users[i].password === password) {
            localStorage.setItem('safeguard_current_user', JSON.stringify(users[i]));
            alert('Login successful!');
            window.location.href = 'dashboard.html';
            return;
        }
    }
    
    // Demo login
    if ((email === 'demo@safety.com' || email === 'demo') && password === 'demo123') {
        localStorage.setItem('safeguard_current_user', JSON.stringify({ name: 'Demo User', email: email }));
        alert('Login successful!');
        window.location.href = 'dashboard.html';
        return;
    }
    
    alert('Invalid login! Use demo@safety.com / demo123');
}

function registerUser() {
    console.log("=== REGISTER CLICKED ===");
    
    var nameEl = document.getElementById('regName');
    var emailEl = document.getElementById('regEmail');
    var mobileEl = document.getElementById('regMobile');
    var passwordEl = document.getElementById('regPassword');
    var confirmEl = document.getElementById('regConfirmPassword');
    
    if (!nameEl || !emailEl || !mobileEl || !passwordEl || !confirmEl) {
        alert('Registration form not found!');
        return;
    }
    
    var name = nameEl.value.trim();
    var email = emailEl.value.trim();
    var mobile = mobileEl.value.trim();
    var password = passwordEl.value;
    var confirm = confirmEl.value;
    
    if (!name || !email || !mobile || !password) {
        alert('Please fill all fields');
        return;
    }
    
    if (password !== confirm) {
        alert('Passwords do not match');
        return;
    }
    
    if (password.length < 6) {
        alert('Password must be at least 6 characters');
        return;
    }
    
    // Get existing users
    var users = [];
    try {
        users = JSON.parse(localStorage.getItem('safeguard_users')) || [];
    } catch(e) { users = []; }
    
    // Check if email exists
    for (var i = 0; i < users.length; i++) {
        if (users[i].email === email) {
            alert('Email already registered');
            return;
        }
    }
    
    // Add new user
    var newUser = {
        id: Date.now(),
        name: name,
        email: email,
        mobile: mobile,
        password: password
    };
    
    users.push(newUser);
    localStorage.setItem('safeguard_users', JSON.stringify(users));
    
    console.log("User registered:", email);
    alert('Registration successful! Please login.');
    
    // Switch to login tab
    switchTab('login');
}

function logout() {
    console.log("=== LOGOUT ===");
    localStorage.removeItem('safeguard_current_user');
    window.location.href = 'index.html';
}

function switchTab(tab) {
    console.log("Switch tab:", tab);
    
    var forms = document.querySelectorAll('.auth-form');
    for (var i = 0; i < forms.length; i++) {
        forms[i].style.display = 'none';
    }
    
    if (tab === 'login') {
        var loginForm = document.getElementById('loginForm');
        if (loginForm) loginForm.style.display = 'block';
    } else if (tab === 'register') {
        var regForm = document.getElementById('registerForm');
        if (regForm) {
            regForm.style.display = 'block';
        } else {
            window.location.href = 'register.html';
            return;
        }
    }
    
    var tabs = document.querySelectorAll('.auth-tab');
    for (var i = 0; i < tabs.length; i++) {
        tabs[i].classList.remove('active');
        if (tabs[i].getAttribute('data-tab') === tab) {
            tabs[i].classList.add('active');
        }
    }
}

function togglePassword(inputId) {
    var input = document.getElementById(inputId);
    if (input) {
        input.type = input.type === 'password' ? 'text' : 'password';
    }
}

function changeLanguage(lang) {
    alert('Language: ' + lang);
}

function handleLogin(e) {
    if (e) e.preventDefault();
    loginUser();
}

function showLoginOTP() {
    var forms = document.querySelectorAll('.auth-form');
    for (var i = 0; i < forms.length; i++) {
        forms[i].style.display = 'none';
    }
    var otpForm = document.getElementById('loginOTPForm');
    if (otpForm) otpForm.style.display = 'block';
}

function showForgotPassword() {
    var forms = document.querySelectorAll('.auth-form');
    for (var i = 0; i < forms.length; i++) {
        forms[i].style.display = 'none';
    }
    var forgotForm = document.getElementById('forgotPasswordForm');
    if (forgotForm) forgotForm.style.display = 'block';
}

function showLoginForm() {
    var forms = document.querySelectorAll('.auth-form');
    for (var i = 0; i < forms.length; i++) {
        forms[i].style.display = 'none';
    }
    var loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.style.display = 'block';
}

function loginWithGoogle() {
    alert('Google login not configured. Please use email login.');
}

function sendLoginOTP() {
    var mobile = document.getElementById('otpMobile').value;
    if (!mobile || mobile.length !== 10) {
        alert('Please enter a valid 10-digit mobile number');
        return;
    }
    alert('OTP sent to ' + mobile);
    document.getElementById('otpTimer').classList.remove('hidden');
    var count = 60;
    var timer = setInterval(function() {
        count--;
        document.getElementById('timerCount').textContent = count;
        if (count <= 0) {
            clearInterval(timer);
            document.getElementById('resendBtn').disabled = false;
        }
    }, 1000);
}

function verifyLoginOTP() {
    var otp = document.getElementById('loginOtp').value;
    if (!otp || otp.length !== 6) {
        alert('Please enter valid 6-digit OTP');
        return;
    }
    localStorage.setItem('safeguard_current_user', JSON.stringify({ name: 'OTP User', email: 'otp@user.com' }));
    alert('Login successful!');
    window.location.href = 'dashboard.html';
}

function resendLoginOTP() {
    sendLoginOTP();
    document.getElementById('resendBtn').disabled = true;
}

function resetPassword() {
    var email = document.getElementById('forgotEmail').value;
    if (!email) {
        alert('Please enter your email or mobile number');
        return;
    }
    alert('Password reset link sent to ' + email);
    showLoginForm();
}

function handleRegister(e) {
    if (e) e.preventDefault();
    registerUser();
}

// ====================================
// REPORT FORM
// ====================================

function openReportForm(sector) {
    console.log("Opening report form for:", sector);
    
    // Set the sector
    var sectorSelect = document.getElementById('reportSector');
    if (sectorSelect) {
        sectorSelect.value = sector;
    }
    
    // Clear previous form
    var form = document.getElementById('reportForm');
    if (form) {
        form.reset();
    }
    
    // Clear location and file
    document.getElementById('locationInfo').innerHTML = '';
    document.getElementById('reportLat').value = '';
    document.getElementById('reportLng').value = '';
    document.getElementById('reportLocation').value = '';
    document.getElementById('filePreview').innerHTML = '';
    currentPhotoData = null;
    currentBlobUrl = null;
    
    // Show modal
    var modal = document.getElementById('reportModal');
    if (modal) {
        modal.classList.add('active');
    }
}

function closeReportForm() {
    var modal = document.getElementById('reportModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

function getLocation() {
    console.log("Getting location...");
    
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                var lat = position.coords.latitude;
                var lng = position.coords.longitude;
                var locationLink = "https://maps.google.com/?q=" + lat + "," + lng;
                
                document.getElementById('reportLat').value = lat;
                document.getElementById('reportLng').value = lng;
                document.getElementById('reportLocation').value = locationLink;
                
                document.getElementById('locationInfo').innerHTML = 
                    '<div class="location-success">' +
                    '<i class="fas fa-check-circle"></i> Location detected!' +
                    '<br><small>Lat: ' + lat.toFixed(6) + ', Lng: ' + lng.toFixed(6) + '</small>' +
                    '</div>';
                
                console.log("Location obtained:", lat, lng);
            },
            function(error) {
                document.getElementById('locationInfo').innerHTML = 
                    '<div class="location-error">' +
                    '<i class="fas fa-exclamation-triangle"></i> Could not get location. Please enable GPS.' +
                    '</div>';
                console.error("Location error:", error);
            }
        );
    } else {
        document.getElementById('locationInfo').innerHTML = 
            '<div class="location-error">' +
            '<i class="fas fa-exclamation-triangle"></i> Geolocation not supported.' +
            '</div>';
    }
}

function previewFile(input) {
    console.log("File selected");
    
    var file = input.files[0];
    if (!file) return;
    
    var preview = document.getElementById('filePreview');
    var reader = new FileReader();
    
    // Create blob URL for the file
    var blobUrl = URL.createObjectURL(file);
    
    reader.onload = function(e) {
        currentPhotoData = e.target.result;
        currentBlobUrl = blobUrl;
        
        if (file.type.startsWith('image/')) {
            preview.innerHTML = '<img src="' + e.target.result + '" style="max-width:100%;max-height:200px;border-radius:8px;">';
        } else if (file.type.startsWith('video/')) {
            preview.innerHTML = '<video src="' + e.target.result + '" controls style="max-width:100%;max-height:200px;border-radius:8px;"></video>';
        }
        
        preview.innerHTML += '<button type="button" onclick="clearFile()" style="margin-top:10px;padding:5px 10px;background:#e74c3c;color:white;border:none;border-radius:5px;cursor:pointer;">Remove</button>';
    };
    
    reader.readAsDataURL(file);
}

function clearFile() {
    currentPhotoData = null;
    currentBlobUrl = null;
    document.getElementById('reportFile').value = '';
    document.getElementById('filePreview').innerHTML = '';
}

function submitReport(e) {
    if (e) e.preventDefault();
    
    console.log("=== SUBMITTING REPORT ===");
    
    var sector = document.getElementById('reportSector').value;
    var title = document.getElementById('reportTitle').value.trim();
    var description = document.getElementById('reportDescription').value.trim();
    
    if (!sector || !title || !description) {
        alert('Please fill all required fields');
        return;
    }
    
    // Get the uploaded file
    var fileInput = document.getElementById('reportFile');
    var file = fileInput ? fileInput.files[0] : null;
    
    // Check if photo is uploaded (Step 8 - Error Handling)
    if (!file) {
        alert("Please upload a photo before submitting the report.");
        return;
    }
    
    // Get current user
    var user = JSON.parse(localStorage.getItem('safeguard_current_user'));
    var userName = user ? user.name : 'Anonymous';
    var userEmail = user ? user.email : '';
    
    // Function to proceed with submission after getting location
    function proceedWithSubmission(lat, lng, fileBase64) {
        var locationLink = "https://maps.google.com/?q=" + lat + "," + lng;
        
        // Create report object
        var report = {
            id: Date.now(),
            sector: sector,
            title: title,
            description: description,
            location: locationLink,
            lat: lat,
            lng: lng,
            hasAttachment: currentPhotoData !== null,
            attachmentData: currentPhotoData,
            fileUrl: currentBlobUrl,
            userName: userName,
            userEmail: userEmail,
            status: 'Pending',
            date: new Date().toLocaleString()
        };
        
        // Save to localStorage
        var reports = [];
        try {
            reports = JSON.parse(localStorage.getItem('sector_reports')) || [];
        } catch(e) { reports = []; }
        
        reports.unshift(report);
        localStorage.setItem('sector_reports', JSON.stringify(reports));
        
        console.log("Report saved:", report);
        
        // Store pending report data for mail platform selection
        pendingReportData = {
            report: report,
            fileBase64: fileBase64
        };
        
        // Close report form modal
        closeReportForm();
        
        // Open mail platform selection modal
        openMailPlatformModal();
        
        // Show success message
        alert('Report saved! Now choose your mail platform to send.');
        
        // Navigate to my reports
        showPage('myreports');
    }
    
    // Function to convert file to base64
    function convertFileToBase64(file, callback) {
        if (!file) {
            callback(null);
            return;
        }
        
        var reader = new FileReader();
        reader.onload = function(e) {
            callback(e.target.result);
        };
        reader.onerror = function() {
            console.error("Error reading file");
            callback(null);
        };
        reader.readAsDataURL(file);
    }
    
    // Force location detection before submitting
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                // Location detected - convert file to base64 then proceed
                var lat = position.coords.latitude;
                var lng = position.coords.longitude;
                
                convertFileToBase64(file, function(fileBase64) {
                    proceedWithSubmission(lat, lng, fileBase64);
                });
            },
            function(error) {
                // Location denied - stop submission (Step 8)
                alert("Please enable location access to submit report.");
                return;
            }
        );
    } else {
        alert("Please enable location access to submit report.");
        return;
    }
}

function sendEmailToAuthority(report, fileBase64) {
    var email = SECTOR_EMAILS[report.sector];
    if (!email) return;
    
    var templateParams = {
        sector: report.sector,
        title: report.title,
        description: report.description,
        location: report.location,
        user: report.userName,
        date: report.date,
        to_email: email
    };
    
    // Add attachment if exists
    if (report.hasAttachment && fileBase64) {
        templateParams.attachment = fileBase64;
    }
    
    // Send email using EmailJS
    emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
        .then(function(response) {
            console.log("Email sent successfully!", response);
        }, function(error) {
            console.log("EmailJS error:", error);
            // Fallback to mailto if EmailJS fails
            sendEmailFallback(report);
        });
}

// Fallback to mailto if EmailJS fails
function sendEmailFallback(report) {
    var email = SECTOR_EMAILS[report.sector];
    if (!email) return;
    
    var subject = 'New ' + report.sector + ' Problem Report';
    var locationLink = report.location;
    
    var photoSection = '';
    if (report.hasAttachment && report.fileUrl) {
        photoSection = '\n\nPHOTO/VIDEO:\n' + report.fileUrl;
    }
    
    var message = 'SECTOR: ' + report.sector +
                  '\n\nTITLE: ' + report.title +
                  '\n\nDESCRIPTION: ' + report.description +
                  photoSection +
                  '\n\nLOCATION:\n' + locationLink +
                  '\n\nREPORTED BY: ' + report.userName +
                  '\n\nDATE: ' + report.date +
                  '\n\nSTATUS: Pending';
    
    var mailtoLink = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message);
    window.location.href = mailtoLink;
}

// ====================================
// MAIL PLATFORM SELECTION
// ====================================

function openMailPlatformModal() {
    var modal = document.getElementById('mailPlatformModal');
    if (modal) {
        modal.classList.add('active');
    }
}

function closeMailPlatformModal() {
    var modal = document.getElementById('mailPlatformModal');
    if (modal) {
        modal.classList.remove('active');
    }
    pendingReportData = null;
}

function getEmailBody(report, includeAttachmentNote) {
    var note = '';
    if (includeAttachmentNote) {
        note = '\n\n*** IMPORTANT: Please attach the photo/video manually to this email ***';
    }
    
    return 'SECTOR: ' + report.sector +
           '\n\nTITLE: ' + report.title +
           '\n\nDESCRIPTION: ' + report.description +
           note +
           '\n\nLOCATION:\n' + report.location +
           '\n\nREPORTED BY: ' + report.userName +
           '\n\nDATE: ' + report.date +
           '\n\nSTATUS: Pending';
}

function sendViaGmail() {
    if (!pendingReportData) return;
    
    var report = pendingReportData.report;
    var email = SECTOR_EMAILS[report.sector];
    var subject = 'New ' + report.sector + ' Problem Report';
    var body = getEmailBody(report, true); // Include note to attach manually
    
    var gmailLink = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(email) + 
                    '&su=' + encodeURIComponent(subject) + 
                    '&body=' + encodeURIComponent(body);
    
    window.open(gmailLink, "_blank");
    closeMailPlatformModal();
}

function sendViaOutlook() {
    if (!pendingReportData) return;
    
    var report = pendingReportData.report;
    var email = SECTOR_EMAILS[report.sector];
    var subject = 'New ' + report.sector + ' Problem Report';
    var body = getEmailBody(report, true); // Include note to attach manually
    
    var outlookLink = 'https://outlook.live.com/mail/0/deeplink/compose?to=' + encodeURIComponent(email) + 
                      '&subject=' + encodeURIComponent(subject) + 
                      '&body=' + encodeURIComponent(body);
    
    window.open(outlookLink, "_blank");
    closeMailPlatformModal();
}

function sendViaYahoo() {
    if (!pendingReportData) return;
    
    var report = pendingReportData.report;
    var email = SECTOR_EMAILS[report.sector];
    var subject = 'New ' + report.sector + ' Problem Report';
    var body = getEmailBody(report, true); // Include note to attach manually
    
    var yahooLink = 'https://compose.mail.yahoo.com/?to=' + encodeURIComponent(email) + 
                    '&subject=' + encodeURIComponent(subject) + 
                    '&body=' + encodeURIComponent(body);
    
    window.open(yahooLink, "_blank");
    closeMailPlatformModal();
}

function sendViaDefaultMail() {
    if (!pendingReportData) return;
    
    var report = pendingReportData.report;
    var email = SECTOR_EMAILS[report.sector];
    var subject = 'New ' + report.sector + ' Problem Report';
    var body = getEmailBody(report, true); // Include note to attach manually
    
    var mailtoLink = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    window.open(mailtoLink, "_blank");
    closeMailPlatformModal();
}

function sendViaEmailJS() {
    if (!pendingReportData) return;
    
    var report = pendingReportData.report;
    var fileBase64 = pendingReportData.fileBase64;
    var email = SECTOR_EMAILS[report.sector];
    
    var templateParams = {
        sector: report.sector,
        title: report.title,
        description: report.description,
        location: report.location,
        user: report.userName,
        date: report.date,
        to_email: email
    };
    
    // Add attachment if exists - EmailJS sends image directly!
    if (report.hasAttachment && fileBase64) {
        templateParams.attachment = fileBase64;
    }
    
    // Send via EmailJS
    emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
        .then(function(response) {
            console.log("Email sent successfully!", response);
            alert('Report submitted and email sent successfully with image attachment!');
            closeMailPlatformModal();
        }, function(error) {
            console.log("EmailJS error:", error);
            alert('Failed to send email via EmailJS. Please try another platform.');
        });
}

// ====================================
// MY REPORTS
// ====================================

function loadMyReports() {
    console.log("Loading my reports...");
    
    var list = document.getElementById('myReportsList');
    if (!list) return;
    
    var reports = [];
    try {
        reports = JSON.parse(localStorage.getItem('sector_reports')) || [];
    } catch(e) { reports = []; }
    
    var user = JSON.parse(localStorage.getItem('safeguard_current_user'));
    var userEmail = user ? user.email : '';
    
    // Filter reports by current user
    var myReports = reports.filter(function(r) {
        return r.userEmail === userEmail;
    });
    
    if (myReports.length === 0) {
        list.innerHTML = '<div class="empty-state">' +
            '<i class="fas fa-folder-open"></i>' +
            '<p>No reports yet</p>' +
            '<p>Go to Home to report a problem</p>' +
            '</div>';
        return;
    }
    
    var sectorColors = {
        'Agriculture': '#27ae60',
        'Roads': '#f39c12',
        'Healthcare': '#e74c3c',
        'Education': '#9b59b6',
        'Environment': '#1abc9c',
        'Water': '#3498db',
        'Electricity': '#f1c40f',
        'Waste': '#95a5a6'
    };
    
    var html = '';
    for (var i = 0; i < myReports.length; i++) {
        var r = myReports[i];
        var color = sectorColors[r.sector] || '#666';
        
        var attachmentHtml = '';
        if (r.hasAttachment && r.attachmentData) {
            if (r.attachmentData.startsWith('data:image')) {
                attachmentHtml = '<div class="report-media"><img src="' + r.attachmentData + '" alt="Attached image"></div>';
            } else if (r.attachmentData.startsWith('data:video')) {
                attachmentHtml = '<div class="report-media"><video src="' + r.attachmentData + '" controls></video></div>';
            }
        }
        
        html += '<div class="report-card">';
        html += '<div class="report-header">';
        html += '<span class="report-sector" style="background:' + color + ';">' + r.sector + '</span>';
        html += '<span class="report-status">' + r.status + '</span>';
        html += '</div>';
        html += '<h3>' + r.title + '</h3>';
        html += '<p>' + r.description + '</p>';
        html += attachmentHtml;
        html += '<div class="report-meta">';
        html += '<span><i class="fas fa-calendar"></i> ' + r.date + '</span>';
        if (r.hasAttachment) {
            html += '<span><i class="fas fa-paperclip"></i> Attached</span>';
        }
        html += '</div>';
        html += '<div class="report-location">' +
            '<i class="fas fa-map-marker-alt"></i> <a href="' + r.location + '" target="_blank">View on Map</a>' +
            '</div>';
        html += '<div class="report-actions">';
        html += '<button class="btn-delete" onclick="deleteReport(' + r.id + ')"><i class="fas fa-trash"></i> Delete</button>';
        html += '</div>';
        html += '</div>';
    }
    
    list.innerHTML = html;
}

function deleteReport(reportId) {
    if (!confirm('Are you sure you want to delete this report?')) {
        return;
    }
    
    var reports = [];
    try {
        reports = JSON.parse(localStorage.getItem('sector_reports')) || [];
    } catch(e) { reports = []; }
    
    // Remove the report with matching ID
    reports = reports.filter(function(r) {
        return r.id !== reportId;
    });
    
    localStorage.setItem('sector_reports', JSON.stringify(reports));
    
    // Reload the reports list
    loadMyReports();
    
    alert('Report deleted successfully.');
}

console.log("=== SCRIPT COMPLETE ===");
