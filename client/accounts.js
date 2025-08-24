

function formatDateTime(timestamp) {
    if (!timestamp) return "N/A";

    const date = new Date(timestamp);
    if (isNaN(date)) return "Invalid Date";

    return date.toLocaleString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    });
}

async function loadUserDetails() {
    const token = localStorage.getItem("token");

    if (!token) {
        localStorage.removeItem('token');
             window.location.href = "../index.html";
        return;
    }

    try {
        const server_response = await fetch(`${base_url}accounts/me/`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        const responseData = await server_response.json();
        

        if (!responseData .success) {
           localStorage.removeItem('token');
             window.location.href = "../index.html";
        }

        if (responseData.role !== "client") {
            localStorage.removeItem('token');
            window.location.href = "../index.html";
        }

        
        if (responseData.status == true) {
            alert("Account is suspended!")
            localStorage.removeItem('token');
            window.location.href = "../index.html";
        }

        function updateElements(selector, updateFn) {
            document.querySelectorAll(selector).forEach(el => updateFn(el));
        }

        updateElements(".userName", el => el.textContent = responseData.name);
        updateElements(".userEmail", el => el.textContent = responseData .email);
        updateElements(".userContact", el => el.textContent = responseData .contact);
        updateElements(".userRole", el => el.textContent = responseData .role);

      /*  
        const userDateEl = document.getElementById("userDateIn");
        if (userDateEl) userDateEl.textContent = formatDateTime(data.createdAt);
*/

const userDateEls = document.querySelectorAll(".userDateIn");
userDateEls.forEach(el => {
    el.textContent = formatDateTime(responseData .created_at);
});




        // Render profile picture exactly as-is, fallback on failure or empty
        updateElements(".userProfile", el => {
            el.src = responseData .image_url || "../assets/dp.jpg";

            el.onerror = function () {
                this.onerror = null;
                this.src = "../assets/dp.jpg";
            };
        });

    } catch (error) {
        createToast("Error loading user details: " + error.message, "error");
       
          localStorage.removeItem('token');
            window.location.href = "../index.html";
        
    }
}

loadUserDetails(); // Call on page load
