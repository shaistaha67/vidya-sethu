
// ==========================================
// 1. FETCH SCHOLARSHIPS FROM DATABASE
// ==========================================

async function loadScholarships() {

    const tableBody = document.getElementById("scholarshipTableBody");
    const scholarshipCount = document.getElementById("scholarshipCount");

    if (!tableBody) return;

    tableBody.innerHTML = `
        <tr>
            <td colspan="7">Loading scholarships...</td>
        </tr>
    `;

    try {

        const response = await fetch("/api/uploads/scholarships", {
            method: "GET",
            credentials: "same-origin"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to fetch scholarships.");
        }

        const scholarships = result.scholarships || [];

        if (scholarshipCount) {
            scholarshipCount.textContent = scholarships.length + " Scholarships";
        }

        tableBody.replaceChildren();

        if (scholarships.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 7;
            cell.textContent = "No scholarships available.";

            row.appendChild(cell);
            tableBody.appendChild(row);

            return;
        }

        scholarships.forEach((scholarship, index) => {

            const row = document.createElement("tr");

            // Serial Number
            const serialCell = document.createElement("td");
            serialCell.textContent = index + 1;

            // Scholarship Name
            const nameCell = document.createElement("td");
            nameCell.textContent = scholarship.scholarshipName || "N/A";

            // File
            const fileCell = document.createElement("td");
            const fileLink = document.createElement("a");

            fileLink.href = scholarship.fileUrl;
            fileLink.textContent = "View File";
            fileLink.target = "_blank";
            fileLink.rel = "noopener noreferrer";

            fileCell.appendChild(fileLink);

            // Website
            const websiteCell = document.createElement("td");

            if (scholarship.websiteUrl) {

                const websiteLink = document.createElement("a");

                websiteLink.href = scholarship.websiteUrl;
                websiteLink.textContent = "Visit Website";
                websiteLink.target = "_blank";
                websiteLink.rel = "noopener noreferrer";

                websiteCell.appendChild(websiteLink);

            } else {
                websiteCell.textContent = "N/A";
            }

            // Qualification
            const qualificationCell = document.createElement("td");
            qualificationCell.textContent = scholarship.qualification || "N/A";

            // Gender Eligibility
            const genderCell = document.createElement("td");
            genderCell.textContent = scholarship.genderEligibility || "N/A";

            // Edit and Delete Buttons
            const actionCell = document.createElement("td");

            const editButton = document.createElement("button");

            editButton.textContent = "Edit";
            editButton.type = "button";
            editButton.className = "edit-btn";

            editButton.addEventListener("click", function() {
                openEditModal(scholarship);
            });

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.type = "button";
            deleteButton.className = "delete-btn";

            deleteButton.addEventListener("click", function() {
                deleteScholarship(scholarship.uploadId);
            });

            actionCell.appendChild(editButton);
            actionCell.appendChild(deleteButton);

            // Add all seven columns
            row.appendChild(serialCell);
            row.appendChild(nameCell);
            row.appendChild(fileCell);
            row.appendChild(websiteCell);
            row.appendChild(qualificationCell);
            row.appendChild(genderCell);
            row.appendChild(actionCell);

            tableBody.appendChild(row);

        });

    } catch (error) {

        console.error("Scholarship fetching error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="7">Unable to load scholarships.</td>
            </tr>
        `;
    }
}


// ==========================================
// 2. UPLOAD SCHOLARSHIP WITH ELIGIBILITY
// ==========================================

const scholarshipForm = document.getElementById("scholarshipForm");

if (scholarshipForm) {

    scholarshipForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const fileInput = document.getElementById("scholarshipFile");
        const nameInput = document.getElementById("scholarshipName");
        const websiteInput = document.getElementById("websiteName");
        const qualificationInput = document.getElementById("qualification");
		const genderInput = document.querySelector(
		    'input[name="genderEligibility"]:checked'
		);

        const uploadButton = scholarshipForm.querySelector(".upload-btn");

        if (!uploadButton) return;

        const file = fileInput.files[0];
        const scholarshipName = nameInput.value.trim();

        let websiteName = websiteInput.value.trim();

        const qualification = qualificationInput.value;
        const genderEligibility = genderInput ? genderInput.value : "ALL";

        if (!file || !scholarshipName || !websiteName) {

            Swal.fire({
                title: "Missing Details!",
                text: "Please fill in all scholarship details.",
                icon: "warning",
                confirmButtonColor: "#263c85"
            });

            return;
        }

        const allowedExtensions = /\.(pdf|doc|docx)$/i;

        if (!allowedExtensions.test(file.name)) {

            Swal.fire({
                title: "Invalid File!",
                text: "Only PDF, DOC and DOCX files are allowed.",
                icon: "warning",
                confirmButtonColor: "#263c85"
            });

            return;
        }

        websiteName = normalizeWebsite(websiteName);

        if (!websiteName) {

            Swal.fire({
                title: "Invalid URL!",
                text: "Please enter a valid website URL.",
                icon: "warning",
                confirmButtonColor: "#263c85"
            });

            return;
        }

        const formData = new FormData();

        formData.append("file", file);
        formData.append("scholarshipName", scholarshipName);
        formData.append("websiteName", websiteName);
        formData.append("qualification", qualification);
        formData.append("genderEligibility", genderEligibility);

        const originalButtonText = uploadButton.textContent;

        uploadButton.disabled = true;
        uploadButton.textContent = "Uploading...";

        try {

            Swal.fire({
                title: "Uploading Scholarship...",
                text: "Please wait while your scholarship is being uploaded.",
                allowOutsideClick: false,
                allowEscapeKey: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });

            const response = await fetch("/api/uploads/scholarship", {
                method: "POST",
                body: formData,
                credentials: "same-origin"
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Scholarship upload failed.");
            }

            scholarshipForm.reset();

            await loadScholarships();

            Swal.fire({
                title: "Uploaded Successfully!",
                text: "Scholarship has been uploaded successfully.",
                icon: "success",
                confirmButtonText: "OK",
                confirmButtonColor: "#263c85"
            });

        } catch (error) {

            console.error("Scholarship upload error:", error);

            Swal.fire({
                title: "Upload Failed!",
                text: error.message || "Something went wrong.",
                icon: "error",
                confirmButtonColor: "#263c85"
            });

        } finally {

            uploadButton.disabled = false;
            uploadButton.textContent = originalButtonText;
        }

    });
}


// ==========================================
// 3. NORMALIZE WEBSITE URL
// ==========================================

function normalizeWebsite(value) {

    try {

        const url = new URL(
            /^https?:\/\//i.test(value) ? value : "https://" + value
        );

        if (!["http:", "https:"].includes(url.protocol)) {
            return null;
        }

        return url.href;

    } catch (error) {
        return null;
    }
}


// ==========================================
// 4. OPEN EDIT POPUP
// ==========================================

function openEditModal(scholarship) {

    document.getElementById("editUploadId").value =
        scholarship.uploadId;

    document.getElementById("editScholarshipName").value =
        scholarship.scholarshipName || "";

    document.getElementById("editWebsiteName").value =
        scholarship.websiteUrl || "";

    // Set existing qualification
    document.getElementById("editQualification").value =
        scholarship.qualification || "ALL";

    // Set existing gender eligibility
    document.getElementById("editGenderEligibility").value =
        scholarship.genderEligibility || "ALL";

    document.getElementById("editScholarshipFile").value = "";

    document.getElementById("editScholarshipModal").style.display = "flex";
}


// ==========================================
// 5. CLOSE EDIT POPUP
// ==========================================

function closeEditModal() {

    const editModal = document.getElementById("editScholarshipModal");
    const editForm = document.getElementById("editScholarshipForm");

    if (editModal) {
        editModal.style.display = "none";
    }

    if (editForm) {
        editForm.reset();
    }
}


// Edit modal event listeners

const closeEditButton = document.getElementById("closeEditModal");
const cancelEditButton = document.getElementById("cancelEditBtn");
const editModal = document.getElementById("editScholarshipModal");

if (closeEditButton) {
    closeEditButton.addEventListener("click", closeEditModal);
}

if (cancelEditButton) {
    cancelEditButton.addEventListener("click", closeEditModal);
}

if (editModal) {

    editModal.addEventListener("click", function(event) {

        if (event.target === editModal) {
            closeEditModal();
        }

    });
}


// ==========================================
// 6. UPDATE SCHOLARSHIP WITH ELIGIBILITY
// ==========================================

const editScholarshipForm = document.getElementById("editScholarshipForm");

if (editScholarshipForm) {

    editScholarshipForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const uploadId = document.getElementById("editUploadId").value;

        const scholarshipName =
            document.getElementById("editScholarshipName").value.trim();

        let websiteName =
            document.getElementById("editWebsiteName").value.trim();

        const qualification =
            document.getElementById("editQualification").value;

        const genderEligibility =
            document.getElementById("editGenderEligibility").value;

        const file =
            document.getElementById("editScholarshipFile").files[0];

        if (!scholarshipName || !websiteName) {

            Swal.fire({
                title: "Missing Details!",
                text: "Please fill in all required fields.",
                icon: "warning",
                confirmButtonColor: "#263c85"
            });

            return;
        }

        websiteName = normalizeWebsite(websiteName);

        if (!websiteName) {

            Swal.fire({
                title: "Invalid URL!",
                text: "Please enter a valid website URL.",
                icon: "warning",
                confirmButtonColor: "#263c85"
            });

            return;
        }

        if (file) {

            const allowedExtensions = /\.(pdf|doc|docx)$/i;

            if (!allowedExtensions.test(file.name)) {

                Swal.fire({
                    title: "Invalid File!",
                    text: "Only PDF, DOC and DOCX files are allowed.",
                    icon: "warning",
                    confirmButtonColor: "#263c85"
                });

                return;
            }
        }

        const formData = new FormData();

        formData.append("scholarshipName", scholarshipName);
        formData.append("websiteName", websiteName);
        formData.append("qualification", qualification);
        formData.append("genderEligibility", genderEligibility);

        if (file) {
            formData.append("file", file);
        }

        try {

            Swal.fire({
                title: "Updating Scholarship...",
                text: "Please wait while we update the details.",
                allowOutsideClick: false,
                allowEscapeKey: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });

            const response = await fetch(
                `/api/uploads/scholarship/${uploadId}`,
                {
                    method: "PUT",
                    body: formData,
                    credentials: "same-origin"
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Scholarship update failed.");
            }

            closeEditModal();

            await loadScholarships();

            Swal.fire({
                title: "Updated Successfully!",
                text: "Scholarship details have been updated successfully.",
                icon: "success",
                confirmButtonText: "OK",
                confirmButtonColor: "#263c85"
            });

        } catch (error) {

            console.error("Scholarship update error:", error);

            Swal.fire({
                title: "Update Failed!",
                text: error.message || "Something went wrong.",
                icon: "error",
                confirmButtonText: "OK",
                confirmButtonColor: "#263c85"
            });

        }

    });
}


// ==========================================
// 7. DELETE SCHOLARSHIP WITH SWEETALERT
// ==========================================

async function deleteScholarship(uploadId) {

    const confirmation = await Swal.fire({

        title: "Are you sure?",
        text: "Do you really want to delete this scholarship?",
        icon: "warning",

        showCancelButton: true,

        confirmButtonText: "Yes, Delete",
        cancelButtonText: "Cancel",

        confirmButtonColor: "#dc3545",
        cancelButtonColor: "#6c757d",

        reverseButtons: true,
        focusCancel: true

    });

    if (!confirmation.isConfirmed) {
        return;
    }

    try {

        const response = await fetch(
            `/api/uploads/scholarship/${uploadId}`,
            {
                method: "DELETE",
                credentials: "same-origin"
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Scholarship deletion failed.");
        }

        await Swal.fire({
            title: "Deleted!",
            text: "Scholarship has been deleted successfully.",
            icon: "success",
            confirmButtonText: "OK",
            confirmButtonColor: "#263c85"
        });

        await loadScholarships();

    } catch (error) {

        console.error("Delete error:", error);

        Swal.fire({
            title: "Error!",
            text: error.message || "Something went wrong.",
            icon: "error",
            confirmButtonColor: "#263c85"
        });

    }
}


// ==========================================
// 8. LOAD DATA WHEN PAGE OPENS
// ==========================================

document.addEventListener("DOMContentLoaded", function() {
    loadScholarships();
});
