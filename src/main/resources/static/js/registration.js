
document.getElementById("registrationForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    const registrationData = {
        firstName: document.getElementById("first_name").value.trim(),
        lastName: document.getElementById("last_name").value.trim(),
        dob: document.getElementById("dob").value,
        gender: document.getElementById("gender").value,
        contact: document.getElementById("contact").value.trim(),
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value,
        highestQualification: document.getElementById("qualification").value,
        percentage: document.getElementById("percentage").value,
        aadharNumber: document.getElementById("aadhar_number").value.trim() || null
    };

    try {

        const response = await fetch("http://localhost:8080/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(registrationData)
        });

        const result = await response.json();

        if (response.ok && result.success) {

            alert(result.message);

            document.getElementById("registrationForm").reset();

        } else {

            alert("Registration failed: " + (result.message || result.detail || JSON.stringify(result)));

        }

    } catch (error) {

        console.error("Registration Error:", error);

        alert("Unable to connect to the server. Please try again.");

    }

});
