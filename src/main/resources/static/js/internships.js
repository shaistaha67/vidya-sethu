
document.addEventListener("DOMContentLoaded", function () {

    const internshipForm = document.getElementById("internshipForm");
    const editInternshipForm = document.getElementById("editInternshipForm");
    const internshipTableBody = document.getElementById("internshipTableBody");
    const internshipCount = document.getElementById("internshipCount");
    const editModal = document.getElementById("editInternshipModal");

    const uploadButton = internshipForm.querySelector(".upload-btn");
    const updateButton = editInternshipForm.querySelector('button[type="submit"]');

    loadInternships();


    // COMMON RESPONSE HANDLER

    async function getResponseMessage(response) {

        const text = await response.text();

        if (!text) return "";

        try {
            const result = JSON.parse(text);
            return result.message || result.error || text;
        } catch {
            return text;
        }
    }


    // GET SELECTED GENDER

    function getSelectedGender(name) {

        const selected = document.querySelector(
            `input[name="${name}"]:checked`
        );

        return selected ? selected.value : "ALL";
    }


    // UPLOAD INTERNSHIP

    internshipForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const file = document.getElementById("internshipFile").files[0];

        const internshipName =
            document.getElementById("internshipName").value.trim();

        const companyName =
            document.getElementById("companyName").value.trim();

        const websiteName =
            document.getElementById("internshipWebsite").value.trim();

        const qualification =
            document.getElementById("qualification").value;

        const genderEligibility =
            getSelectedGender("genderEligibility");


        if (!file || !internshipName || !companyName || !websiteName) {

            Swal.fire({
                title: "Missing Details!",
                text: "Please fill in all fields and select a file.",
                icon: "warning",
                confirmButtonColor: "#263c85"
            });

            return;
        }


        if (!isValidFile(file)) {

            Swal.fire({
                title: "Invalid File!",
                text: "Only PDF, DOC and DOCX files are allowed.",
                icon: "warning",
                confirmButtonColor: "#263c85"
            });

            return;
        }


        if (!isValidWebsite(websiteName)) {

            Swal.fire({
                title: "Invalid URL!",
                text: "Please enter a valid website URL including https://",
                icon: "warning",
                confirmButtonColor: "#263c85"
            });

            return;
        }


        const formData = new FormData();

        formData.append("file", file);
        formData.append("internshipName", internshipName);
        formData.append("companyName", companyName);
        formData.append("websiteName", websiteName);

        // IMPORTANT: ELIGIBILITY PARAMETERS
        formData.append("qualification", qualification);
        formData.append("genderEligibility", genderEligibility);


        uploadButton.disabled = true;
        uploadButton.textContent = "Uploading...";


        try {

            Swal.fire({
                title: "Uploading Internship...",
                text: "Please wait while your internship is being uploaded.",
                allowOutsideClick: false,
                allowEscapeKey: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });


            const response = await fetch("/api/uploads/internship", {

                method: "POST",
                body: formData,
                credentials: "same-origin"

            });


            const message = await getResponseMessage(response);

            if (!response.ok) {
                throw new Error(message || "Internship upload failed.");
            }


            internshipForm.reset();

            await loadInternships();


            Swal.fire({
                title: "Uploaded Successfully!",
                text: "Internship has been uploaded successfully.",
                icon: "success",
                confirmButtonText: "OK",
                confirmButtonColor: "#263c85"
            });


        } catch (error) {

            console.error("Upload error:", error);

            Swal.fire({
                title: "Upload Failed!",
                text: error.message || "Something went wrong.",
                icon: "error",
                confirmButtonColor: "#263c85"
            });

        } finally {

            // ALWAYS RESET UPLOAD BUTTON
            uploadButton.disabled = false;
            uploadButton.textContent = "Upload Internship";

        }

    });


    // LOAD ALL INTERNSHIPS

    async function loadInternships() {

        try {

            const response = await fetch("/api/uploads/internships", {
                method: "GET",
                credentials: "same-origin"
            });

            if (!response.ok) {
                throw new Error("Unable to load internships.");
            }

            const result = await response.json();

            const internships = result.internships || [];

            displayInternships(internships);

        } catch (error) {

            console.error("Loading error:", error);

            internshipTableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-message">
                        Unable to load internships.
                    </td>
                </tr>
            `;

        }

    }


    // DISPLAY INTERNSHIPS

    function displayInternships(internships) {

        internshipCount.textContent =
            internships.length +
            (internships.length === 1 ? " Internship" : " Internships");


        if (internships.length === 0) {

            internshipTableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-message">
                        No internships uploaded yet.
                    </td>
                </tr>
            `;

            return;
        }


        internshipTableBody.innerHTML = internships.map((internship, index) => {

            const id = Number(internship.uploadId);

            return `
                <tr>

                    <td>${index + 1}</td>

                    <td>${escapeHTML(internship.internshipName)}</td>

                    <td>${escapeHTML(internship.companyName)}</td>

                    <td>
                        <a href="${safeURL(internship.fileUrl)}"
                           target="_blank"
                           rel="noopener">
                            View File
                        </a>
                    </td>

                    <td>
                        <a href="${safeURL(internship.websiteUrl)}"
                           target="_blank"
                           rel="noopener">
                            Visit Website
                        </a>
                    </td>

                    <td>${escapeHTML(internship.qualification || "ALL")}</td>

                    <td>${escapeHTML(internship.genderEligibility || "ALL")}</td>

                    <td>

                        <button
                            class="action-btn edit-btn"
                            data-action="edit"
                            data-id="${id}">
                            Edit
                        </button>

                        <button
                            class="action-btn delete-btn"
                            data-action="delete"
                            data-id="${id}">
                            Delete
                        </button>

                    </td>

                </tr>
            `;

        }).join("");

    }


    // TABLE ACTIONS

    internshipTableBody.addEventListener("click", async function (event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const uploadId = button.dataset.id;

        if (button.dataset.action === "edit") {
            await openEditModal(uploadId);
        }

        if (button.dataset.action === "delete") {
            await deleteInternship(uploadId);
        }

    });


    // OPEN EDIT MODAL

    async function openEditModal(uploadId) {

        try {

            const response = await fetch("/api/uploads/internships", {
                credentials: "same-origin"
            });

            if (!response.ok) {
                throw new Error("Unable to retrieve internship details.");
            }

            const result = await response.json();

            const internship = (result.internships || []).find(
                item => String(item.uploadId) === String(uploadId)
            );

            if (!internship) {
                throw new Error("Internship not found.");
            }


            document.getElementById("editUploadId").value =
                internship.uploadId;

            document.getElementById("editInternshipName").value =
                internship.internshipName || "";

            document.getElementById("editCompanyName").value =
                internship.companyName || "";

            document.getElementById("editWebsiteName").value =
                internship.websiteUrl || "";

            // LOAD ELIGIBILITY VALUES
            document.getElementById("editQualification").value =
                internship.qualification || "ALL";

            document.getElementById("editGenderEligibility").value =
                internship.genderEligibility || "ALL";

            document.getElementById("editInternshipFile").value = "";


            editModal.style.display = "flex";


        } catch (error) {

            console.error("Edit error:", error);

            Swal.fire({
                title: "Error!",
                text: error.message,
                icon: "error",
                confirmButtonColor: "#263c85"
            });

        }

    }


    // UPDATE INTERNSHIP

    editInternshipForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const uploadId =
            document.getElementById("editUploadId").value;

        const internshipName =
            document.getElementById("editInternshipName").value.trim();

        const companyName =
            document.getElementById("editCompanyName").value.trim();

        const websiteName =
            document.getElementById("editWebsiteName").value.trim();

        const qualification =
            document.getElementById("editQualification").value;

        const genderEligibility =
            document.getElementById("editGenderEligibility").value;

        const file =
            document.getElementById("editInternshipFile").files[0];


        if (!internshipName || !companyName || !websiteName) {

            Swal.fire({
                title: "Missing Details!",
                text: "Please fill in all required fields.",
                icon: "warning",
                confirmButtonColor: "#263c85"
            });

            return;
        }


        if (file && !isValidFile(file)) {

            Swal.fire({
                title: "Invalid File!",
                text: "Only PDF, DOC and DOCX files are allowed.",
                icon: "warning",
                confirmButtonColor: "#263c85"
            });

            return;
        }


        if (!isValidWebsite(websiteName)) {

            Swal.fire({
                title: "Invalid URL!",
                text: "Please enter a valid website URL including https://",
                icon: "warning",
                confirmButtonColor: "#263c85"
            });

            return;
        }


        const formData = new FormData();

        formData.append("internshipName", internshipName);
        formData.append("companyName", companyName);
        formData.append("websiteName", websiteName);

        // IMPORTANT: ELIGIBILITY PARAMETERS
        formData.append("qualification", qualification);
        formData.append("genderEligibility", genderEligibility);

        if (file) {
            formData.append("file", file);
        }


        updateButton.disabled = true;
        updateButton.textContent = "Updating...";


        try {

            Swal.fire({
                title: "Updating Internship...",
                text: "Please wait while we update the details.",
                allowOutsideClick: false,
                allowEscapeKey: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });


            const response = await fetch(
                `/api/uploads/internship/${encodeURIComponent(uploadId)}`,
                {
                    method: "PUT",
                    body: formData,
                    credentials: "same-origin"
                }
            );


            const message = await getResponseMessage(response);

            if (!response.ok) {
                throw new Error(message || "Internship update failed.");
            }


            closeEditModal();

            await loadInternships();


            Swal.fire({
                title: "Updated Successfully!",
                text: "Internship details have been updated successfully.",
                icon: "success",
                confirmButtonText: "OK",
                confirmButtonColor: "#263c85"
            });


        } catch (error) {

            console.error("Update error:", error);

            Swal.fire({
                title: "Update Failed!",
                text: error.message || "Something went wrong.",
                icon: "error",
                confirmButtonColor: "#263c85"
            });

        } finally {

            updateButton.disabled = false;
            updateButton.textContent = "Update Internship";

        }

    });


    // DELETE INTERNSHIP

    async function deleteInternship(uploadId) {

        const confirmation = await Swal.fire({

            title: "Are you sure?",
            text: "Do you really want to delete this internship?",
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

            Swal.fire({
                title: "Deleting Internship...",
                text: "Please wait.",
                allowOutsideClick: false,
                allowEscapeKey: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });


            const response = await fetch(
                `/api/uploads/internship/${encodeURIComponent(uploadId)}`,
                {
                    method: "DELETE",
                    credentials: "same-origin"
                }
            );


            const message = await getResponseMessage(response);

            if (!response.ok) {
                throw new Error(message || "Internship deletion failed.");
            }


            await loadInternships();


            Swal.fire({
                title: "Deleted!",
                text: "Internship has been deleted successfully.",
                icon: "success",
                confirmButtonText: "OK",
                confirmButtonColor: "#263c85"
            });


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


    // CLOSE EDIT MODAL

    document.getElementById("cancelEditBtn").addEventListener(
        "click",
        closeEditModal
    );

    document.getElementById("closeEditModal").addEventListener(
        "click",
        closeEditModal
    );


    function closeEditModal() {

        editModal.style.display = "none";

        editInternshipForm.reset();

    }


    // CLOSE MODAL WHEN CLICKING OUTSIDE

    editModal.addEventListener("click", function (event) {

        if (event.target === editModal) {
            closeEditModal();
        }

    });


    // FILE VALIDATION

    function isValidFile(file) {

        const allowedExtensions = ["pdf", "doc", "docx"];

        const extension = file.name.split(".").pop().toLowerCase();

        return allowedExtensions.includes(extension);

    }


    // WEBSITE VALIDATION

    function isValidWebsite(website) {

        try {

            const url = new URL(website);

            return url.protocol === "http:" || url.protocol === "https:";

        } catch {

            return false;

        }

    }


    // ESCAPE HTML

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, function (character) {

            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };

            return entities[character];

        });

    }


    // VALIDATE URL BEFORE USING IT IN HREF

    function safeURL(value) {

        try {

            const url = new URL(value, window.location.origin);

            if (url.protocol === "http:" || url.protocol === "https:") {
                return escapeHTML(url.href);
            }

            return "#";

        } catch {

            return "#";

        }

    }

});
