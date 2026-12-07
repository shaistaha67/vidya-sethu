
document.addEventListener("DOMContentLoaded", () => {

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

            if (!confirmLogout) return;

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
    // SIDEBAR NAVIGATION
    // ==========================================

    const menuItems = document.querySelectorAll(
        ".sidebar-menu .menu-item"
    );

    const sections = document.querySelectorAll(".page-section");
    const pageTitle = document.getElementById("pageTitle");

    function showPage(pageId) {

        const targetSection = document.getElementById(pageId);
        if (!targetSection) return;

        sections.forEach(section => {
            section.classList.remove("active");
        });

        targetSection.classList.add("active");

        menuItems.forEach(item => {
            item.classList.remove("active");
        });

        const activeMenu = document.querySelector(
            `.sidebar-menu a[href$="#${pageId}"]`
        );

        if (activeMenu) {
            activeMenu.classList.add("active");
        } else if (pageId === "dashboard") {
            menuItems[0]?.classList.add("active");
        }

        const titles = {
            dashboard: "Dashboard",
            scholarships: "Scholarships",
            internships: "Internships"
        };

        if (pageTitle) {
            pageTitle.textContent = titles[pageId] || "Dashboard";
        }

        window.history.replaceState(null, "", `#${pageId}`);
    }


    menuItems.forEach(item => {

        item.addEventListener("click", event => {

            const href = item.getAttribute("href");

            if (href && href.includes("#")) {
                event.preventDefault();
                showPage(href.split("#")[1]);

            } else if (href === "student-dashboard.html") {
                event.preventDefault();
                showPage("dashboard");
            }
        });
    });


    // Explore Now links

    document.querySelectorAll(".stat-card a").forEach(link => {

        link.addEventListener("click", event => {

            const pageId = link.getAttribute("href")?.substring(1);

            if (pageId) {
                event.preventDefault();
                showPage(pageId);
            }
        });
    });


    // ==========================================
    // NORMALIZE VALUES
    // ==========================================

    function normalizeValue(value) {
        return String(value || "").trim().toUpperCase();
    }


    // ==========================================
    // FETCH LOGGED-IN STUDENT PROFILE
    // ==========================================

    async function loadStudentProfile() {

        const response = await fetch("/api/auth/me", {
            method: "GET",
            credentials: "same-origin"
        });

        if (!response.ok) {
            throw new Error("Unable to fetch student profile.");
        }

        const student = await response.json();

        if (!student.success) {
            throw new Error(
                student.message || "Student profile not found."
            );
        }

        // Validate role only when roleId is provided

        if (
            student.roleId !== undefined &&
            Number(student.roleId) !== 2
        ) {
            throw new Error(
                "This page is available only to students."
            );
        }

        return {
            userId: student.userId,
            userName: student.userName,
            gender: normalizeValue(student.gender),
            qualification: normalizeValue(
                student.highestQualification
            )
        };
    }


    // ==========================================
    // DISPLAY STUDENT NAME IN TOPBAR
    // ==========================================

    async function loadStudentName() {

        try {

            const student = await loadStudentProfile();

            const profileName =
                document.getElementById("studentProfileName");

            const profileIcon =
                document.getElementById("studentProfileIcon");

            if (profileName) {
                profileName.textContent = student.userName;
            }

            if (profileIcon) {

                const firstLetter = student.userName
                    ? student.userName.trim().charAt(0).toUpperCase()
                    : "S";

                profileIcon.textContent = firstLetter;
            }

        } catch (error) {

            console.error("Student name loading error:", error);

            const profileName =
                document.getElementById("studentProfileName");

            if (profileName) {
                profileName.textContent = "Student";
            }
        }
    }


    // ==========================================
    // CHECK SCHOLARSHIP ELIGIBILITY
    // ==========================================

    function isEligible(scholarship, student) {

        const scholarshipQualification =
            normalizeValue(scholarship.qualification || "ALL");

        const scholarshipGender =
            normalizeValue(scholarship.genderEligibility || "ALL");

        const qualificationMatch =
            scholarshipQualification === "ALL" ||
            scholarshipQualification === student.qualification;

        const genderMatch =
            scholarshipGender === "ALL" ||
            scholarshipGender === student.gender;

        return qualificationMatch && genderMatch;
    }


    // ==========================================
    // FETCH, FILTER AND DISPLAY SCHOLARSHIPS
    // ==========================================

    async function loadScholarships() {

        const scholarshipList =
            document.getElementById("scholarshipList");

        if (scholarshipList) {
            scholarshipList.innerHTML =
                "<p>Loading eligible scholarships...</p>";
        }

        try {

            const student = await loadStudentProfile();

            console.log("Logged-in student:", student);

            const response = await fetch("/api/uploads/scholarships", {
                method: "GET",
                credentials: "same-origin"
            });

            if (!response.ok) {
                throw new Error(
                    "Unable to fetch scholarships. Status: " +
                    response.status
                );
            }

            const data = await response.json();

            if (!data.success || !Array.isArray(data.scholarships)) {
                throw new Error("Unable to retrieve scholarships.");
            }

            const eligibleScholarships = data.scholarships.filter(
                scholarship => isEligible(scholarship, student)
            );

            // Update eligible scholarship count

            const scholarshipCount =
                document.getElementById("totalScholarships");

            if (scholarshipCount) {
                scholarshipCount.textContent =
                    eligibleScholarships.length;
            }

            if (!scholarshipList) return;

            scholarshipList.innerHTML = "";

            if (eligibleScholarships.length === 0) {

                scholarshipList.innerHTML =
                    "<p>No scholarships are currently available for your qualification and gender.</p>";

                return;
            }

            eligibleScholarships.forEach(scholarship => {

                const card = document.createElement("div");
                card.className = "opportunity-card";

                const tag = document.createElement("span");
                tag.className = "tag";
                tag.textContent = "Scholarship";

                const heading = document.createElement("h3");
                heading.textContent = scholarship.scholarshipName;

                const description = document.createElement("p");

                description.textContent =
                    "This scholarship matches your eligibility. Explore the notification and application details.";

                const pdfLink = document.createElement("a");
                pdfLink.href = scholarship.fileUrl;
                pdfLink.target = "_blank";
                pdfLink.rel = "noopener noreferrer";
                pdfLink.textContent = "View Notification →";

                const websiteLink = document.createElement("a");
                websiteLink.href = scholarship.websiteUrl;
                websiteLink.target = "_blank";
                websiteLink.rel = "noopener noreferrer";
                websiteLink.textContent = "Visit Official Website →";

                card.appendChild(tag);
                card.appendChild(heading);
                card.appendChild(description);
                card.appendChild(pdfLink);
                card.appendChild(websiteLink);

                scholarshipList.appendChild(card);
            });

            console.log(
                "Eligible scholarships:",
                eligibleScholarships.length
            );

        } catch (error) {

            console.error(
                "Scholarship fetching/filtering error:",
                error
            );

            const scholarshipCount =
                document.getElementById("totalScholarships");

            if (scholarshipCount) {
                scholarshipCount.textContent = "0";
            }

            if (scholarshipList) {
                scholarshipList.innerHTML =
                    "<p>Unable to load eligible scholarships. Please refresh the page and try again.</p>";
            }
        }
    }


    // ==========================================
    // CHECK INTERNSHIP ELIGIBILITY
    // ==========================================

    function isInternshipEligible(internship, student) {

        const internshipQualification =
            normalizeValue(internship.qualification || "ALL");

        const internshipGender =
            normalizeValue(internship.genderEligibility || "ALL");

        const qualificationMatch =
            internshipQualification === "ALL" ||
            internshipQualification === student.qualification;

        const genderMatch =
            internshipGender === "ALL" ||
            internshipGender === student.gender;

        return qualificationMatch && genderMatch;
    }


    // ==========================================
    // FETCH, FILTER AND DISPLAY INTERNSHIPS
    // ==========================================

    async function loadInternships() {

        const internshipContainer =
            document.getElementById("internshipContainer");

        if (internshipContainer) {
            internshipContainer.innerHTML =
                "<p>Loading eligible internships...</p>";
        }

        try {

            // Fetch logged-in student's profile

            const student = await loadStudentProfile();

            console.log("Student internship eligibility:", student);

            // Fetch all internships

            const response = await fetch("/api/uploads/internships", {
                method: "GET",
                credentials: "same-origin"
            });

            if (!response.ok) {
                throw new Error(
                    "Unable to fetch internships. Status: " +
                    response.status
                );
            }

            const data = await response.json();

            if (!data.success || !Array.isArray(data.internships)) {
                throw new Error("Unable to retrieve internships.");
            }

            // Filter internships based on qualification and gender

            const eligibleInternships = data.internships.filter(
                internship => isInternshipEligible(internship, student)
            );

            // Update eligible internship count

            const internshipCount =
                document.getElementById("totalInternships");

            if (internshipCount) {
                internshipCount.textContent =
                    eligibleInternships.length;
            }

            if (!internshipContainer) return;

            internshipContainer.innerHTML = "";

            // No matching internships

            if (eligibleInternships.length === 0) {

                internshipContainer.innerHTML =
                    "<p>No internships are currently available for your qualification and gender.</p>";

                return;
            }

            // Display eligible internships

            eligibleInternships.forEach(internship => {

                const card = document.createElement("div");
                card.className = "opportunity-card";

                const tag = document.createElement("span");
                tag.className = "tag";
                tag.textContent = "Internship";

                const heading = document.createElement("h3");
                heading.textContent = internship.internshipName;

                const company = document.createElement("p");
                company.textContent =
                    "Company: " + internship.companyName;

                const description = document.createElement("p");
                description.textContent =
                    "This internship matches your eligibility. Explore the details and application information.";

                const pdfLink = document.createElement("a");
                pdfLink.href = internship.fileUrl;
                pdfLink.target = "_blank";
                pdfLink.rel = "noopener noreferrer";
                pdfLink.textContent = "View Internship Details →";

                const websiteLink = document.createElement("a");
                websiteLink.href = internship.websiteUrl;
                websiteLink.target = "_blank";
                websiteLink.rel = "noopener noreferrer";
                websiteLink.textContent = "Visit Official Website →";

                card.appendChild(tag);
                card.appendChild(heading);
                card.appendChild(company);
                card.appendChild(description);
                card.appendChild(pdfLink);
                card.appendChild(websiteLink);

                internshipContainer.appendChild(card);
            });

            console.log(
                "Eligible internships:",
                eligibleInternships.length
            );

        } catch (error) {

            console.error(
                "Internship fetching/filtering error:",
                error
            );

            const internshipCount =
                document.getElementById("totalInternships");

            if (internshipCount) {
                internshipCount.textContent = "0";
            }

            if (internshipContainer) {
                internshipContainer.innerHTML =
                    "<p>Unable to load eligible internships. Please refresh the page and try again.</p>";
            }
        }
    }


    // ==========================================
    // LOAD DASHBOARD DATA
    // ==========================================

    loadInternships();
    loadScholarships();
    loadStudentName();


    // ==========================================
    // OPEN SECTION FROM URL HASH
    // ==========================================

    const initialPage = window.location.hash.substring(1);

    if (initialPage) {
        showPage(initialPage);
    } else {
        showPage("dashboard");
    }

});
