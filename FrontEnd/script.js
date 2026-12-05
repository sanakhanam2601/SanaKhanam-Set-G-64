
/* ==========================================
   CERTITRACK - DIGITAL CERTIFICATE SYSTEM
   ========================================== */

// API CONFIGURATION

const API_URL = "http://localhost:8080/api/certificates";

let certificates = [];

let alertTimer;


// DOM SHORTCUT

const $ = id => document.getElementById(id);


// LOAD DATA WHEN PAGE OPENS

document.addEventListener("DOMContentLoaded", loadCertificates);


// ==========================================
// CONNECTION STATUS
// ==========================================

function setConnection(online) {

    $("statusDot").className =
        online ? "status-dot online" : "status-dot offline";

    $("statusText").textContent =
        online ? "API connected" : "API unavailable";
}


// ==========================================
// ALERT MESSAGE
// ==========================================

function showAlert(message, type = "success") {

    $("alertBox").textContent = message;

    $("alertBox").className = `alert ${type}`;

    clearTimeout(alertTimer);

    alertTimer = setTimeout(() => {
        $("alertBox").classList.add("hidden");
    }, 4500);
}


// ==========================================
// READ API RESPONSE
// ==========================================

async function readResponse(response) {

    const text = await response.text();

    if (!text) return null;

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}


function getErrorMessage(data, response) {

    if (typeof data === "string" && data.trim()) {
        return data;
    }

    if (data && typeof data === "object") {

        return data.message ||
            data.error ||
            data.detail ||
            `Request failed (${response.status})`;
    }

    return `Request failed (${response.status})`;
}


// ==========================================
// HTML SAFETY
// ==========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, ch => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[ch]);
}


// ==========================================
// DATE FORMAT
// ==========================================

function formatDate(date) {

    if (!date) return "—";

    const parts = String(date).split("-");

    if (parts.length !== 3) return date;

    const [year, month, day] = parts;

    const parsed = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    );

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


// ==========================================
// LOAD CERTIFICATES - GET
// ==========================================

async function loadCertificates() {

    $("certificateTableBody").innerHTML = `
        <tr>
            <td colspan="8" class="empty">
                Loading certificates...
            </td>
        </tr>
    `;

    try {

        const response = await fetch(API_URL, {
            headers: {
                Accept: "application/json"
            }
        });

        const data = await readResponse(response);

        if (!response.ok) {
            throw new Error(getErrorMessage(data, response));
        }

        if (!Array.isArray(data)) {
            throw new Error("GET API must return a JSON array.");
        }

        certificates = data;

        setConnection(true);

        renderAll();

    } catch (error) {

        certificates = [];

        setConnection(false);

        updateStats();

        updateFilters();

        $("certificateTableBody").innerHTML = `
            <tr>
                <td colspan="8" class="empty">
                    Unable to load certificates.
                    <br><br>
                    ${escapeHTML(error.message)}
                    <br><br>
                    Check whether your Spring Boot application is running.
                </td>
            </tr>
        `;

        $("recordCount").textContent =
            "Showing 0 certificates";

        showAlert(error.message, "error");
    }
}


// ==========================================
// RENDER ALL SECTIONS
// ==========================================

function renderAll() {

    updateStats();

    updateFilters();

    renderTable();
}


// ==========================================
// DASHBOARD STATISTICS
// ==========================================

function updateStats() {

    const total = certificates.length;

    const uniqueStudents = new Set(
        certificates.map(c =>
            String(c.studentName || "").trim().toLowerCase()
        ).filter(Boolean)
    ).size;

    const courseCount = certificates.filter(c =>
        String(c.certificateType || "").toLowerCase().includes("course")
    ).length;

    const latest = certificates
        .map(c => c.issueDate)
        .filter(Boolean)
        .sort()
        .at(-1);


    $("totalCertificates").textContent = total;

    $("totalStudents").textContent = uniqueStudents;

    $("courseCertificates").textContent = courseCount;

    $("latestDate").textContent =
        latest ? formatDate(latest) : "—";
}


