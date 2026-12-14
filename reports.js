
/* =====================================================
   KISII UNIVERSITY LIBRARY MANAGEMENT SYSTEM
   REPORTS AND ANALYTICS JAVASCRIPT
   ===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    // -------------------------------------------------
    // HTML ELEMENTS
    // -------------------------------------------------

    const totalBooksElement = document.getElementById("totalBooks");
    const totalMembersElement = document.getElementById("totalMembers");
    const totalBorrowingsElement = document.getElementById("totalBorrowings");

    const returnedBooksElement = document.getElementById("returnedBooks");
    const outstandingBooksElement = document.getElementById("outstandingBooks");
    const overdueBooksElement = document.getElementById("overdueBooks");

    const studentCountElement = document.getElementById("studentCount");
    const staffCountElement = document.getElementById("staffCount");
    const activeCountElement = document.getElementById("activeCount");
    const inactiveCountElement = document.getElementById("inactiveCount");

    const returnedPercentageElement = document.getElementById("returnedPercentage");
    const outstandingPercentageElement = document.getElementById("outstandingPercentage");
    const overduePercentageElement = document.getElementById("overduePercentage");

    const returnedBar = document.getElementById("returnedBar");
    const outstandingBar = document.getElementById("outstandingBar");
    const overdueBar = document.getElementById("overdueBar");

    const reportsTableBody = document.getElementById("reportsTableBody");

    const searchInput = document.getElementById("searchInput");
    const statusFilter = document.getElementById("statusFilter");

    const startDateInput = document.getElementById("startDate");
    const endDateInput = document.getElementById("endDate");

    const refreshBtn = document.getElementById("refreshBtn");
    const applyFilterBtn = document.getElementById("applyFilterBtn");
    const clearFilterBtn = document.getElementById("clearFilterBtn");
    const printBtn = document.getElementById("printBtn");

    const messageBox = document.getElementById("messageBox");
    const recordCount = document.getElementById("recordCount");
    const generatedDate = document.getElementById("generatedDate");

    const logoutBtn = document.getElementById("logoutBtn");

    // -------------------------------------------------
    // APPLICATION DATA
    // -------------------------------------------------

    let books = [];
    let members = [];
    let borrowings = [];

    let filteredBorrowings = [];

    // -------------------------------------------------
    // INITIALIZATION
    // -------------------------------------------------

    loadReportData();

    refreshBtn.addEventListener("click", loadReportData);

    applyFilterBtn.addEventListener("click", applyDateFilter);

    clearFilterBtn.addEventListener("click", clearFilters);

    searchInput.addEventListener("input", displayReportRecords);

    statusFilter.addEventListener("change", displayReportRecords);

    printBtn.addEventListener("click", printReport);

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            if (window.Api && typeof Api.logout === "function") {
                Api.logout();
            }
        });
    }

    // -------------------------------------------------
    // LOAD ALL REPORT DATA
    // -------------------------------------------------

    async function loadReportData() {

        showMessage("", "");

        reportsTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    Loading library reports...
                </td>
            </tr>
        `;

        try {

            if (!window.Api) {
                throw new Error("Library API service is unavailable.");
            }

            if (
                typeof Api.getBooks !== "function" ||
                typeof Api.getMembers !== "function" ||
                typeof Api.getLoans !== "function"
            ) {
                throw new Error(
                    "One or more required API methods are missing from api.js."
                );
            }

            const results = await Promise.allSettled([
                Api.getBooks(),
                Api.getMembers(),
                Api.getLoans()
            ]);

            const errors = [];

            // BOOKS

            if (results[0].status === "fulfilled") {
                books = extractArray(results[0].value);
            } else {
                books = [];
                errors.push("Books");
                console.error("Books report error:", results[0].reason);
            }

            // MEMBERS

            if (results[1].status === "fulfilled") {
                members = extractArray(results[1].value);
            } else {
                members = [];
                errors.push("Members");
                console.error("Members report error:", results[1].reason);
            }

            // BORROWINGS

            if (results[2].status === "fulfilled") {
                borrowings = extractArray(results[2].value);
            } else {
                borrowings = [];
                errors.push("Borrowings");
                console.error("Borrowings report error:", results[2].reason);
            }

            filteredBorrowings = [...borrowings];

            updateLibraryStatistics();
            updateMemberStatistics();
            updateBorrowingAnalytics();
            displayReportRecords();

            updateGeneratedDate();

            if (errors.length > 0) {
                showMessage(
                    "Some report data could not be loaded: " +
                    errors.join(", ") +
                    ". Check the API connection and try refreshing.",
                    "error"
                );
            } else {
                showMessage("Report data loaded successfully.", "success");
            }

        } catch (error) {

            console.error("Report loading error:", error);

            books = [];
            members = [];
            borrowings = [];
            filteredBorrowings = [];

            updateLibraryStatistics();
            updateMemberStatistics();
            updateBorrowingAnalytics();

            reportsTableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-message">
                        Unable to load report data. Check your API connection.
                    </td>
                </tr>
            `;

            recordCount.textContent = "Showing 0 records";

            showMessage(
                error.message || "Unable to generate reports.",
                "error"
            );
        }
    }

    // -------------------------------------------------
    // EXTRACT ARRAY FROM API RESPONSE
    // -------------------------------------------------

    function extractArray(response) {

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

        if (response && Array.isArray(response.books)) {
            return response.books;
        }

        if (response && Array.isArray(response.members)) {
            return response.members;
        }

        if (response && Array.isArray(response.loans)) {
            return response.loans;
        }

        return [];
    }

    // -------------------------------------------------
    // UPDATE LIBRARY STATISTICS
    // -------------------------------------------------

    function updateLibraryStatistics() {

        totalBooksElement.textContent = books.length;
        totalMembersElement.textContent = members.length;
    }

    // -------------------------------------------------
    // UPDATE MEMBER STATISTICS
    // -------------------------------------------------

    function updateMemberStatistics() {

        const students = members.filter(function (member) {
            return normalize(member.memberType) === "student";
        }).length;

        const staff = members.filter(function (member) {
            return normalize(member.memberType) === "staff";
        }).length;

        const active = members.filter(function (member) {
            return normalize(member.status) === "active";
        }).length;

        const inactive = members.filter(function (member) {
            return normalize(member.status) === "inactive";
        }).length;

        studentCountElement.textContent = students;
        staffCountElement.textContent = staff;
        activeCountElement.textContent = active;
        inactiveCountElement.textContent = inactive;
    }

    // -------------------------------------------------
    // NORMALIZE STATUS
    // -------------------------------------------------

    function normalize(value) {
        return String(value || "").toLowerCase().trim();
    }

    // -------------------------------------------------
    // CHECK WHETHER A BORROWING IS OVERDUE
    // -------------------------------------------------

    function isOverdue(record) {

        if (normalize(record.status) === "returned") {
            return false;
        }

        if (normalize(record.status) === "overdue") {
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
    // GET DISPLAY STATUS
    // -------------------------------------------------

    function getDisplayStatus(record) {

        const status = normalize(record.status);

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
    // UPDATE BORROWING ANALYTICS
    // -------------------------------------------------

    function updateBorrowingAnalytics() {

        const total = filteredBorrowings.length;

        const returned = filteredBorrowings.filter(function (record) {
            return getDisplayStatus(record) === "returned";
        }).length;

        const overdue = filteredBorrowings.filter(function (record) {
            return getDisplayStatus(record) === "overdue";
        }).length;

        const outstanding = filteredBorrowings.filter(function (record) {
            const status = getDisplayStatus(record);
            return status === "borrowed" || status === "overdue";
        }).length;

        totalBorrowingsElement.textContent = total;
        returnedBooksElement.textContent = returned;
        outstandingBooksElement.textContent = outstanding;
        overdueBooksElement.textContent = overdue;

        const returnedPercentage = total
            ? Math.round((returned / total) * 100)
            : 0;

        const outstandingPercentage = total
            ? Math.round((outstanding / total) * 100)
            : 0;

        const overduePercentage = total
            ? Math.round((overdue / total) * 100)
            : 0;

        returnedPercentageElement.textContent =
            returnedPercentage + "%";

        outstandingPercentageElement.textContent =
            outstandingPercentage + "%";

        overduePercentageElement.textContent =
            overduePercentage + "%";

        returnedBar.style.width = returnedPercentage + "%";
        outstandingBar.style.width = outstandingPercentage + "%";
        overdueBar.style.width = overduePercentage + "%";
    }

    // -------------------------------------------------
    // APPLY DATE FILTER
    // -------------------------------------------------

    function applyDateFilter() {

        const startDate = startDateInput.value;
        const endDate = endDateInput.value;

        if (startDate && endDate && startDate > endDate) {

            showMessage(
                "Start date cannot be later than end date.",
                "error"
            );

            return;
        }

        filteredBorrowings = borrowings.filter(function (record) {

            if (!record.borrowedAt) {
                return !startDate && !endDate;
            }

            const borrowedDate = new Date(record.borrowedAt);

            if (Number.isNaN(borrowedDate.getTime())) {
                return false;
            }

            const dateOnly = [
                borrowedDate.getFullYear(),
                String(borrowedDate.getMonth() + 1).padStart(2, "0"),
                String(borrowedDate.getDate()).padStart(2, "0")
            ].join("-");

            const afterStart = !startDate || dateOnly >= startDate;
            const beforeEnd = !endDate || dateOnly <= endDate;

            return afterStart && beforeEnd;
        });

        updateBorrowingAnalytics();
        displayReportRecords();

        showMessage(
            "Date filter applied successfully.",
            "success"
        );
    }

    // -------------------------------------------------
    // CLEAR FILTERS
    // -------------------------------------------------

    function clearFilters() {

        startDateInput.value = "";
        endDateInput.value = "";
        searchInput.value = "";
        statusFilter.value = "all";

        filteredBorrowings = [...borrowings];

        updateBorrowingAnalytics();
        displayReportRecords();

        showMessage("All report filters cleared.", "info");
    }

    // -------------------------------------------------
    // DISPLAY BORROWING RECORDS
    // -------------------------------------------------

    function displayReportRecords() {

        const searchTerm = searchInput.value.toLowerCase().trim();
        const selectedStatus = statusFilter.value;

        const records = filteredBorrowings.filter(function (record) {

            const loanId = String(record.id ?? "").toLowerCase();
            const memberId = String(record.memberId ?? "").toLowerCase();
            const bookId = String(record.bookId ?? "").toLowerCase();

            const matchesSearch =
                loanId.includes(searchTerm) ||
                memberId.includes(searchTerm) ||
                bookId.includes(searchTerm);

            const status = getDisplayStatus(record);

            const matchesStatus =
                selectedStatus === "all" ||
                status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        recordCount.textContent =
            "Showing " + records.length + " of " +
            filteredBorrowings.length + " records";

        if (records.length === 0) {

            reportsTableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-message">
                        No borrowing records match your search.
                    </td>
                </tr>
            `;

            return;
        }

        reportsTableBody.innerHTML = records.map(function (record) {

            const status = getDisplayStatus(record);

            return `
                <tr>
                    <td>${escapeHTML(record.id ?? "-")}</td>

                    <td>${escapeHTML(record.memberId ?? "-")}</td>

                    <td>${escapeHTML(record.bookId ?? "-")}</td>

                    <td>${formatDate(record.borrowedAt)}</td>

                    <td>${formatDate(record.dueAt)}</td>

                    <td>${formatDate(record.returnedAt)}</td>

                    <td>
                        <span class="status-badge status-${status}">
                            ${capitalize(status)}
                        </span>
                    </td>
                </tr>
            `;

        }).join("");
    }

    // -------------------------------------------------
    // FORMAT DATES
    // -------------------------------------------------

    function formatDate(value) {

        if (!value) {
            return "-";
        }

        const date = new Date(value);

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
    // UPDATE REPORT GENERATION DATE
    // -------------------------------------------------

    function updateGeneratedDate() {

        const now = new Date();

        generatedDate.textContent =
            "Generated: " +
            now.toLocaleString("en-KE", {
                dateStyle: "medium",
                timeStyle: "short"
            });
    }

    // -------------------------------------------------
    // PRINT REPORT
    // -------------------------------------------------

    function printReport() {

        updateGeneratedDate();

        window.print();
    }

    // -------------------------------------------------
    // CAPITALIZE TEXT
    // -------------------------------------------------

    function capitalize(value) {

        if (!value) {
            return "";
        }

        return String(value).charAt(0).toUpperCase() +
            String(value).slice(1);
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
    // PUBLIC REPORT FUNCTIONS
    // -------------------------------------------------

    window.LibraryReports = {

        refresh: loadReportData,

        getBooks: function () {
            return books;
        },

        getMembers: function () {
            return members;
        },

        getBorrowings: function () {
            return borrowings;
        },

        getFilteredBorrowings: function () {
            return filteredBorrowings;
        }

    };

});
