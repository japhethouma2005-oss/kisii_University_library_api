
/* =========================================================
   KISII UNIVERSITY LIBRARY MANAGEMENT SYSTEM
   STUDENT REGISTRATION JAVASCRIPT
   FRONTEND DEMONSTRATION MODE
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    // GET HTML ELEMENTS
    const registerForm = document.getElementById("registerForm");

    const fullName = document.getElementById("fullName");
    const admissionNumber = document.getElementById("admissionNumber");
    const email = document.getElementById("email");
    const phone = document.getElementById("phone");
    const course = document.getElementById("course");
    const department = document.getElementById("department");
    const password = document.getElementById("password");
    const confirmPassword = document.getElementById("confirmPassword");
    const terms = document.getElementById("terms");

    const registerButton = document.getElementById("registerButton");
    const registerMessage = document.getElementById("registerMessage");

    // TEMPORARY STORAGE KEY
    const STORAGE_KEY = "kisiiLibraryDemoAccounts";

    // DISPLAY MESSAGES
    function showMessage(message, type) {

        if (!registerMessage) {
            alert(message);
            return;
        }

        registerMessage.textContent = message;
        registerMessage.className = "message " + type;
        registerMessage.style.display = "block";
    }

    // CLEAR PREVIOUS MESSAGE
    function clearMessage() {

        if (registerMessage) {
            registerMessage.textContent = "";
            registerMessage.style.display = "none";
            registerMessage.className = "message";
        }
    }

    // GET SAVED DEMONSTRATION ACCOUNTS
    function getAccounts() {

        try {
            const savedAccounts = localStorage.getItem(STORAGE_KEY);

            return savedAccounts ? JSON.parse(savedAccounts) : [];

        } catch (error) {

            console.error("Unable to read saved accounts:", error);
            return [];
        }
    }

    // SAVE DEMONSTRATION ACCOUNTS
    function saveAccounts(accounts) {

        localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
    }

    // VALIDATE EMAIL
    function isValidEmail(value) {

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        return emailPattern.test(value);
    }

    // VALIDATE KENYAN PHONE NUMBER
    function isValidPhone(value) {

        const cleanedPhone = value.replace(/[\s-]/g, "");

        const phonePattern = /^(?:\+254|254|0)7\d{8}$/;

        return phonePattern.test(cleanedPhone);
    }

    // HANDLE REGISTRATION
    if (registerForm) {

        registerForm.addEventListener("submit", function (event) {

            event.preventDefault();

            clearMessage();

            // GET FORM VALUES
            const studentName = fullName.value.trim();
            const studentAdmission = admissionNumber.value.trim().toUpperCase();
            const studentEmail = email.value.trim().toLowerCase();
            const studentPhone = phone.value.trim();
            const studentCourse = course.value.trim();
            const studentDepartment = department.value.trim();
            const studentPassword = password.value;
            const studentConfirmPassword = confirmPassword.value;

            // CHECK REQUIRED FIELDS
            if (
                !studentName ||
                !studentAdmission ||
                !studentEmail ||
                !studentPhone ||
                !studentCourse ||
                !studentDepartment ||
                !studentPassword ||
                !studentConfirmPassword
            ) {

                showMessage("Please fill in all required fields.", "error");
                return;
            }

            // VALIDATE FULL NAME
            if (studentName.length < 3) {

                showMessage("Please enter a valid full name.", "error");
                fullName.focus();
                return;
            }

            // VALIDATE ADMISSION NUMBER
            if (studentAdmission.length < 3) {

                showMessage("Please enter a valid admission number.", "error");
                admissionNumber.focus();
                return;
            }

            // VALIDATE EMAIL
            if (!isValidEmail(studentEmail)) {

                showMessage("Please enter a valid email address.", "error");
                email.focus();
                return;
            }

            // VALIDATE PHONE
            if (!isValidPhone(studentPhone)) {

                showMessage(
                    "Please enter a valid Kenyan phone number, for example 0712345678.",
                    "error"
                );

                phone.focus();
                return;
            }

            // VALIDATE PASSWORD LENGTH
            if (studentPassword.length < 8) {

                showMessage(
                    "Your password must contain at least 8 characters.",
                    "error"
                );

                password.focus();
                return;
            }

            // CHECK PASSWORD MATCH
            if (studentPassword !== studentConfirmPassword) {

                showMessage("Your passwords do not match.", "error");
                confirmPassword.focus();
                return;
            }

            // CHECK TERMS AND CONDITIONS
            if (!terms || !terms.checked) {

                showMessage(
                    "Please accept the terms and conditions before registering.",
                    "error"
                );

                return;
            }

            // CHECK EXISTING ACCOUNTS
            const accounts = getAccounts();

            const existingAccount = accounts.find(function (account) {

                return account.admissionNumber === studentAdmission;
            });

            if (existingAccount) {

                showMessage(
                    "An account with this admission number already exists.",
                    "error"
                );

                admissionNumber.focus();
                return;
            }

            // CREATE TEMPORARY DEMONSTRATION ACCOUNT
            const newAccount = {

                id: Date.now(),

                fullName: studentName,

                admissionNumber: studentAdmission,

                email: studentEmail,

                phone: studentPhone,

                course: studentCourse,

                department: studentDepartment,

                password: studentPassword,

                accountType: "STUDENT",

                createdAt: new Date().toISOString()
            };

            // SAVE ACCOUNT
            try {

                accounts.push(newAccount);

                saveAccounts(accounts);

                showMessage(
                    "Registration successful! Redirecting to login...",
                    "success"
                );

                if (registerButton) {
                    registerButton.disabled = true;
                    registerButton.textContent = "Registration Successful";
                }

                // REDIRECT TO LOGIN PAGE
                setTimeout(function () {

                    window.location.href = "../login.html";

                }, 1800);

            } catch (error) {

                console.error("Registration error:", error);

                showMessage(
                    "Registration could not be completed. Please try again.",
                    "error"
                );
            }

        });

    } else {

        console.error("Registration form with ID 'registerForm' was not found.");
    }

});
