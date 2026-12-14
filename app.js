
/* ============================================================
   KISII UNIVERSITY LIBRARY MANAGEMENT SYSTEM
   MAIN DASHBOARD JAVASCRIPT
   File: js/app.js

   FEATURES:
   1. Load dashboard statistics from the API.
   2. Display total books.
   3. Display available books.
   4. Display borrowed books.
   5. Display overdue books.
   6. Display recently added books.
   7. Display recent borrowing activities.
   8. Handle user logout.
   ============================================================ */

document.addEventListener("DOMContentLoaded", function () {

    console.log("Kisii University Library Dashboard Loaded");


    // ========================================================
    // DASHBOARD ELEMENTS
    // ========================================================

    const totalBooksElement =
        document.getElementById("totalBooks");

    const availableBooksElement =
        document.getElementById("availableBooks");

    const borrowedBooksElement =
        document.getElementById("borrowedBooks");

    const overdueBooksElement =
        document.getElementById("overdueBooks");

    const recentBooksTable =
        document.getElementById("recentBooksTable");

    const recentActivity =
        document.getElementById("recentActivity");

    const dashboardUserName =
        document.getElementById("dashboardUserName");

    const dashboardUserRole =
        document.getElementById("dashboardUserRole");

    const logoutLink =
        document.getElementById("logoutLink");


    // ========================================================
    // HTML SECURITY FUNCTION
    // ========================================================

    function escapeHTML(value) {

        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }


    // ========================================================
    // EXTRACT ARRAYS FROM API RESPONSES
    // ========================================================

    function extractArray(response, possibleKeys = []) {

        if (Array.isArray(response)) {
            return response;
        }

        if (!response || typeof response !== "object") {
            return [];
        }

        if (Array.isArray(response.data)) {
            return response.data;
        }

        if (response.data && typeof response.data === "object") {

            if (Array.isArray(response.data.data)) {
                return response.data.data;
            }

            for (const key of possibleKeys) {

                if (Array.isArray(response.data[key])) {
                    return response.data[key];
                }
            }
        }

        for (const key of possibleKeys) {

            if (Array.isArray(response[key])) {
                return response[key];
            }
        }

        if (Array.isArray(response.items)) {
            return response.items;
        }

        if (Array.isArray(response.results)) {
            return response.results;
        }

        return [];
    }


    // ========================================================
    // FORMAT DATE
    // ========================================================

    function formatDate(dateValue) {

        if (!dateValue) {
            return "Date unavailable";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Date unavailable";
        }

        return date.toLocaleDateString("en-KE", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }


    // ========================================================
    // GET BOOK AVAILABILITY
    // ========================================================

    function isBookAvailable(book) {

        if (typeof book.availableCopies === "number") {
            return book.availableCopies > 0;
        }

        if (typeof book.availableQuantity === "number") {
            return book.availableQuantity > 0;
        }

        if (typeof book.copiesAvailable === "number") {
            return book.copiesAvailable > 0;
        }

        if (typeof book.availableCount === "number") {
            return book.availableCount > 0;
        }

        if (typeof book.available === "boolean") {
            return book.available;
        }

        if (book.status) {
            return String(book.status).toLowerCase() === "available";
        }

        return false;
    }


    // ========================================================
    // CHECK WHETHER A LOAN HAS BEEN RETURNED
    // ========================================================

    function isLoanReturned(loan) {

        const status = String(loan.status || "").toLowerCase();

        return (
            status === "returned" ||
            status === "completed" ||
            Boolean(loan.returnedAt)
        );
    }


    // ========================================================
    // CHECK OVERDUE LOAN
    // ========================================================

    function isLoanOverdue(loan) {

        if (isLoanReturned(loan)) {
            return false;
        }

        const status = String(loan.status || "").toLowerCase();

        if (status === "overdue") {
            return true;
        }

        if (!loan.dueAt) {
            return false;
        }

        const dueDate = new Date(loan.dueAt);

        if (Number.isNaN(dueDate.getTime())) {
            return false;
        }

        return dueDate.getTime() < Date.now();
    }


    // ========================================================
    // DISPLAY DASHBOARD USER INFORMATION
    // ========================================================

    function displayUserInformation() {

        const savedName =
            localStorage.getItem("libraryUserName") ||
            localStorage.getItem("userName");

        const savedRole =
            localStorage.getItem("libraryUserRole") ||
            localStorage.getItem("userRole");

        if (dashboardUserName && savedName) {
            dashboardUserName.textContent = savedName;
        }

        if (dashboardUserRole && savedRole) {
            dashboardUserRole.textContent = savedRole;
        }
    }


    // ========================================================
    // SHOW LOADING MESSAGE
    // ========================================================

    function showLoadingStatistics() {

        if (totalBooksElement) {
            totalBooksElement.textContent = "...";
        }

        if (availableBooksElement) {
            availableBooksElement.textContent = "...";
        }

        if (borrowedBooksElement) {
            borrowedBooksElement.textContent = "...";
        }

        if (overdueBooksElement) {
            overdueBooksElement.textContent = "...";
        }
    }


    // ========================================================
    // DISPLAY DASHBOARD STATISTICS
    // ========================================================

    function displayStatistics(books, loans) {

        const totalBooks = books.length;

        const availableBooks = books.filter(function (book) {
            return isBookAvailable(book);
        }).length;

        const borrowedLoans = loans.filter(function (loan) {
            return !isLoanReturned(loan);
        });

        const overdueLoans = loans.filter(function (loan) {
            return isLoanOverdue(loan);
        });

        if (totalBooksElement) {
            totalBooksElement.textContent = totalBooks;
        }

        if (availableBooksElement) {
            availableBooksElement.textContent = availableBooks;
        }

        if (borrowedBooksElement) {
            borrowedBooksElement.textContent = borrowedLoans.length;
        }

        if (overdueBooksElement) {
            overdueBooksElement.textContent = overdueLoans.length;
        }
    }


    // ========================================================
    // DISPLAY RECENT BOOKS
    // ========================================================

    function displayRecentBooks(books) {

        if (!recentBooksTable) {
            return;
        }

        if (!books || books.length === 0) {

            recentBooksTable.innerHTML = `
                <tr>
                    <td colspan="4">
                        No books available at the moment.
                    </td>
                </tr>
            `;

            return;
        }

        const sortedBooks = [...books].sort(function (a, b) {

            const dateA = new Date(
                a.createdAt || a.addedAt || 0
            ).getTime();

            const dateB = new Date(
                b.createdAt || b.addedAt || 0
            ).getTime();

            return dateB - dateA;
        });

        const latestBooks = sortedBooks.slice(0, 5);

        recentBooksTable.innerHTML = latestBooks.map(function (book) {

            const title =
                book.title || book.bookTitle || "Untitled";

            const author =
                book.authorName ||
                book.author ||
                "Unknown Author";

            const isbn =
                book.isbn || book.ISBN || "N/A";

            const status = isBookAvailable(book)
                ? "Available"
                : "Unavailable";

            return `
                <tr>
                    <td>${escapeHTML(title)}</td>
                    <td>${escapeHTML(author)}</td>
                    <td>${escapeHTML(isbn)}</td>
                    <td>${escapeHTML(status)}</td>
                </tr>
            `;

        }).join("");
    }


    // ========================================================
    // DISPLAY RECENT LIBRARY ACTIVITIES
    // ========================================================

    function displayRecentActivities(loans) {

        if (!recentActivity) {
            return;
        }

        if (!loans || loans.length === 0) {

            recentActivity.innerHTML = `
                <p>No recent library activities available.</p>
            `;

            return;
        }

        const sortedLoans = [...loans].sort(function (a, b) {

            const dateA = new Date(
                a.borrowedAt || a.createdAt || 0
            ).getTime();

            const dateB = new Date(
                b.borrowedAt || b.createdAt || 0
            ).getTime();

            return dateB - dateA;
        });

        const latestActivities = sortedLoans.slice(0, 5);

        recentActivity.innerHTML = latestActivities.map(function (loan) {

            const bookTitle =
                loan.bookTitle ||
                loan.book?.title ||
                "Library Book";

            const memberName =
                loan.memberName ||
                loan.member?.firstName ||
                "Library Member";

            const activityDate = formatDate(
                loan.borrowedAt || loan.createdAt
            );

            let activityMessage;

            if (isLoanReturned(loan)) {

                activityMessage =
                    `${memberName} returned ${bookTitle}`;

            } else if (isLoanOverdue(loan)) {

                activityMessage =
                    `${bookTitle} is overdue`;

            } else {

                activityMessage =
                    `${memberName} borrowed ${bookTitle}`;
            }

            return `
                <div class="activity-item">
                    <p>${escapeHTML(activityMessage)}</p>
                    <small>${escapeHTML(activityDate)}</small>
                </div>
            `;

        }).join("");
    }


    // ========================================================
    // DISPLAY API ERRORS
    // ========================================================

    function displayDashboardError(message) {

        console.error("Dashboard error:", message);

        if (recentBooksTable) {

            recentBooksTable.innerHTML = `
                <tr>
                    <td colspan="4">
                        Unable to load books. Check API connection.
                    </td>
                </tr>
            `;
        }

        if (recentActivity) {

            recentActivity.innerHTML = `
                <p>Unable to load recent activities.</p>
            `;
        }
    }


    // ========================================================
    // LOAD DASHBOARD DATA FROM API
    // ========================================================

    async function loadDashboardData() {

        showLoadingStatistics();

        if (typeof Api === "undefined") {

            displayDashboardError(
                "API connection file was not loaded."
            );

            return;
        }

        if (
            typeof Api.getBooks !== "function" ||
            typeof Api.getLoans !== "function"
        ) {

            displayDashboardError(
                "Required API methods are unavailable."
            );

            return;
        }

        try {

            const results = await Promise.allSettled([

                Api.getBooks(),

                Api.getMembers
                    ? Api.getMembers()
                    : Promise.resolve([]),

                Api.getLoans()

            ]);

            const booksResult = results[0];
            const loansResult = results[2];

            let books = [];
            let loans = [];

            if (booksResult.status === "fulfilled") {

                books = extractArray(
                    booksResult.value,
                    ["books"]
                );

            } else {

                console.error(
                    "Unable to load books:",
                    booksResult.reason
                );

                if (totalBooksElement) {
                    totalBooksElement.textContent = "--";
                }

                if (availableBooksElement) {
                    availableBooksElement.textContent = "--";
                }
            }

            if (loansResult.status === "fulfilled") {

                loans = extractArray(
                    loansResult.value,
                    ["loans"]
                );

            } else {

                console.error(
                    "Unable to load loans:",
                    loansResult.reason
                );

                if (borrowedBooksElement) {
                    borrowedBooksElement.textContent = "--";
                }

                if (overdueBooksElement) {
                    overdueBooksElement.textContent = "--";
                }
            }

            if (booksResult.status === "fulfilled") {
                displayRecentBooks(books);
            } else {
                displayDashboardError("Books could not be loaded.");
            }

            if (loansResult.status === "fulfilled") {
                displayRecentActivities(loans);
            } else if (recentActivity) {
                recentActivity.innerHTML =
                    "<p>Unable to load recent activities.</p>";
            }

            if (
                booksResult.status === "fulfilled" &&
                loansResult.status === "fulfilled"
            ) {

                displayStatistics(books, loans);

            } else if (booksResult.status === "fulfilled") {

                if (totalBooksElement) {
                    totalBooksElement.textContent = books.length;
                }

                if (availableBooksElement) {
                    availableBooksElement.textContent =
                        books.filter(isBookAvailable).length;
                }
            }

            window.LibraryDashboardData = {
                books: books,
                loans: loans,
                members: results[1].status === "fulfilled"
                    ? extractArray(results[1].value, ["members"])
                    : []
            };

            console.log("Dashboard data loading completed.");

        } catch (error) {

            displayDashboardError(error.message);

        }
    }


    // ========================================================
    // LOGOUT FUNCTIONALITY
    // ========================================================

    if (logoutLink) {

        logoutLink.addEventListener("click", function (event) {

            event.preventDefault();

            const confirmLogout = confirm(
                "Are you sure you want to log out?"
            );

            if (!confirmLogout) {
                return;
            }

            // Clear authentication information.
            if (
                typeof Api !== "undefined" &&
                typeof Api.logout === "function"
            ) {

                Api.logout();
            }

            // Clear older login token storage.
            sessionStorage.removeItem("libraryToken");

            localStorage.removeItem("libraryToken");

            // Remove temporary user display information.
            localStorage.removeItem("libraryUserName");
            localStorage.removeItem("libraryUserRole");

            localStorage.removeItem("userName");
            localStorage.removeItem("userRole");

            // Login page is inside the pages folder.
            window.location.href = "pages/login.html";

        });

    }


    // ========================================================
    // MAKE DASHBOARD FUNCTIONS AVAILABLE
    // ========================================================

    window.LibraryDashboard = {

        loadDashboardData: loadDashboardData,

        displayStatistics: displayStatistics,

        displayRecentBooks: displayRecentBooks,

        displayRecentActivities: displayRecentActivities

    };


    // ========================================================
    // INITIALIZE DASHBOARD
    // ========================================================

    displayUserInformation();

    loadDashboardData();

});
