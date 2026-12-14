
/* =========================================
   KISII UNIVERSITY LIBRARY
   BOOKS MANAGEMENT JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    // GET HTML ELEMENTS
    const openAddBook = document.getElementById("openAddBook");
    const closeBookModal = document.getElementById("closeBookModal");
    const cancelBook = document.getElementById("cancelBook");

    const bookModal = document.getElementById("bookModal");
    const bookForm = document.getElementById("bookForm");

    const booksTableBody = document.getElementById("booksTableBody");

    const bookSearch = document.getElementById("bookSearch");
    const categoryFilter = document.getElementById("categoryFilter");
    const statusFilter = document.getElementById("statusFilter");

    const totalBooks = document.getElementById("totalBooks");
    const availableBooks = document.getElementById("availableBooks");
    const borrowedBooks = document.getElementById("borrowedBooks");
    const unavailableBooks = document.getElementById("unavailableBooks");

    const bookCount = document.getElementById("bookCount");

    const modalTitle = document.getElementById("modalTitle");
    const saveBookButton = document.getElementById("saveBook");
    const bookMessage = document.getElementById("bookMessage");

    // FORM ELEMENTS
    const bookId = document.getElementById("bookId");
    const bookTitle = document.getElementById("bookTitle");
    const bookAuthor = document.getElementById("bookAuthor");
    const bookISBN = document.getElementById("bookISBN");
    const bookCategory = document.getElementById("bookCategory");
    const bookPublisher = document.getElementById("bookPublisher");
    const bookYear = document.getElementById("bookYear");
    const bookQuantity = document.getElementById("bookQuantity");
    const bookDescription = document.getElementById("bookDescription");

    // CHECK REQUIRED ELEMENTS
    if (!openAddBook || !bookModal || !bookForm || !booksTableBody) {
        console.error(
            "Books Management: Required HTML elements were not found. Check books.html IDs."
        );
        return;
    }

    // STORAGE KEY
    const STORAGE_KEY = "kisiiLibraryBooks";

    // LOAD BOOKS FROM LOCAL STORAGE
    let books = [];

    try {
        books = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

        if (!Array.isArray(books)) {
            books = [];
        }
    } catch (error) {
        console.error("Could not load saved books:", error);
        books = [];
    }

    // SAVE BOOKS
    function saveBooks() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
            return true;
        } catch (error) {
            console.error("Could not save books:", error);
            showMessage("Unable to save books in this browser.", "error");
            return false;
        }
    }

    // SHOW MESSAGE
    function showMessage(message, type) {
        if (!bookMessage) return;

        bookMessage.textContent = message;
        bookMessage.className = "form-message " + type;
    }

    // CLEAR MESSAGE
    function clearMessage() {
        if (bookMessage) {
            bookMessage.textContent = "";
            bookMessage.className = "form-message";
        }
    }

    // OPEN MODAL
    function openModal() {
        bookForm.reset();
        bookId.value = "";

        if (modalTitle) {
            modalTitle.textContent = "Add New Book";
        }

        if (saveBookButton) {
            saveBookButton.textContent = "Save Book";
        }

        clearMessage();

        bookModal.classList.add("show");
        bookModal.setAttribute("aria-hidden", "false");

        if (bookTitle) {
            bookTitle.focus();
        }
    }

    // CLOSE MODAL
    function closeModal() {
        bookModal.classList.remove("show");
        bookModal.setAttribute("aria-hidden", "true");
        bookForm.reset();
        clearMessage();
    }

    // BUTTON EVENTS
    openAddBook.addEventListener("click", openModal);

    if (closeBookModal) {
        closeBookModal.addEventListener("click", closeModal);
    }

    if (cancelBook) {
        cancelBook.addEventListener("click", closeModal);
    }

    // CLOSE WHEN CLICKING OUTSIDE THE FORM
    bookModal.addEventListener("click", function (event) {
        if (event.target === bookModal) {
            closeModal();
        }
    });

    // CLOSE WITH ESCAPE KEY
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && bookModal.classList.contains("show")) {
            closeModal();
        }
    });

    // DETERMINE BOOK STATUS
    function getStatus(book) {
        const quantity = Number(book.quantity) || 0;
        const borrowed = Number(book.borrowed) || 0;
        const available = quantity - borrowed;

        if (available <= 0) {
            return "Unavailable";
        }

        if (borrowed > 0) {
            return "Borrowed";
        }

        return "Available";
    }

    // SAFE HTML TEXT
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (character) {
            const replacements = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return replacements[character];
        });
    }

    // UPDATE STATISTICS
    function updateStatistics() {
        let availableCopies = 0;
        let borrowedCopies = 0;
        let unavailableTitles = 0;

        books.forEach(function (book) {
            const quantity = Number(book.quantity) || 0;
            const borrowed = Number(book.borrowed) || 0;

            availableCopies += Math.max(0, quantity - borrowed);
            borrowedCopies += borrowed;

            if (quantity - borrowed <= 0) {
                unavailableTitles++;
            }
        });

        if (totalBooks) totalBooks.textContent = books.length;
        if (availableBooks) availableBooks.textContent = availableCopies;
        if (borrowedBooks) borrowedBooks.textContent = borrowedCopies;
        if (unavailableBooks) unavailableBooks.textContent = unavailableTitles;
    }

    // DISPLAY BOOKS
    function displayBooks() {
        const searchValue = bookSearch
            ? bookSearch.value.toLowerCase().trim()
            : "";

        const selectedCategory = categoryFilter
            ? categoryFilter.value
            : "";

        const selectedStatus = statusFilter
            ? statusFilter.value
            : "";

        const filteredBooks = books.filter(function (book) {

            const matchesSearch =
                String(book.title || "").toLowerCase().includes(searchValue) ||
                String(book.author || "").toLowerCase().includes(searchValue) ||
                String(book.isbn || "").toLowerCase().includes(searchValue);

            const matchesCategory =
                !selectedCategory || book.category === selectedCategory;

            const matchesStatus =
                !selectedStatus || getStatus(book) === selectedStatus;

            return matchesSearch && matchesCategory && matchesStatus;
        });

        if (bookCount) {
            bookCount.textContent =
                filteredBooks.length +
                (filteredBooks.length === 1 ? " Book" : " Books");
        }

        if (filteredBooks.length === 0) {
            booksTableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-state">
                        No books found. Add a new book or change your search.
                    </td>
                </tr>
            `;

            updateStatistics();
            return;
        }

        booksTableBody.innerHTML = filteredBooks.map(function (book) {

            const status = getStatus(book);
            const statusClass = status.toLowerCase();

            return `
                <tr>
                    <td>${escapeHTML(book.title)}</td>
                    <td>${escapeHTML(book.author)}</td>
                    <td>${escapeHTML(book.isbn)}</td>
                    <td>${escapeHTML(book.category)}</td>
                    <td>${escapeHTML(book.year)}</td>
                    <td>${Number(book.quantity)}</td>

                    <td>
                        <span class="status-badge ${statusClass}">
                            ${status}
                        </span>
                    </td>

                    <td>
                        <button type="button"
                            class="edit-btn"
                            data-action="edit"
                            data-id="${escapeHTML(book.id)}">
                            Edit
                        </button>

                        <button type="button"
                            class="delete-btn"
                            data-action="delete"
                            data-id="${escapeHTML(book.id)}">
                            Delete
                        </button>
                    </td>
                </tr>
            `;
        }).join("");

        updateStatistics();
    }

    // SAVE OR UPDATE BOOK
    bookForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const title = bookTitle.value.trim();
        const author = bookAuthor.value.trim();
        const isbn = bookISBN.value.trim();
        const category = bookCategory.value;
        const publisher = bookPublisher.value.trim();
        const year = Number(bookYear.value);
        const quantity = Number(bookQuantity.value);
        const description = bookDescription.value.trim();

        if (
            !title || !author || !isbn || !category ||
            !bookYear.value || !bookQuantity.value
        ) {
            showMessage("Please complete all required fields.", "error");
            return;
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            showMessage("Quantity must be at least 1.", "error");
            return;
        }

        if (!Number.isInteger(year) || year < 1000 || year > 2100) {
            showMessage("Enter a valid publication year.", "error");
            return;
        }

        const editingId = bookId.value;

        // PREVENT DUPLICATE ISBN
        const duplicateISBN = books.some(function (book) {
            return (
                String(book.isbn).toLowerCase() === isbn.toLowerCase() &&
                String(book.id) !== String(editingId)
            );
        });

        if (duplicateISBN) {
            showMessage("A book with this ISBN already exists.", "error");
            return;
        }

        const existingBook = books.find(function (book) {
            return String(book.id) === String(editingId);
        });

        const borrowed = existingBook
            ? Number(existingBook.borrowed) || 0
            : 0;

        if (quantity < borrowed) {
            showMessage(
                "Quantity cannot be less than the number of borrowed copies.",
                "error"
            );
            return;
        }

        const newBook = {
            id: editingId || (
                window.crypto && window.crypto.randomUUID
                    ? window.crypto.randomUUID()
                    : String(Date.now())
            ),
            title: title,
            author: author,
            isbn: isbn,
            category: category,
            publisher: publisher,
            year: year,
            quantity: quantity,
            borrowed: borrowed,
            description: description
        };

        if (editingId) {
            books = books.map(function (book) {
                return String(book.id) === String(editingId)
                    ? newBook
                    : book;
            });
        } else {
            books.push(newBook);
        }

        if (!saveBooks()) return;

        displayBooks();
        closeModal();

        alert(
            editingId
                ? "Book details updated successfully!"
                : "Book added successfully!"
        );
    });

    // EDIT AND DELETE BUTTONS
    booksTableBody.addEventListener("click", function (event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const action = button.dataset.action;
        const id = button.dataset.id;

        const selectedBook = books.find(function (book) {
            return String(book.id) === String(id);
        });

        if (!selectedBook) return;

        // EDIT BOOK
        if (action === "edit") {

            bookId.value = selectedBook.id;
            bookTitle.value = selectedBook.title;
            bookAuthor.value = selectedBook.author;
            bookISBN.value = selectedBook.isbn;
            bookCategory.value = selectedBook.category;
            bookPublisher.value = selectedBook.publisher || "";
            bookYear.value = selectedBook.year;
            bookQuantity.value = selectedBook.quantity;
            bookDescription.value = selectedBook.description || "";

            if (modalTitle) {
                modalTitle.textContent = "Edit Book Details";
            }

            if (saveBookButton) {
                saveBookButton.textContent = "Update Book";
            }

            clearMessage();

            bookModal.classList.add("show");
            bookModal.setAttribute("aria-hidden", "false");
        }

        // DELETE BOOK
        if (action === "delete") {

            const confirmed = confirm(
                "Are you sure you want to delete this book?"
            );

            if (!confirmed) return;

            if (Number(selectedBook.borrowed) > 0) {
                alert(
                    "This book has borrowed copies. It cannot be deleted until those copies are returned."
                );
                return;
            }

            books = books.filter(function (book) {
                return String(book.id) !== String(id);
            });

            if (saveBooks()) {
                displayBooks();
                alert("Book deleted successfully!");
            }
        }
    });

    // SEARCH
    if (bookSearch) {
        bookSearch.addEventListener("input", displayBooks);
    }

    // CATEGORY FILTER
    if (categoryFilter) {
        categoryFilter.addEventListener("change", displayBooks);
    }

    // STATUS FILTER
    if (statusFilter) {
        statusFilter.addEventListener("change", displayBooks);
    }

    // INITIAL DISPLAY
    displayBooks();

    // EXPOSE FUNCTIONS FOR FUTURE INTEGRATION
    window.BooksManagement = {
        getBooks: function () {
            return [...books];
        },

        refresh: displayBooks
    };

    // JAVASCRIPT LOADING CONFIRMATION
    console.log("Books Management loaded successfully.");
    alert("Books Management JavaScript is working!");

});
