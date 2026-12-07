document.addEventListener("DOMContentLoaded", () => {

    const profileForm = document.getElementById("studentProfileForm");
    const updateButton = document.getElementById("updateProfileBtn");
    const logoutButton = document.getElementById("logoutBtn");
	// ==========================================
	// LOGOUT WITH CONFIRMATION
	// ==========================================

	if (logoutButton) {

	    logoutButton.addEventListener("click", async (event) => {

	        event.preventDefault();

	        const confirmLogout = confirm(
	            "Are you sure you want to logout?"
	        );

	        if (!confirmLogout) {
	            return;
	        }

	        try {

	            const response = await fetch("/api/auth/logout", {
	                method: "POST",
	                credentials: "same-origin"
	            });

	            if (response.ok) {
	                window.location.href = "/";
	            } else {
	                alert("Unable to logout. Please try again.");
	            }

	        } catch (error) {

	            console.error("Logout error:", error);
	            alert("Something went wrong during logout.");

	        }

	    });

	}


    // ==========================================
    // LOAD STUDENT PROFILE
    // ==========================================

    async function loadStudentProfile() {

        try {

            const response = await fetch("/api/student/profile", {
                method: "GET",
                credentials: "same-origin"
            });

            if (response.status === 401 || response.status === 403) {
                alert("Please login as a student.");
                window.location.href = "/";
                return;
            }

            if (!response.ok) {
                throw new Error("Unable to fetch student profile.");
            }

            const student = await response.json();

            if (!student.success) {
                throw new Error(
                    student.message || "Student profile not found."
                );
            }


            // Fill form fields

            document.getElementById("firstName").value =
                student.firstName || "";

            document.getElementById("lastName").value =
                student.lastName || "";

            document.getElementById("dob").value =
                student.dob || "";

            document.getElementById("gender").value =
                student.gender || "";

            document.getElementById("contact").value =
                student.contact || "";

            document.getElementById("highestQualification").value =
                student.highestQualification || "";

            document.getElementById("percentage").value =
                student.percentage ?? "";

            document.getElementById("aadharNumber").value =
                student.aadharNumber || "";


            // Display student name

            const fullName =
                `${student.firstName || ""} ${student.lastName || ""}`.trim();

            document.getElementById("studentProfileName").textContent =
                fullName || "Student";

            document.getElementById("studentProfileIcon").textContent =
                student.firstName
                    ? student.firstName.trim().charAt(0).toUpperCase()
                    : "S";


        } catch (error) {

            console.error("Profile loading error:", error);

            alert("Unable to load your profile. Please try again.");

        }

    }


    // ==========================================
    // UPDATE STUDENT PROFILE
    // ==========================================

    if (profileForm) {

        profileForm.addEventListener("submit", async (event) => {

            event.preventDefault();

            if (!profileForm.reportValidity()) {
                return;
            }


            const profileData = {

                firstName: document.getElementById("firstName").value.trim(),

                lastName: document.getElementById("lastName").value.trim(),

                dob: document.getElementById("dob").value,

                gender: document.getElementById("gender").value,

                contact: document.getElementById("contact").value.trim(),

                highestQualification:
                    document.getElementById("highestQualification").value,

                percentage:
                    parseFloat(document.getElementById("percentage").value)

            };


            // Validate contact number

            if (!/^[0-9]{10}$/.test(profileData.contact)) {

                alert("Please enter a valid 10-digit contact number.");
                return;

            }


            // Validate percentage

            if (
                isNaN(profileData.percentage) ||
                profileData.percentage < 0 ||
                profileData.percentage > 100
            ) {

                alert("Percentage must be between 0 and 100.");
                return;

            }


            try {

                updateButton.disabled = true;
                updateButton.textContent = "Updating...";


                const response = await fetch("/api/student/profile", {

                    method: "PUT",

                    credentials: "same-origin",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(profileData)

                });


                const result = await response.json();


                if (!response.ok || !result.success) {

                    throw new Error(
                        result.message || "Unable to update profile."
                    );

                }


                // Update topbar name

                const fullName =
                    `${profileData.firstName} ${profileData.lastName}`.trim();

                document.getElementById("studentProfileName").textContent =
                    fullName;

                document.getElementById("studentProfileIcon").textContent =
                    profileData.firstName.charAt(0).toUpperCase();


                alert("Profile updated successfully!");


            } catch (error) {

                console.error("Profile update error:", error);

                alert(error.message || "Something went wrong.");

            } finally {

                updateButton.disabled = false;
                updateButton.textContent = "Update Profile";

            }

        });

    }


    // ==========================================
    // INITIALIZE PROFILE PAGE
    // ==========================================

    loadStudentProfile();

});