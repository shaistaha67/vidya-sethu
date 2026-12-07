
document.addEventListener("DOMContentLoaded", () => {

    const roleDropdown = document.getElementById("roleId");
    const loginForm = document.getElementById("loginForm");
    const loginMessage = document.getElementById("loginMessage");
    const loginButton = document.getElementById("loginButton");

    // ==========================================
    // LOAD ACTIVE ROLES
    // ==========================================

    async function loadRoles() {

        try {

            const response = await fetch("/api/roles/active");

            if (!response.ok) {
                throw new Error("Unable to load roles");
            }

            const roles = await response.json();

            roleDropdown.innerHTML =
                '<option value="">Select Role</option>';

            roles.forEach(role => {

                const option = document.createElement("option");

                option.value = role.roleId;
                option.textContent = role.roleName;

                roleDropdown.appendChild(option);

            });

        } catch (error) {

            console.error("Role loading error:", error);

            roleDropdown.innerHTML =
                '<option value="">Unable to load roles</option>';

            Swal.fire({
                icon: "error",
                title: "Oops!",
                text: "Unable to load login roles. Please refresh the page."
            });

        }
    }


    // ==========================================
    // LOGIN
    // ==========================================

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const email =
            document.getElementById("email").value.trim();

        const password =
            document.getElementById("password").value;

        const roleId = roleDropdown.value;

        loginMessage.textContent = "";


        // ======================================
        // VALIDATE EMPTY FIELDS
        // ======================================

        if (!email || !password || !roleId) {

            Swal.fire({
                icon: "warning",
                title: "Missing Information!",
                text: "Please enter your email, password and select your role.",
                confirmButtonText: "OK",
                confirmButtonColor: "#263c85"
            });

            return;
        }


        try {

            loginButton.disabled = true;
            loginButton.textContent = "Logging in...";


            // ==================================
            // CALL LOGIN API
            // ==================================

            const response = await fetch("/api/auth/login", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                credentials: "same-origin",

                body: JSON.stringify({
                    email: email,
                    password: password,
                    roleId: Number(roleId)
                })

            });


            const result = await response.json();


            // ==================================
            // INVALID CREDENTIALS
            // ==================================

            if (!response.ok || !result.success) {

                Swal.fire({
                    icon: "warning",
                    title: "Login Failed!",
                    text: result.message || "Invalid email or password. Please try again.",
                    confirmButtonText: "Try Again",
                    confirmButtonColor: "#263c85"
                });

                return;
            }


            // ==================================
            // SUCCESSFUL LOGIN
            // ==================================

            const selectedRole =
                roleDropdown.options[roleDropdown.selectedIndex]
                    .textContent.trim().toLowerCase();

            const welcomeMessage =
                selectedRole === "admin"
                    ? "Welcome back, Admin!"
                    : "Welcome to Vidya Sethu!";


            await Swal.fire({

                icon: "success",

                title: "Login Successful!",

                text: welcomeMessage,

                confirmButtonText: "Continue",

                confirmButtonColor: "#263c85",

                allowOutsideClick: false

            });


            // Redirect according to backend response

            window.location.href = result.redirectUrl;


        } catch (error) {

            console.error("Login error:", error);

            Swal.fire({
                icon: "error",
                title: "Something Went Wrong!",
                text: "Unable to connect to the server. Please try again.",
                confirmButtonColor: "#263c85"
            });

        } finally {

            loginButton.disabled = false;
            loginButton.textContent = "Login";

        }

    });


    // ==========================================
    // INITIALIZE
    // ==========================================

    loadRoles();

});
