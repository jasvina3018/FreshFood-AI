// ============================================================
//  FreshAI — script.js
//  Firebase Auth + Firestore (no Node.js needed)
// ============================================================

// ── 1. Firebase Config ──────────────────────────────────────
const firebaseConfig = {
  apiKey:            "AIzaSyAShXMdqbcbbdcAiAwgmErGV1X7f4ndf-M",
  authDomain:        "freshai-a52c6.firebaseapp.com",
  projectId:         "freshai-a52c6",
  storageBucket:     "freshai-a52c6.firebasestorage.app",
  messagingSenderId: "830356084128",
  appId:             "1:830356084128:web:593ee325b29ab02723c0c5",
  measurementId:     "G-W99NKGK6WQ"
};

// ── 2. Initialize Firebase ──────────────────────────────────
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db   = firebase.firestore();

// ── 3. Screen Navigation ────────────────────────────────────
function openScreen(id) {
  // Hide all screens
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  // Show target screen
  document.getElementById(id).classList.add('active');
}

// ── 4. Toast Notification ───────────────────────────────────
function showToast(msg) {
  // Try to use existing toast element, else use alert
  const toast = document.getElementById('toast');
  if (toast) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
  } else {
    alert(msg);
  }
}

// ── 5. Firebase Error Messages ──────────────────────────────
function friendlyError(code) {
  const errors = {
    'auth/email-already-in-use':   '⚠️ Email already registered. Please login.',
    'auth/invalid-email':          '⚠️ Invalid email address.',
    'auth/weak-password':          '⚠️ Password must be at least 6 characters.',
    'auth/user-not-found':         '⚠️ No account found with this email.',
    'auth/wrong-password':         '❌ Incorrect password. Try again.',
    'auth/invalid-credential':     '❌ Incorrect email or password.',
    'auth/too-many-requests':      '⏳ Too many attempts. Try again later.',
    'auth/network-request-failed': '🌐 Network error. Check your connection.',
  };
  return errors[code] || '❌ Error: ' + code;
}

// ── 6. Button Loading State ─────────────────────────────────
function setBtn(id, loading, label) {
  const btn = document.getElementById(id);
  if (!btn) return;
  btn.disabled    = loading;
  btn.textContent = loading ? 'Please wait…' : label;
  btn.style.opacity = loading ? '0.7' : '1';
}

// ============================================================
//  REGISTER — Create new account
// ============================================================
async function register() {
  const name     = document.getElementById('registerName').value.trim();
  const email    = document.getElementById('registerEmail').value.trim();
  const password = document.getElementById('registerPassword').value;

  // Validation
  if (!name)     return showToast('⚠️ Please enter your name');
  if (!email)    return showToast('⚠️ Please enter your email');
  if (!password) return showToast('⚠️ Please enter a password');
  if (password.length < 6) return showToast('⚠️ Password must be at least 6 characters');

  setBtn('registerBtn', true, 'Register');

  try {
    // Create user in Firebase Auth
    const cred = await auth.createUserWithEmailAndPassword(email, password);

    // Save display name
    await cred.user.updateProfile({ displayName: name });

    // Save user details to Firestore
    await db.collection('users').doc(cred.user.uid).set({
      name:      name,
      email:     email,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    showToast('🎉 Account created successfully! Please login.');

    // Clear fields
    document.getElementById('registerName').value     = '';
    document.getElementById('registerEmail').value    = '';
    document.getElementById('registerPassword').value = '';

    // Go back to login after 2 seconds
    setTimeout(() => openScreen('loginScreen'), 2000);

  } catch (err) {
    console.error('Register error:', err);
    showToast(friendlyError(err.code));
  } finally {
    setBtn('registerBtn', false, 'Register');
  }
}

// ============================================================
//  LOGIN — Sign in existing user
// ============================================================
async function login() {
  const email    = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  if (!email)    return showToast('⚠️ Please enter your email');
  if (!password) return showToast('⚠️ Please enter your password');

  setBtn('loginBtn', true, 'Login');

  try {
    const cred = await auth.signInWithEmailAndPassword(email, password);
    const name = cred.user.displayName || email;

    showToast('✅ Welcome back, ' + name + '!');

    // Clear fields
    document.getElementById('loginEmail').value    = '';
    document.getElementById('loginPassword').value = '';

    // ✅ Redirect to dashboard after login
    setTimeout(() => {

    openScreen('dashboardScreen');

}, 1500);

  } catch (err) {
    console.error('Login error:', err);
    showToast(friendlyError(err.code));
  } finally {
    setBtn('loginBtn', false, 'Login');
  }
}

// ============================================================
//  FORGOT PASSWORD — Send reset email
// ============================================================
async function sendOTP() {
  const email = document.getElementById('forgotEmail').value.trim();

  if (!email) return showToast('⚠️ Please enter your registered email');

  setBtn('sendOtpBtn', true, 'Send OTP');

  try {
    await auth.sendPasswordResetEmail(email);
    showToast('📧 Password reset email sent to ' + email + '! Check your inbox.');

    // Move to OTP screen
    setTimeout(() => openScreen('otpScreen'), 1500);

  } catch (err) {
    console.error('Send OTP error:', err);
    showToast(friendlyError(err.code));
  } finally {
    setBtn('sendOtpBtn', false, 'Send OTP');
  }
}

// ============================================================
//  VERIFY OTP — Firebase uses email link (not numeric OTP)
// ============================================================
function verifyOTP() {
  showToast('✅ Please click the reset link sent to your email to set a new password.');
  setTimeout(() => openScreen('loginScreen'), 2500);
}

// ============================================================
//  RESET PASSWORD — Update password (if user is signed in)
// ============================================================
async function resetPassword() {
  const newPass     = document.getElementById('newPassword').value;
  const confirmPass = document.getElementById('confirmPassword').value;

  if (!newPass)          return showToast('⚠️ Please enter a new password');
  if (!confirmPass)      return showToast('⚠️ Please confirm your password');
  if (newPass !== confirmPass) return showToast('❌ Passwords do not match');
  if (newPass.length < 6)     return showToast('⚠️ Password must be at least 6 characters');

  setBtn('resetBtn', true, 'Save Password');

  try {
    const user = auth.currentUser;
    if (user) {
      await user.updatePassword(newPass);
      showToast('🎉 Password updated successfully! Please login.');
    } else {
      showToast('✅ Use the link in your email to complete password reset.');
    }

    document.getElementById('newPassword').value     = '';
    document.getElementById('confirmPassword').value = '';

    setTimeout(() => openScreen('loginScreen'), 2000);

  } catch (err) {
    console.error('Reset error:', err);
    showToast(friendlyError(err.code));
  } finally {
    setBtn('resetBtn', false, 'Save Password');
  }
}

// ============================================================
//  AUTO REDIRECT — If already logged in, go to dashboard
// ============================================================
auth.onAuthStateChanged(user => {
  if (user) {
    console.log('Logged in as:', user.email);
    // Uncomment below line to auto-redirect if already logged in
    // window.location.href = 'dashboard.html';
  }
});