// ==========================================
// UPDATE FILTER OPTIONS
// ==========================================

function updateFilters() {

    const typeSelect = $("typeFilter");

    const gradeSelect = $("gradeFilter");

    const oldType = typeSelect.value;

    const oldGrade = gradeSelect.value;


    const types = [
        ...new Set(
            certificates
                .map(c => String(c.certificateType || "").trim())
                .filter(Boolean)
        )
    ].sort();


    const grades = [
        ...new Set(
            certificates
                .map(c => String(c.grade || "").trim())
                .filter(Boolean)
        )
    ].sort();


    typeSelect.innerHTML =
        '<option value="">All certificate types</option>' +
        types.map(type =>
            `<option value="${escapeHTML(type)}">${escapeHTML(type)}</option>`
        ).join("");


    gradeSelect.innerHTML =
        '<option value="">All grades</option>' +
        grades.map(grade =>
            `<option value="${escapeHTML(grade)}">${escapeHTML(grade)}</option>`
        ).join("");


    if (types.includes(oldType)) {
        typeSelect.value = oldType;
    }

    if (grades.includes(oldGrade)) {
        gradeSelect.value = oldGrade;
    }
}


// ==========================================
// DISPLAY CERTIFICATES - GET
// ==========================================

function renderTable() {

    const query = $("searchInput").value.trim().toLowerCase();

    const typeFilter = $("typeFilter").value;

    const gradeFilter = $("gradeFilter").value;

    const sort = $("sortFilter").value;


    const rows = certificates.filter(certificate => {

        const searchable = [
            certificate.certificateNumber,
            certificate.studentName,
            certificate.courseName,
            certificate.certificateType,
            certificate.grade,
            certificate.issuedBy
        ].join(" ").toLowerCase();


        return searchable.includes(query)

            && (!typeFilter ||
                certificate.certificateType === typeFilter)

            && (!gradeFilter ||
                certificate.grade === gradeFilter);
    });


    // SORT RECORDS

    rows.sort((a, b) => {

        if (sort === "date-asc") {
            return String(a.issueDate || "")
                .localeCompare(String(b.issueDate || ""));
        }

        if (sort === "student-asc") {
            return String(a.studentName || "")
                .localeCompare(String(b.studentName || ""));
        }

        if (sort === "course-asc") {
            return String(a.courseName || "")
                .localeCompare(String(b.courseName || ""));
        }

        return String(b.issueDate || "")
            .localeCompare(String(a.issueDate || ""));
    });


    if (!rows.length) {

        $("certificateTableBody").innerHTML = `
            <tr>
                <td colspan="8" class="empty">
                    No certificates found.
                    <br><br>
                    Try changing your search or filters.
                </td>
            </tr>
        `;

    } else {

        $("certificateTableBody").innerHTML =
            rows.map(certificate => {

                return `
                    <tr>

                        <td>
                            <div class="certificate-title">
                                📜 ${escapeHTML(certificate.certificateNumber)}
                            </div>

                            <div class="certificate-id">
                                ID: ${escapeHTML(certificate.certificateId)}
                            </div>
                        </td>

                        <td>
                            <span class="student-name">
                                ${escapeHTML(certificate.studentName)}
                            </span>
                        </td>

                        <td>
                            ${escapeHTML(certificate.courseName)}
                        </td>

                        <td>
                            <span class="type-pill">
                                ${escapeHTML(certificate.certificateType)}
                            </span>
                        </td>

                        <td>
                            📅 ${escapeHTML(formatDate(certificate.issueDate))}
                        </td>

                        <td>
                            <span class="grade-pill">
                                ${escapeHTML(certificate.grade)}
                            </span>
                        </td>

                        <td>
                            ${escapeHTML(certificate.issuedBy)}
                        </td>

                        <td>
                            <div class="action-group">

                                <button
                                    class="action-btn view-btn"
                                    data-action="view"
                                    data-id="${escapeHTML(certificate.certificateId)}">
                                    View
                                </button>

                                <button
                                    class="action-btn edit-btn"
                                    data-action="edit"
                                    data-id="${escapeHTML(certificate.certificateId)}">
                                    Edit
                                </button>

                                <button
                                    class="action-btn delete-btn"
                                    data-action="delete"
                                    data-id="${escapeHTML(certificate.certificateId)}">
                                    Delete
                                </button>

                            </div>
                        </td>

                    </tr>
                `;

            }).join("");
    }


    $("recordCount").textContent =
        `Showing ${rows.length} of ${certificates.length} certificates`;
}


