
/* ============================================
   KISII UNIVERSITY LIBRARY MANAGEMENT SYSTEM
   LOGIN JAVASCRIPT
   ============================================ */

// Get HTML elements
const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const loginButton = document.getElementById("loginButton");
const togglePassword = document.getElementById("togglePassword");
const loginMessage = document.getElementById("loginMessage");
const rememberMe = document.getElementById("rememberMe");
const forgotPassword = document.getElementById("forgotPassword");


// ============================================
// 1. DISPLAY MESSAGES
// ============================================

function showMessage(message, type) {

    if (!loginMessage) {
        return;
    }

    loginMessage.textContent = message;

    loginMessage.className =
        type === "success"
            ? "success-message"
            : "error-message";
}


// ============================================
// 2. CLEAR MESSAGES
// ============================================

function clearMessage() {

    if (!loginMessage) {
        return;
    }

    loginMessage.textContent = "";
    loginMessage.className = "";
}


// ============================================
// 3. PASSWORD VISIBILITY
// ============================================

if (togglePassword && passwordInput) {

    togglePassword.addEventListener("click", function () {

        if (passwordInput.type === "password") {

            passwordInput.type = "text";
            togglePassword.textContent = "Hide";

        } else {

            passwordInput.type = "password";
            togglePassword.textContent = "Show";

        }

    });

}


// ============================================
// 4. LOGIN FORM SUBMISSION
// ============================================

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        clearMessage();

        const username = usernameInput.value.trim();
        const password = passwordInput.value;

        // Validate username
        if (username === "") {

            showMessage(
                "Please enter your username or admission number.",
                "error"
            );

            usernameInput.focus();
            return;
        }

        // Validate password
        if (password.trim() === "") {

            showMessage(
                "Please enter your password.",
                "error"
            );

            passwordInput.focus();
            return;
        }

        // Validate minimum password length
        if (password.length < 6) {

            showMessage(
                "Your password must contain at least 6 characters.",
                "error"
            );

            passwordInput.focus();
            return;
        }

        // Check whether the API connection layer exists
        if (typeof Api === "undefined" || typeof Api.login !== "function") {

            showMessage(
                "The API connection is not loaded. Please check api.js.",
                "error"
            );

            return;
        }

        // Prevent multiple login submissions
        if (loginButton) {

            loginButton.disabled = true;
            loginButton.textContent = "Signing in...";

        }

        try {

            // Authenticate through the shared API connection
            const result = await Api.login(username, password);

            // Confirm that the server returned a response
            if (!result) {

                throw new Error(
                    "The server did not return a valid login response."
                );

            }

            // Confirm that an authentication token was received
            if (!result.accessToken) {

                throw new Error(
                    "Login response did not contain an access token. Please contact the backend team."
                );

            }

            // Remember username only, never password
            if (rememberMe && rememberMe.checked) {

                localStorage.setItem(
                    "libraryUsername",
                    username
                );

            } else {

                localStorage.removeItem("libraryUsername");

            }

            // Display success message
            showMessage(
                "Login successful! Redirecting to dashboard...",
                "success"
            );

            // Redirect to the actual dashboard
            setTimeout(function () {

                window.location.href = "index.html";

            }, 1000);

        } catch (error) {

            console.error("Login error:", error);

            showMessage(
                error.message || "Unable to log in. Please try again.",
                "error"
            );

        } finally {

            if (loginButton) {

                loginButton.disabled = false;
                loginButton.textContent = "Sign In";

            }

        }

    });

}


// ============================================
// 5. RESTORE REMEMBERED USERNAME
// ============================================

document.addEventListener("DOMContentLoaded", function () {

    const savedUsername = localStorage.getItem("libraryUsername");

    if (savedUsername && usernameInput) {

        usernameInput.value = savedUsername;

        if (rememberMe) {
            rememberMe.checked = true;
        }

    }

});


// ============================================
// 6. FORGOT PASSWORD
// ============================================

if (forgotPassword) {

    forgotPassword.addEventListener("click", function (event) {

        event.preventDefault();

        showMessage(
            "Please contact the library administrator for password assistance.",
            "error"
        );

    });

}
