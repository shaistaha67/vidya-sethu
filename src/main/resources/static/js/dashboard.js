
/* ==========================================
   VIDYA SETHU - DASHBOARD JAVASCRIPT
========================================== */


// LOGOUT FUNCTION

const logoutButton = document.getElementById("logoutBtn");

if (logoutButton) {

    logoutButton.addEventListener("click", function() {

        const confirmLogout = confirm(
            "Are you sure you want to logout?"
        );

        if (confirmLogout) {
            window.location.href = "index.html";
        }

    });

}


// FETCH SCHOLARSHIP COUNT

async function loadScholarshipCount() {

    try {

        const response = await fetch("/api/uploads/scholarships");

        if (!response.ok) {
            throw new Error("Failed to fetch scholarships");
        }

        const data = await response.json();

        document.getElementById("totalScholarships").textContent =
            data.count;

    } catch (error) {

        console.error("Scholarship count error:", error);

    }

}


// FETCH INTERNSHIP COUNT

async function loadInternshipCount() {

    try {

        const response = await fetch("/api/uploads/internships");

        if (!response.ok) {
            throw new Error("Failed to fetch internships");
        }

        const data = await response.json();

        document.getElementById("totalInternships").textContent =
            data.count;

    } catch (error) {

        console.error("Internship count error:", error);

    }

}


// LOAD DASHBOARD COUNTS

document.addEventListener("DOMContentLoaded", function() {

    loadScholarshipCount();

    loadInternshipCount();

});