// ==========================================
// OPEN ADD CERTIFICATE FORM
// ==========================================

function openAddForm() {

    $("certificateForm").reset();

    $("certificateId").value = "";

    $("modalTitle").textContent =
        "Issue a new certificate";

    $("saveBtn").textContent =
        "Save Certificate";

    $("modalOverlay").classList.remove("hidden");

    $("certificateNumber").focus();
}


// ==========================================
// OPEN EDIT CERTIFICATE FORM
// ==========================================

function openEditForm(id) {

    const certificate = certificates.find(
        item => String(item.certificateId) === String(id)
    );

    if (!certificate) {

        showAlert(
            "Certificate not found. Refresh and try again.",
            "error"
        );

        return;
    }


    $("certificateId").value =
        certificate.certificateId;

    $("certificateNumber").value =
        certificate.certificateNumber ?? "";

    $("studentName").value =
        certificate.studentName ?? "";

    $("courseName").value =
        certificate.courseName ?? "";

    $("certificateType").value =
        certificate.certificateType ?? "";

    $("issueDate").value =
        certificate.issueDate ?? "";

    $("grade").value =
        certificate.grade ?? "";

    $("issuedBy").value =
        certificate.issuedBy ?? "";


    $("modalTitle").textContent =
        "Update certificate details";

    $("saveBtn").textContent =
        "Update Certificate";

    $("modalOverlay").classList.remove("hidden");

    $("certificateNumber").focus();
}


// ==========================================
// CLOSE FORM
// ==========================================

function closeForm() {

    $("modalOverlay").classList.add("hidden");

    $("certificateForm").reset();

    $("certificateId").value = "";
}


// ==========================================
// GET FORM DATA
// ==========================================

function getFormData() {

    return {

        certificateNumber:
            $("certificateNumber").value.trim(),

        studentName:
            $("studentName").value.trim(),

        courseName:
            $("courseName").value.trim(),

        certificateType:
            $("certificateType").value,

        issueDate:
            $("issueDate").value,

        grade:
            $("grade").value,

        issuedBy:
            $("issuedBy").value.trim()

    };
}


// ==========================================
// FORM VALIDATION
// ==========================================

function validateForm(data) {

    if (
        !data.certificateNumber ||
        !data.studentName ||
        !data.courseName ||
        !data.certificateType ||
        !data.issueDate ||
        !data.grade ||
        !data.issuedBy
    ) {

        return "Please complete all required fields.";
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.issueDate)) {

        return "Please select a valid issue date.";
    }

    return "";
}


// ==========================================
// POST AND PUT OPERATIONS
// ==========================================

$("certificateForm").addEventListener("submit", async event => {

    event.preventDefault();

    const id = $("certificateId").value;

    const editing = Boolean(id);

    const data = getFormData();

    const error = validateForm(data);


    if (error) {

        showAlert(error, "error");

        return;
    }


    $("saveBtn").disabled = true;

    $("saveBtn").textContent =
        editing ? "Updating..." : "Saving...";


    try {

        const response = await fetch(
            editing
                ? `${API_URL}/${encodeURIComponent(id)}`
                : API_URL,
            {
                method: editing ? "PUT" : "POST",

                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },

                body: JSON.stringify(data)
            }
        );


        const result = await readResponse(response);

        if (!response.ok) {

            throw new Error(getErrorMessage(result, response));
        }


        closeForm();

        await loadCertificates();

        showAlert(
            editing
                ? "Certificate updated successfully! 🎉"
                : "New certificate issued successfully! 🎓",
            "success"
        );


    } catch (error) {

        showAlert(error.message, "error");

    } finally {

        $("saveBtn").disabled = false;

        $("saveBtn").textContent =
            editing ? "Update Certificate" : "Save Certificate";
    }

});


