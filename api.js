
/*
 * KISII UNIVERSITY LIBRARY MANAGEMENT SYSTEM
 * Frontend API connection layer
 *
 * API specification: Kisii_University_Library_OpenAPI(2).yaml
 * Local backend URL: http://localhost:5000/api/v1
 *
 * This file connects the HTML/JavaScript frontend to the backend.
 * The backend must be running before real API requests can succeed.
 */

const API_BASE_URL = "http://localhost:5000/api/v1";

const Api = (() => {
    let accessToken = localStorage.getItem("library_access_token");

    // Add or remove the authentication token.
    function setToken(token) {
        accessToken = token;

        if (token) {
            localStorage.setItem("library_access_token", token);
        } else {
            localStorage.removeItem("library_access_token");
        }
    }

    function getToken() {
        return accessToken;
    }

    function logout() {
        setToken(null);
    }

    // Convert query parameters into a URL query string.
    function buildQuery(params = {}) {
        const query = new URLSearchParams();

        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
                query.append(key, value);
            }
        });

        const result = query.toString();
        return result ? `?${result}` : "";
    }

    // Common request handler.
    async function request(endpoint, options = {}) {
        const headers = {
            "Accept": "application/json",
            ...options.headers
        };

        if (options.body !== undefined) {
            headers["Content-Type"] = "application/json";
        }

        // All endpoints except authentication require a bearer token.
        if (accessToken && !options.publicRequest) {
            headers["Authorization"] = `Bearer ${accessToken}`;
        }

        const config = {
            method: options.method || "GET",
            headers
        };

        if (options.body !== undefined) {
            config.body = JSON.stringify(options.body);
        }

        try {
            const response = await fetch(
                `${API_BASE_URL}${endpoint}`,
                config
            );

            // Some endpoints return HTTP 204 with no response body.
            if (response.status === 204) {
                return null;
            }

            const contentType = response.headers.get("content-type") || "";
            let result = null;

            if (contentType.includes("application/json")) {
                result = await response.json();
            } else {
                const text = await response.text();
                result = text || null;
            }

            if (!response.ok) {
                const message =
                    result?.message ||
                    result?.error ||
                    `Request failed with status ${response.status}`;

                const error = new Error(message);
                error.status = response.status;
                error.details = result?.details;
                throw error;
            }

            return result;

        } catch (error) {
            if (error instanceof TypeError) {
                throw new Error(
                    "Cannot connect to the library server. " +
                    "Check whether the backend is running and the API URL is correct."
                );
            }

            throw error;
        }
    }

    // Convenience methods.
    function get(endpoint, params) {
        return request(endpoint + buildQuery(params));
    }

    function post(endpoint, body) {
        return request(endpoint, {
            method: "POST",
            body
        });
    }

    function put(endpoint, body) {
        return request(endpoint, {
            method: "PUT",
            body
        });
    }

    function remove(endpoint) {
        return request(endpoint, {
            method: "DELETE"
        });
    }

    // =====================================================
    // AUTHENTICATION
    // =====================================================

    async function login(username, password) {
        const result = await request("/auth/token", {
            method: "POST",
            body: { username, password },
            publicRequest: true
        });

        if (result?.accessToken) {
            setToken(result.accessToken);
        }

        return result;
    }

    // =====================================================
    // BOOKS
    // =====================================================

    function getBooks(params = {}) {
        return get("/books", params);
    }

    function getBook(bookId) {
        return get(`/books/${encodeURIComponent(bookId)}`);
    }

    function addBook(bookData) {
        return post("/books", bookData);
    }

    function updateBook(bookId, bookData) {
        return put(`/books/${encodeURIComponent(bookId)}`, bookData);
    }

    function deleteBook(bookId) {
        return remove(`/books/${encodeURIComponent(bookId)}`);
    }

    // =====================================================
    // MEMBERS
    // =====================================================

    function getMembers(params = {}) {
        return get("/members", params);
    }

    function getMember(memberId) {
        return get(`/members/${encodeURIComponent(memberId)}`);
    }

    function registerMember(memberData) {
        return post("/members", memberData);
    }

    function updateMember(memberId, memberData) {
        return put(`/members/${encodeURIComponent(memberId)}`, memberData);
    }

    // The API specification uses DELETE to deactivate a member.
    function deactivateMember(memberId) {
        return remove(`/members/${encodeURIComponent(memberId)}`);
    }

    // =====================================================
    // LOANS
    // =====================================================

    function getLoans(params = {}) {
        return get("/loans", params);
    }

    function getLoan(loanId) {
        return get(`/loans/${encodeURIComponent(loanId)}`);
    }

    function borrowBook(memberId, bookId) {
        return post("/loans", { memberId, bookId });
    }

    function returnBook(loanId) {
        return post(`/loans/${encodeURIComponent(loanId)}/return`, {});
    }

    function renewLoan(loanId) {
        return post(`/loans/${encodeURIComponent(loanId)}/renew`, {});
    }

    // =====================================================
    // RESERVATIONS
    // =====================================================

    function getReservations(params = {}) {
        return get("/reservations", params);
    }

    function getReservation(reservationId) {
        return get(`/reservations/${encodeURIComponent(reservationId)}`);
    }

    function reserveBook(memberId, bookId) {
        return post("/reservations", { memberId, bookId });
    }

    function cancelReservation(reservationId) {
        return remove(`/reservations/${encodeURIComponent(reservationId)}`);
    }

    // =====================================================
    // FINES AND PAYMENTS
    // =====================================================

    function getFines(params = {}) {
        return get("/fines", params);
    }

    function getFine(fineId) {
        return get(`/fines/${encodeURIComponent(fineId)}`);
    }

    function calculateFine(loanId, damageDescription) {
        const body = { loanId };

        if (damageDescription) {
            body.damageDescription = damageDescription;
        }

        return post("/fines/calculate", body);
    }

    function payFine(fineId, paymentMethod, transactionReference) {
        const body = { paymentMethod };

        if (transactionReference) {
            body.transactionReference = transactionReference;
        }

        return post(`/fines/${encodeURIComponent(fineId)}/pay`, body);
    }

    function initiateMpesaPayment(paymentData) {
        return post("/payments/mpesa/initiate", paymentData);
    }

    // =====================================================
    // CATEGORIES
    // =====================================================

    function getCategories() {
        return get("/categories");
    }

    function getCategory(categoryId) {
        return get(`/categories/${encodeURIComponent(categoryId)}`);
    }

    function addCategory(categoryData) {
        return post("/categories", categoryData);
    }

    // =====================================================
    // AUTHORS
    // =====================================================

    function getAuthors() {
        return get("/authors");
    }

    function getAuthor(authorId) {
        return get(`/authors/${encodeURIComponent(authorId)}`);
    }

    function addAuthor(authorData) {
        return post("/authors", authorData);
    }

    // =====================================================
    // NOTIFICATIONS
    // =====================================================

    function getNotifications(memberId) {
        return get("/notifications", { memberId });
    }

    function addNotification(notificationData) {
        return post("/notifications", notificationData);
    }

    function sendEmail(recipient, subject, message) {
        return post("/notifications/email", {
            recipient,
            subject,
            message
        });
    }

    function sendSms(phoneNumber, message) {
        return post("/notifications/sms", {
            phoneNumber,
            message
        });
    }

    // =====================================================
    // EXTERNAL STUDENT AND ISBN SERVICES
    // =====================================================

    function verifyStudent(regNo) {
        return get(
            `/external/students/${encodeURIComponent(regNo)}/verify`
        );
    }

    function lookupIsbn(isbn) {
        return get(`/external/isbn/${encodeURIComponent(isbn)}`);
    }

    // =====================================================
    // AI SERVICES
    // =====================================================

    function getRecommendations(memberId) {
        return get(
            `/ai/recommendations/${encodeURIComponent(memberId)}`
        );
    }

    function searchWithAI(query) {
        return get("/ai/search", { q: query });
    }

    function forecastBookDemand(period) {
        return get("/ai/forecast/demand", { period });
    }

    function categorizeBook(title, description) {
        return post("/ai/categorize", {
            title,
            description
        });
    }

    function sendAIMessage(message, memberId, conversationId) {
        const body = { message };

        if (memberId) {
            body.memberId = memberId;
        }

        if (conversationId) {
            body.conversationId = conversationId;
        }

        return post("/ai/chat", body);
    }

    // Public API methods available to app.js.
    return {
        setToken,
        getToken,
        logout,

        login,

        getBooks,
        getBook,
        addBook,
        updateBook,
        deleteBook,

        getMembers,
        getMember,
        registerMember,
        updateMember,
        deactivateMember,

        getLoans,
        getLoan,
        borrowBook,
        returnBook,
        renewLoan,

        getReservations,
        getReservation,
        reserveBook,
        cancelReservation,

        getFines,
        getFine,
        calculateFine,
        payFine,
        initiateMpesaPayment,

        getCategories,
        getCategory,
        addCategory,

        getAuthors,
        getAuthor,
        addAuthor,

        getNotifications,
        addNotification,
        sendEmail,
        sendSms,

        verifyStudent,
        lookupIsbn,

        getRecommendations,
        searchWithAI,
        forecastBookDemand,
        categorizeBook,
        sendAIMessage
    };
})();
