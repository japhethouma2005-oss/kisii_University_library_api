
/* =====================================================
   KISII UNIVERSITY LIBRARY MANAGEMENT SYSTEM
   BOOK RETURNS MANAGEMENT JAVASCRIPT
   ===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    const returnsTableBody = document.getElementById("returnsTableBody");
    const totalBorrowings = document.getElementById("totalBorrowings");
    const returnedBooks = document.getElementById("returnedBooks");
    const outstandingBooks = document.getElementById("outstandingBooks");
    const overdueBooks = document.getElementById("overdueBooks");

    const searchInput = document.getElementById("searchInput");
    const statusFilter = document.getElementById("statusFilter");
    const refreshBtn = document.getElementById("refreshBtn");
    const messageBox = document.getElementById("messageBox");
    const logoutBtn = document.getElementById("logoutBtn");

    let borrowingRecords = [];

    // -------------------------------------------------
    // INITIALIZATION
    // -------------------------------------------------

    loadBorrowingRecords();

    refreshBtn.addEventListener("click", function () {
        loadBorrowingRecords();
    });

    searchInput.addEventListener("input", function () {
        displayBorrowingRecords();
    });

    statusFilter.addEventListener("change", function () {
        displayBorrowingRecords();
    });

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            if (window.Api && typeof Api.logout === "function") {
                Api.logout();
            }
        });
    }

    // -------------------------------------------------
    // LOAD BORROWING RECORDS FROM API
    // -------------------------------------------------

    async function loadBorrowingRecords() {

        returnsTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-message">
                    Loading borrowing records...
                </td>
            </tr>
        `;

        showMessage("", "");

        try {

            if (!window.Api || typeof Api.getLoans !== "function") {
                throw new Error(
                    "The API service or getLoans method is unavailable. Check api.js."
                );
            }

            const response = await Api.getLoans();

            borrowingRecords = extractRecords(response);

            updateStatistics();
            displayBorrowingRecords();

        } catch (error) {

            console.error("Error loading borrowing records:", error);

            borrowingRecords = [];

            updateStatistics();

            returnsTableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-message">
                        Unable to load borrowing records.
                        Check whether the library API is running.
                    </td>
                </tr>
            `;

            showMessage(
                error.message || "Failed to load borrowing records.",
                "error"
            );
        }
    }

    // -------------------------------------------------
    // EXTRACT RECORDS FROM API RESPONSE
    // -------------------------------------------------

    function extractRecords(response) {

        if (Array.isArray(response)) {
            return response;
        }

        if (response && Array.isArray(response.data)) {
            return response.data;
        }

        if (response && response.data &&
            Array.isArray(response.data.data)) {
            return response.data.data;
        }

        if (response && Array.isArray(response.items)) {
            return response.items;
        }

        if (response && Array.isArray(response.loans)) {
            return response.loans;
        }

        return [];
    }

    // -------------------------------------------------
    // UPDATE DASHBOARD STATISTICS
    // -------------------------------------------------

    function updateStatistics() {

        const total = borrowingRecords.length;

        const returned = borrowingRecords.filter(function (record) {
            return normalizeStatus(record.status) === "returned";
        }).length;

        const outstanding = borrowingRecords.filter(function (record) {
            const status = normalizeStatus(record.status);
            return status === "borrowed" || status === "overdue";
        }).length;

        const overdue = borrowingRecords.filter(function (record) {
            return isOverdue(record);
        }).length;

        totalBorrowings.textContent = total;
        returnedBooks.textContent = returned;
        outstandingBooks.textContent = outstanding;
        overdueBooks.textContent = overdue;
    }

    // -------------------------------------------------
    // NORMALIZE STATUS
    // -------------------------------------------------

    function normalizeStatus(status) {

        return String(status || "")
            .toLowerCase()
            .trim();
    }

    // -------------------------------------------------
    // CHECK WHETHER A LOAN IS OVERDUE
    // -------------------------------------------------

    function isOverdue(record) {

        if (normalizeStatus(record.status) === "returned") {
            return false;
        }

        if (normalizeStatus(record.status) === "overdue") {
            return true;
        }

        if (!record.dueAt) {
            return false;
        }

        const dueDate = new Date(record.dueAt);

        if (Number.isNaN(dueDate.getTime())) {
            return false;
        }

        return dueDate < new Date();
    }

    // -------------------------------------------------
    // DISPLAY BORROWING RECORDS
    // -------------------------------------------------

    function displayBorrowingRecords() {

        const searchTerm = searchInput.value.toLowerCase().trim();
        const selectedStatus = statusFilter.value;

        const filteredRecords = borrowingRecords.filter(function (record) {

            const loanId = String(record.id ?? "").toLowerCase();
            const studentId = String(record.memberId ?? "").toLowerCase();
            const bookId = String(record.bookId ?? "").toLowerCase();

            const matchesSearch =
                loanId.includes(searchTerm) ||
                studentId.includes(searchTerm) ||
                bookId.includes(searchTerm);

            let status = normalizeStatus(record.status);

            if (status !== "returned" && isOverdue(record)) {
                status = "overdue";
            }

            const matchesStatus =
                selectedStatus === "all" ||
                status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        if (filteredRecords.length === 0) {

            returnsTableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-message">
                        No borrowing records found.
                    </td>
                </tr>
            `;

            return;
        }

        returnsTableBody.innerHTML = filteredRecords.map(function (record) {

            const status = getDisplayStatus(record);

            const returnedDate = record.returnedAt
                ? formatDate(record.returnedAt)
                : "-";

            const actionButton = status === "returned"
                ? `<span class="returned-label">Returned</span>`
                : `
                    <button
                        class="return-btn"
                        data-loan-id="${escapeHTML(record.id)}"
                        type="button">
                        Process Return
                    </button>
                `;

            return `
                <tr>
                    <td>${escapeHTML(record.id ?? "-")}</td>
                    <td>${escapeHTML(record.memberId ?? "-")}</td>
                    <td>${escapeHTML(record.bookId ?? "-")}</td>
                    <td>${formatDate(record.borrowedAt)}</td>
                    <td>${formatDate(record.dueAt)}</td>
                    <td>${returnedDate}</td>
                    <td>
                        <span class="status-badge status-${status}">
                            ${capitalize(status)}
                        </span>
                    </td>
                    <td>${actionButton}</td>
                </tr>
            `;

        }).join("");

        attachReturnButtonEvents();
    }

    // -------------------------------------------------
    // GET DISPLAY STATUS
    // -------------------------------------------------

    function getDisplayStatus(record) {

        const status = normalizeStatus(record.status);

        if (status === "returned") {
            return "returned";
        }

        if (isOverdue(record)) {
            return "overdue";
        }

        if (status === "borrowed") {
            return "borrowed";
        }

        return "unknown";
    }

    // -------------------------------------------------
    // ATTACH RETURN BUTTON EVENTS
    // -------------------------------------------------

    function attachReturnButtonEvents() {

        const returnButtons = document.querySelectorAll(".return-btn");

        returnButtons.forEach(function (button) {

            button.addEventListener("click", async function () {

                const loanId = button.dataset.loanId;

                if (!loanId) {
                    showMessage("Invalid loan ID.", "error");
                    return;
                }

                const confirmed = confirm(
                    "Are you sure you want to process this book return?"
                );

                if (!confirmed) {
                    return;
                }

                await processBookReturn(loanId, button);
            });
        });
    }

    // -------------------------------------------------
    // PROCESS BOOK RETURN THROUGH API
    // -------------------------------------------------

    async function processBookReturn(loanId, button) {

        if (!window.Api || typeof Api.returnBook !== "function") {
            showMessage(
                "The returnBook method is unavailable in api.js. Check your API service.",
                "error"
            );
            return;
        }

        button.disabled = true;
        button.textContent = "Processing...";

        try {

            await Api.returnBook(loanId);

            showMessage(
                "Book return processed successfully.",
                "success"
            );

            await loadBorrowingRecords();

        } catch (error) {

            console.error("Error processing book return:", error);

            button.disabled = false;
            button.textContent = "Process Return";

            showMessage(
                error.message || "Unable to process book return.",
                "error"
            );
        }
    }

    // -------------------------------------------------
    // FORMAT DATES
    // -------------------------------------------------

    function formatDate(dateValue) {

        if (!dateValue) {
            return "-";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "-";
        }

        return date.toLocaleDateString("en-KE", {
            year: "numeric",
            month: "short",
            day: "numeric"
        });
    }

    // -------------------------------------------------
    // CAPITALIZE TEXT
    // -------------------------------------------------

    function capitalize(value) {

        if (!value) {
            return "";
        }

        return value.charAt(0).toUpperCase() + value.slice(1);
    }

    // -------------------------------------------------
    // ESCAPE HTML VALUES
    // -------------------------------------------------

    function escapeHTML(value) {

        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // -------------------------------------------------
    // DISPLAY MESSAGES
    // -------------------------------------------------

    function showMessage(message, type) {

        messageBox.textContent = message;
        messageBox.className = "message-box";

        if (message && type) {
            messageBox.classList.add(type);
        }
    }

    // -------------------------------------------------
    // PUBLIC FUNCTIONS
    // -------------------------------------------------

    window.ReturnsManagement = {
        refresh: loadBorrowingRecords,
        getRecords: function () {
            return borrowingRecords;
        }
    };

});
