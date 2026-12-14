
/* =====================================================
   KISII UNIVERSITY LIBRARY MANAGEMENT SYSTEM
   STUDENTS AND MEMBERS MANAGEMENT JAVASCRIPT
   ===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    // -------------------------------------------------
    // HTML ELEMENTS
    // -------------------------------------------------

    const membersTableBody = document.getElementById("membersTableBody");

    const totalMembers = document.getElementById("totalMembers");
    const studentMembers = document.getElementById("studentMembers");
    const staffMembers = document.getElementById("staffMembers");
    const activeMembers = document.getElementById("activeMembers");

    const searchInput = document.getElementById("searchInput");
    const typeFilter = document.getElementById("typeFilter");
    const statusFilter = document.getElementById("statusFilter");

    const addMemberBtn = document.getElementById("addMemberBtn");
    const refreshBtn = document.getElementById("refreshBtn");

    const memberModal = document.getElementById("memberModal");
    const detailsModal = document.getElementById("detailsModal");

    const memberForm = document.getElementById("memberForm");

    const modalTitle = document.getElementById("modalTitle");
    const saveMemberBtn = document.getElementById("saveMemberBtn");

    const closeModalBtn = document.getElementById("closeModalBtn");
    const cancelBtn = document.getElementById("cancelBtn");

    const closeDetailsBtn = document.getElementById("closeDetailsBtn");
    const closeDetailsActionBtn = document.getElementById("closeDetailsActionBtn");

    const messageBox = document.getElementById("messageBox");
    const logoutBtn = document.getElementById("logoutBtn");

    const memberIdInput = document.getElementById("memberId");
    const registrationNumberInput = document.getElementById("registrationNumber");
    const firstNameInput = document.getElementById("firstName");
    const lastNameInput = document.getElementById("lastName");
    const emailInput = document.getElementById("email");
    const phoneNumberInput = document.getElementById("phoneNumber");
    const memberTypeInput = document.getElementById("memberType");

    const memberDetailsContent = document.getElementById("memberDetailsContent");

    // -------------------------------------------------
    // APPLICATION DATA
    // -------------------------------------------------

    let members = [];
    let selectedMember = null;

    // -------------------------------------------------
    // INITIALIZE APPLICATION
    // -------------------------------------------------

    loadMembers();

    addMemberBtn.addEventListener("click", openRegistrationModal);

    refreshBtn.addEventListener("click", loadMembers);

    searchInput.addEventListener("input", displayMembers);

    typeFilter.addEventListener("change", displayMembers);

    statusFilter.addEventListener("change", displayMembers);

    closeModalBtn.addEventListener("click", closeMemberModal);

    cancelBtn.addEventListener("click", closeMemberModal);

    closeDetailsBtn.addEventListener("click", closeDetailsModal);

    closeDetailsActionBtn.addEventListener("click", closeDetailsModal);

    memberForm.addEventListener("submit", saveMember);

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            if (window.Api && typeof Api.logout === "function") {
                Api.logout();
            }
        });
    }

    // Close modals when clicking outside their content.

    memberModal.addEventListener("click", function (event) {
        if (event.target === memberModal) {
            closeMemberModal();
        }
    });

    detailsModal.addEventListener("click", function (event) {
        if (event.target === detailsModal) {
            closeDetailsModal();
        }
    });

    // -------------------------------------------------
    // LOAD MEMBERS FROM THE API
    // -------------------------------------------------

    async function loadMembers() {

        membersTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-message">
                    Loading library members...
                </td>
            </tr>
        `;

        showMessage("", "");

        try {

            if (!window.Api || typeof Api.getMembers !== "function") {
                throw new Error(
                    "The API service or getMembers method is unavailable. Check api.js."
                );
            }

            const response = await Api.getMembers();

            members = extractMembers(response);

            updateStatistics();
            displayMembers();

        } catch (error) {

            console.error("Error loading members:", error);

            members = [];

            updateStatistics();

            membersTableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-message">
                        Unable to load library members.
                        Check whether the backend API is running.
                    </td>
                </tr>
            `;

            showMessage(
                error.message || "Failed to load members.",
                "error"
            );
        }
    }

    // -------------------------------------------------
    // EXTRACT MEMBER ARRAY FROM API RESPONSE
    // -------------------------------------------------

    function extractMembers(response) {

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

        if (response && Array.isArray(response.members)) {
            return response.members;
        }

        return [];
    }

    // -------------------------------------------------
    // UPDATE MEMBER STATISTICS
    // -------------------------------------------------

    function updateStatistics() {

        const total = members.length;

        const students = members.filter(function (member) {
            return normalize(member.memberType) === "student";
        }).length;

        const staff = members.filter(function (member) {
            return normalize(member.memberType) === "staff";
        }).length;

        const active = members.filter(function (member) {
            return normalize(member.status) === "active";
        }).length;

        totalMembers.textContent = total;
        studentMembers.textContent = students;
        staffMembers.textContent = staff;
        activeMembers.textContent = active;
    }

    // -------------------------------------------------
    // DISPLAY MEMBERS IN THE TABLE
    // -------------------------------------------------

    function displayMembers() {

        const searchTerm = searchInput.value.toLowerCase().trim();
        const selectedType = typeFilter.value;
        const selectedStatus = statusFilter.value;

        const filteredMembers = members.filter(function (member) {

            const fullName =
                `${member.firstName || ""} ${member.lastName || ""}`
                    .toLowerCase();

            const registrationNumber =
                String(member.registrationNumber || "").toLowerCase();

            const email =
                String(member.email || "").toLowerCase();

            const matchesSearch =
                fullName.includes(searchTerm) ||
                registrationNumber.includes(searchTerm) ||
                email.includes(searchTerm);

            const matchesType =
                selectedType === "all" ||
                normalize(member.memberType) === selectedType;

            const matchesStatus =
                selectedStatus === "all" ||
                normalize(member.status) === selectedStatus;

            return matchesSearch && matchesType && matchesStatus;
        });

        if (filteredMembers.length === 0) {

            membersTableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-message">
                        No matching members found.
                    </td>
                </tr>
            `;

            return;
        }

        membersTableBody.innerHTML = filteredMembers.map(function (member) {

            const fullName =
                `${member.firstName || ""} ${member.lastName || ""}`.trim();

            const status = normalize(member.status);
            const type = normalize(member.memberType);

            const statusClass =
                status === "active" || status === "inactive"
                    ? status
                    : "unknown";

            const memberType =
                type === "student" || type === "staff"
                    ? type
                    : "unknown";

            return `
                <tr>
                    <td>${escapeHTML(member.id ?? "-")}</td>

                    <td>
                        ${escapeHTML(member.registrationNumber || "-")}
                    </td>

                    <td>${escapeHTML(fullName || "-")}</td>

                    <td>${escapeHTML(member.email || "-")}</td>

                    <td>${escapeHTML(member.phoneNumber || "-")}</td>

                    <td>
                        <span class="type-badge">
                            ${capitalize(memberType)}
                        </span>
                    </td>

                    <td>
                        <span class="status-badge status-${statusClass}">
                            ${capitalize(status || "Unknown")}
                        </span>
                    </td>

                    <td>
                        <div class="action-buttons">

                            <button
                                type="button"
                                class="action-btn view-btn"
                                data-action="view"
                                data-id="${escapeHTML(member.id)}">
                                View
                            </button>

                            <button
                                type="button"
                                class="action-btn edit-btn"
                                data-action="edit"
                                data-id="${escapeHTML(member.id)}">
                                Edit
                            </button>

                            ${
                                status === "active"
                                ? `
                                    <button
                                        type="button"
                                        class="action-btn deactivate-btn"
                                        data-action="deactivate"
                                        data-id="${escapeHTML(member.id)}">
                                        Deactivate
                                    </button>
                                `
                                : ""
                            }

                        </div>
                    </td>
                </tr>
            `;

        }).join("");

        attachTableActionEvents();
    }

    // -------------------------------------------------
    // ATTACH TABLE ACTION EVENTS
    // -------------------------------------------------

    function attachTableActionEvents() {

        const actionButtons = membersTableBody.querySelectorAll("[data-action]");

        actionButtons.forEach(function (button) {

            button.addEventListener("click", async function () {

                const action = button.dataset.action;
                const memberId = button.dataset.id;

                const member = members.find(function (item) {
                    return String(item.id) === String(memberId);
                });

                if (!member) {
                    showMessage("Member record could not be found.", "error");
                    return;
                }

                if (action === "view") {
                    viewMember(member);
                }

                if (action === "edit") {
                    openEditModal(member);
                }

                if (action === "deactivate") {
                    await deactivateMember(member);
                }
            });
        });
    }

    // -------------------------------------------------
    // OPEN REGISTRATION MODAL
    // -------------------------------------------------

    function openRegistrationModal() {

        selectedMember = null;

        memberForm.reset();
        memberIdInput.value = "";

        modalTitle.textContent = "Register New Member";
        saveMemberBtn.textContent = "Register Member";

        memberModal.classList.add("show");
    }

    // -------------------------------------------------
    // OPEN EDIT MEMBER MODAL
    // -------------------------------------------------

    function openEditModal(member) {

        selectedMember = member;

        memberIdInput.value = member.id;
        registrationNumberInput.value = member.registrationNumber || "";
        firstNameInput.value = member.firstName || "";
        lastNameInput.value = member.lastName || "";
        emailInput.value = member.email || "";
        phoneNumberInput.value = member.phoneNumber || "";
        memberTypeInput.value = member.memberType || "";

        modalTitle.textContent = "Update Member Details";
        saveMemberBtn.textContent = "Save Changes";

        memberModal.classList.add("show");
    }

    // -------------------------------------------------
    // CLOSE REGISTRATION / EDIT MODAL
    // -------------------------------------------------

    function closeMemberModal() {
        memberModal.classList.remove("show");
        memberForm.reset();
        memberIdInput.value = "";
        selectedMember = null;
    }

    // -------------------------------------------------
    // SAVE NEW MEMBER OR UPDATE EXISTING MEMBER
    // -------------------------------------------------

    async function saveMember(event) {

        event.preventDefault();

        const registrationNumber =
            registrationNumberInput.value.trim();

        const firstName =
            firstNameInput.value.trim();

        const lastName =
            lastNameInput.value.trim();

        const email =
            emailInput.value.trim();

        const phoneNumber =
            phoneNumberInput.value.trim();

        const memberType =
            memberTypeInput.value;

        // Required field validation.

        if (!registrationNumber || !firstName || !lastName || !memberType) {

            showMessage(
                "Please complete all required member fields.",
                "error"
            );

            return;
        }

        if (!["student", "staff"].includes(memberType)) {

            showMessage(
                "Please select a valid member type.",
                "error"
            );

            return;
        }

        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

            showMessage(
                "Please enter a valid email address.",
                "error"
            );

            return;
        }

        if (!window.Api) {
            showMessage("API service is unavailable.", "error");
            return;
        }

        // These field names follow the MemberInput API schema.

        const memberData = {
            registrationNumber: registrationNumber,
            firstName: firstName,
            lastName: lastName,
            memberType: memberType
        };

        // Optional fields are included only when supplied.

        if (email) {
            memberData.email = email;
        }

        if (phoneNumber) {
            memberData.phoneNumber = phoneNumber;
        }

        saveMemberBtn.disabled = true;
        saveMemberBtn.textContent = "Saving...";

        try {

            if (selectedMember) {

                if (typeof Api.updateMember !== "function") {
                    throw new Error(
                        "The updateMember method is unavailable in api.js."
                    );
                }

                await Api.updateMember(selectedMember.id, memberData);

                closeMemberModal();

                showMessage(
                    "Member details updated successfully.",
                    "success"
                );

            } else {

                if (typeof Api.registerMember !== "function") {
                    throw new Error(
                        "The registerMember method is unavailable in api.js."
                    );
                }

                await Api.registerMember(memberData);

                closeMemberModal();

                showMessage(
                    "New library member registered successfully.",
                    "success"
                );
            }

            await loadMembers();

        } catch (error) {

            console.error("Error saving member:", error);

            showMessage(
                error.message || "Unable to save member information.",
                "error"
            );

        } finally {

            saveMemberBtn.disabled = false;

            saveMemberBtn.textContent = selectedMember
                ? "Save Changes"
                : "Register Member";
        }
    }

    // -------------------------------------------------
    // VIEW MEMBER DETAILS
    // -------------------------------------------------

    async function viewMember(member) {

        let details = member;

        // Request the latest record when the API method exists.

        if (window.Api && typeof Api.getMember === "function") {

            try {

                const response = await Api.getMember(member.id);

                if (response && response.data) {
                    details = response.data;
                } else if (response) {
                    details = response;
                }

            } catch (error) {

                console.warn(
                    "Could not retrieve latest member details. Showing listed record.",
                    error
                );
            }
        }

        const fullName =
            `${details.firstName || ""} ${details.lastName || ""}`.trim();

        memberDetailsContent.innerHTML = `
            <div class="detail-item">
                <label>Member ID</label>
                <strong>${escapeHTML(details.id ?? "-")}</strong>
            </div>

            <div class="detail-item">
                <label>Registration Number</label>
                <strong>${escapeHTML(details.registrationNumber || "-")}</strong>
            </div>

            <div class="detail-item">
                <label>Full Name</label>
                <strong>${escapeHTML(fullName || "-")}</strong>
            </div>

            <div class="detail-item">
                <label>Member Type</label>
                <strong>${escapeHTML(capitalize(details.memberType || "-"))}</strong>
            </div>

            <div class="detail-item">
                <label>Email Address</label>
                <strong>${escapeHTML(details.email || "-")}</strong>
            </div>

            <div class="detail-item">
                <label>Phone Number</label>
                <strong>${escapeHTML(details.phoneNumber || "-")}</strong>
            </div>

            <div class="detail-item">
                <label>Membership Status</label>
                <strong>${escapeHTML(capitalize(details.status || "-"))}</strong>
            </div>
        `;

        detailsModal.classList.add("show");
    }

    // -------------------------------------------------
    // CLOSE MEMBER DETAILS MODAL
    // -------------------------------------------------

    function closeDetailsModal() {
        detailsModal.classList.remove("show");
        memberDetailsContent.innerHTML = "";
    }

    // -------------------------------------------------
    // DEACTIVATE MEMBER
    // -------------------------------------------------

    async function deactivateMember(member) {

        const fullName =
            `${member.firstName || ""} ${member.lastName || ""}`.trim();

        const confirmed = confirm(
            `Are you sure you want to deactivate ${fullName || member.registrationNumber}?`
        );

        if (!confirmed) {
            return;
        }

        if (!window.Api || typeof Api.deactivateMember !== "function") {

            showMessage(
                "The deactivateMember method is unavailable in api.js.",
                "error"
            );

            return;
        }

        try {

            await Api.deactivateMember(member.id);

            showMessage(
                "Member deactivated successfully.",
                "success"
            );

            await loadMembers();

        } catch (error) {

            console.error("Error deactivating member:", error);

            showMessage(
                error.message || "Unable to deactivate member.",
                "error"
            );
        }
    }

    // -------------------------------------------------
    // NORMALIZE TEXT
    // -------------------------------------------------

    function normalize(value) {
        return String(value || "").toLowerCase().trim();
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
    // PUBLIC FUNCTIONS
    // -------------------------------------------------

    window.StudentsManagement = {
        refresh: loadMembers,

        getMembers: function () {
            return members;
        },

        search: function (searchTerm) {
            searchInput.value = searchTerm || "";
            displayMembers();
        }
    };

});