// ==========================================
// GET CERTIFICATE BY ID
// ==========================================

async function viewCertificate(id) {

    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            {
                headers: {
                    Accept: "application/json"
                }
            }
        );


        const certificate = await readResponse(response);

        if (!response.ok) {

            throw new Error(getErrorMessage(certificate, response));
        }

        if (!certificate || typeof certificate !== "object") {

            throw new Error("Certificate details could not be read.");
        }


        const details = [

            ["Certificate ID", certificate.certificateId],

            ["Certificate number", certificate.certificateNumber],

            ["Student name", certificate.studentName],

            ["Course name", certificate.courseName],

            ["Certificate type", certificate.certificateType],

            ["Issue date", formatDate(certificate.issueDate)],

            ["Grade", certificate.grade],

            ["Issued by", certificate.issuedBy]

        ];


        $("viewDetails").innerHTML = details.map(([label, value]) => {

            return `
                <div class="detail-card">

                    <div class="detail-label">
                        ${escapeHTML(label)}
                    </div>

                    <div class="detail-value">
                        ${escapeHTML(value ?? "—")}
                    </div>

                </div>
            `;

        }).join("");


        $("viewOverlay").classList.remove("hidden");


    } catch (error) {

        showAlert(error.message, "error");
    }

}


// ==========================================
// CLOSE VIEW MODAL
// ==========================================

function closeView() {

    $("viewOverlay").classList.add("hidden");
}


// ==========================================
// DELETE CERTIFICATE
// ==========================================

async function deleteCertificate(id) {

    const certificate = certificates.find(
        item => String(item.certificateId) === String(id)
    );


    if (!certificate) {

        showAlert(
            "Certificate not found. Refresh and try again.",
            "error"
        );

        return;
    }


    const confirmed = window.confirm(
        `Are you sure you want to delete certificate "${certificate.certificateNumber}"?`
    );


    if (!confirmed) return;


    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            {
                method: "DELETE",

                headers: {
                    Accept: "application/json"
                }
            }
        );


        const result = await readResponse(response);

        if (!response.ok) {

            throw new Error(getErrorMessage(result, response));
        }


        await loadCertificates();

        showAlert(
            "Certificate deleted successfully.",
            "success"
        );


    } catch (error) {

        showAlert(error.message, "error");
    }

}


// ==========================================
// TABLE ACTIONS
// ==========================================

$("certificateTableBody").addEventListener("click", event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;


    if (button.dataset.action === "view") {
        viewCertificate(id);
    }

    if (button.dataset.action === "edit") {
        openEditForm(id);
    }

    if (button.dataset.action === "delete") {
        deleteCertificate(id);
    }

});


// ==========================================
// BUTTON EVENTS
// ==========================================

$("addBtn").addEventListener("click", openAddForm);

$("refreshBtn").addEventListener("click", loadCertificates);

$("closeBtn").addEventListener("click", closeForm);

$("cancelBtn").addEventListener("click", closeForm);

$("closeViewBtn").addEventListener("click", closeView);

$("closeViewAction").addEventListener("click", closeView);


// ==========================================
// SEARCH
// ==========================================

$("searchInput").addEventListener("input", renderTable);


// ==========================================
// FILTERS AND SORTING
// ==========================================

$("typeFilter").addEventListener("change", renderTable);

$("gradeFilter").addEventListener("change", renderTable);

$("sortFilter").addEventListener("change", renderTable);


// ==========================================
// CLICK OUTSIDE MODAL TO CLOSE
// ==========================================

$("modalOverlay").addEventListener("click", event => {

    if (event.target === $("modalOverlay")) {
        closeForm();
    }

});


$("viewOverlay").addEventListener("click", event => {

    if (event.target === $("viewOverlay")) {
        closeView();
    }

});


// ==========================================
// ESCAPE KEY
// ==========================================

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        closeForm();

        closeView();
    }

});
