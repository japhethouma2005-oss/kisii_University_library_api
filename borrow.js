
/* =====================================================
   KISII UNIVERSITY LIBRARY MANAGEMENT SYSTEM
   BORROW BOOKS JAVASCRIPT
   API INTEGRATION
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    // ================================================
    // GET HTML ELEMENTS
    // ================================================

    const borrowModal = document.getElementById("borrowModal");
    const openBorrowModal = document.getElementById("openBorrowModal");
    const closeBorrowModal = document.getElementById("closeBorrowModal");
    const cancelBorrow = document.getElementById("cancelBorrow");

    const borrowForm = document.getElementById("borrowForm");
    const studentIdInput = document.getElementById("studentId");
    const bookIdInput = document.getElementById("bookId");
    const borrowDateInput = document.getElementById("borrowDate");
    const dueDateInput = document.getElementById("dueDate");

    const borrowMessage = document.getElementById("borrowMessage");
    const submitBorrow = document.getElementById("submitBorrow");

    const searchInput = document.getElementById("searchBorrowings");
    const statusFilter = document.getElementById("statusFilter");

    const borrowingsTableBody =
        document.getElementById("borrowingsTableBody");

    const totalBorrowings =
        document.getElementById("totalBorrowings");

    const activeBorrowings =
        document.getElementById("activeBorrowings");

    const pendingReturns =
        document.getElementById("pendingReturns");

    const overdueBorrowings =
        document.getElementById("overdueBorrowings");

    const recordCount = document.getElementById("recordCount");

    const logoutLink = document.getElementById("logoutLink");

    // ================================================
    // PAGE DATA
    // ================================================

    let allBorrowings = [];

    // ================================================
    // CHECK REQUIRED ELEMENTS
    // ================================================

    if (
        !borrowForm ||
        !borrowModal ||
        !borrowingsTableBody ||
        !openBorrowModal
    ) {
        console.error("Borrow Books page elements are missing.");
        return;
    }

    // ================================================
    // CHECK API CONNECTION LAYER
    // ================================================

    if (typeof Api === "undefined") {
        showTableMessage(
            "API connection file was not loaded. Check the api.js script path."
        );
        return;
    }

    // ================================================
    // HELPER FUNCTIONS
    // ================================================

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (character) {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];
        });
    }

    function showMessage(message, type) {
        if (!borrowMessage) return;

        borrowMessage.textContent = message;
        borrowMessage.className = "form-message " + type;
    }

    function clearMessage() {
        if (!borrowMessage) return;

        borrowMessage.textContent = "";
        borrowMessage.className = "form-message";
    }

    function showTableMessage(message) {
        borrowingsTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    ${escapeHTML(message)}
                </td>
            </tr>
        `;
    }

    function getResponseData(response) {
        if (response && response.data !== undefined) {
            return response.data;
        }

        return response;
    }

    function getBorrowingArray(response) {
        let result = getResponseData(response);

        if (result && Array.isArray(result.data)) {
            return result.data;
        }

        if (Array.isArray(result)) {
            return result;
        }

        if (result && Array.isArray(result.loans)) {
            return result.loans;
        }

        return [];
    }

    function formatDate(dateValue) {
        if (!dateValue) {
            return "Not available";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Not available";
        }

        return date.toLocaleDateString("en-KE", {
            year: "numeric",
            month: "short",
            day: "numeric"
        });
    }

    function getStatus(loan) {
        const status = String(loan.status || "").toLowerCase();

        if (status === "returned" || loan.returnedAt) {
            return "returned";
        }

        if (status === "overdue") {
            return "overdue";
        }

        if (
            loan.dueAt &&
            new Date(loan.dueAt).getTime() < Date.now()
        ) {
            return "overdue";
        }

        return "active";
    }

    function getStatusLabel(status) {
        const labels = {
            active: "Active",
            returned: "Returned",
            overdue: "Overdue"
        };

        return labels[status] || status;
    }

    // ================================================
    // MODAL MANAGEMENT
    // ================================================

    function openModal() {
        borrowModal.classList.add("show");
        clearMessage();

        borrowForm.reset();

        // The API assigns official borrowing dates.
        if (borrowDateInput) {
            borrowDateInput.type = "text";
            borrowDateInput.value = "Assigned by library API";
            borrowDateInput.readOnly = true;
            borrowDateInput.required = false;
        }

        if (dueDateInput) {
            dueDateInput.type = "text";
            dueDateInput.value = "Assigned by library API";
            dueDateInput.readOnly = true;
            dueDateInput.required = false;
        }

        studentIdInput.focus();
    }

    function closeModal() {
        borrowModal.classList.remove("show");
        borrowForm.reset();
        clearMessage();
    }

    openBorrowModal.addEventListener("click", openModal);

    if (closeBorrowModal) {
        closeBorrowModal.addEventListener("click", closeModal);
    }

    if (cancelBorrow) {
        cancelBorrow.addEventListener("click", closeModal);
    }

    borrowModal.addEventListener("click", function (event) {
        if (event.target === borrowModal) {
            closeModal();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (
            event.key === "Escape" &&
            borrowModal.classList.contains("show")
        ) {
            closeModal();
        }
    });

    // ================================================
    // UPDATE STATISTICS
    // ================================================

    function updateStatistics(borrowings) {
        const total = borrowings.length;

        const active = borrowings.filter(function (loan) {
            return getStatus(loan) === "active";
        }).length;

        const returned = borrowings.filter(function (loan) {
            return getStatus(loan) === "returned";
        }).length;

        const overdue = borrowings.filter(function (loan) {
            return getStatus(loan) === "overdue";
        }).length;

        if (totalBorrowings) {
            totalBorrowings.textContent = total;
        }

        if (activeBorrowings) {
            activeBorrowings.textContent = active;
        }

        if (pendingReturns) {
            pendingReturns.textContent = active;
        }

        if (overdueBorrowings) {
            overdueBorrowings.textContent = overdue;
        }

        return returned;
    }

    // ================================================
    // DISPLAY BORROWING RECORDS
    // ================================================

    function displayBorrowings(borrowings) {

        if (!borrowings.length) {
            showTableMessage("No borrowing records found.");
            return;
        }

        borrowingsTableBody.innerHTML = borrowings.map(function (loan) {

            const status = getStatus(loan);

            const loanId = loan.id ?? "N/A";
            const memberId = loan.memberId ?? "N/A";
            const bookId = loan.bookId ?? "N/A";

            const borrowedDate = formatDate(loan.borrowedAt);
            const dueDate = formatDate(loan.dueAt);

            return `
                <tr>
                    <td>${escapeHTML(loanId)}</td>

                    <td>Member ${escapeHTML(memberId)}</td>

                    <td>${escapeHTML(memberId)}</td>

                    <td>Book ${escapeHTML(bookId)}</td>

                    <td>${escapeHTML(borrowedDate)}</td>

                    <td>${escapeHTML(dueDate)}</td>

                    <td>
                        <span class="status-badge ${status}">
                            ${escapeHTML(getStatusLabel(status))}
                        </span>
                    </td>
                </tr>
            `;

        }).join("");
    }

    // ================================================
    // SEARCH AND FILTER BORROWING RECORDS
    // ================================================

    function filterBorrowings() {

        const searchTerm = searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

        const selectedStatus = statusFilter
            ? statusFilter.value
            : "all";

        const filtered = allBorrowings.filter(function (loan) {

            const loanId = String(loan.id ?? "").toLowerCase();
            const memberId = String(loan.memberId ?? "").toLowerCase();
            const bookId = String(loan.bookId ?? "").toLowerCase();

            const matchesSearch =
                loanId.includes(searchTerm) ||
                memberId.includes(searchTerm) ||
                bookId.includes(searchTerm);

            const matchesStatus =
                selectedStatus === "all" ||
                getStatus(loan) === selectedStatus;

            return matchesSearch && matchesStatus;

        });

        displayBorrowings(filtered);

        if (recordCount) {
            recordCount.textContent =
                filtered.length + " Records";
        }
    }

    if (searchInput) {
        searchInput.addEventListener("input", filterBorrowings);
    }

    if (statusFilter) {
        statusFilter.addEventListener("change", filterBorrowings);
    }

    // ================================================
    // LOAD BORROWING RECORDS FROM API
    // ================================================

    async function loadBorrowings() {

        showTableMessage("Loading borrowing records...");

        try {

            if (typeof Api.getLoans !== "function") {
                throw new Error(
                    "getLoans() is missing from api.js."
                );
            }

            const response = await Api.getLoans();

            allBorrowings = getBorrowingArray(response);

            updateStatistics(allBorrowings);

            filterBorrowings();

        } catch (error) {

            console.error("Loading borrowing records failed:", error);

            allBorrowings = [];

            updateStatistics([]);

            showTableMessage(
                error.message ||
                "Unable to load borrowing records. Check your API server and connection."
            );

            if (recordCount) {
                recordCount.textContent = "0 Records";
            }
        }
    }

    // ================================================
    // RECORD A NEW BORROWING
    // ================================================

    borrowForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        clearMessage();

        const memberId = studentIdInput.value.trim();
        const bookId = bookIdInput.value.trim();

        // --------------------------------------------
        // VALIDATION
        // --------------------------------------------

        if (!memberId || !bookId) {
            showMessage(
                "Please enter both the student ID and book ID.",
                "error"
            );
            return;
        }

        if (
            !Number.isInteger(Number(memberId)) ||
            Number(memberId) <= 0
        ) {
            showMessage(
                "Student/member ID must be a valid positive number.",
                "error"
            );
            return;
        }

        if (
            !Number.isInteger(Number(bookId)) ||
            Number(bookId) <= 0
        ) {
            showMessage(
                "Book ID must be a valid positive number.",
                "error"
            );
            return;
        }

        // --------------------------------------------
        // PREPARE API REQUEST
        // --------------------------------------------

        const borrowingData = {
            memberId: Number(memberId),
            bookId: Number(bookId)
        };

        try {

            submitBorrow.disabled = true;
            submitBorrow.textContent = "Processing...";

            showMessage(
                "Processing borrowing request...",
                "success"
            );

            if (typeof Api.borrowBook !== "function") {
                throw new Error(
                    "borrowBook() is missing from api.js."
                );
            }

            // Send the borrowing request to the API.
            await Api.borrowBook(borrowingData);

            showMessage(
                "Book borrowing recorded successfully!",
                "success"
            );

            // Reload the official records from the API.
            await loadBorrowings();

            borrowForm.reset();

            if (borrowDateInput) {
                borrowDateInput.value = "Assigned by library API";
            }

            if (dueDateInput) {
                dueDateInput.value = "Assigned by library API";
            }

            setTimeout(function () {
                closeModal();
            }, 1200);

        } catch (error) {

            console.error("Borrowing operation failed:", error);

            showMessage(
                error.message ||
                "Unable to record borrowing. Please try again.",
                "error"
            );

        } finally {

            submitBorrow.disabled = false;
            submitBorrow.textContent = "Confirm Borrowing";
        }
    });

    // ================================================
    // LOGOUT
    // ================================================

    if (logoutLink) {
        logoutLink.addEventListener("click", function () {

            if (typeof Api.logout === "function") {
                Api.logout();
            }

        });
    }

    // ================================================
    // INITIALIZE PAGE
    // ================================================

    loadBorrowings();

    // Public methods for future use.
    window.BorrowManagement = {
        refresh: loadBorrowings,
        getBorrowings: function () {
            return [...allBorrowings];
        }
    };

});
