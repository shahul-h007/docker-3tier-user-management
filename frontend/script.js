
const API_URL = "/api";

const userForm = document.getElementById("userForm");
const userList = document.getElementById("userList");
const userCount = document.getElementById("userCount");

async function loadUsers() {
    try {
        const response = await fetch(`${API_URL}/users`);

        if (!response.ok) {
            throw new Error("Failed to load users");
        }

        const users = await response.json();

        userList.innerHTML = "";

        users.forEach(user => {
            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = user.name;

            const emailCell = document.createElement("td");
            emailCell.textContent = user.email;

            const actionCell = document.createElement("td");
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => deleteUser(user.id));

            actionCell.appendChild(deleteButton);
            row.append(nameCell, emailCell, actionCell);
            userList.appendChild(row);
        });

        userCount.textContent = users.length;
    } catch (error) {
        console.error(error);
        alert("Unable to load users. Check the backend connection.");
    }
}

userForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();

    try {
        const response = await fetch(`${API_URL}/users`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name, email })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to create user");
        }

        userForm.reset();
        await loadUsers();
    } catch (error) {
        alert(error.message);
    }
});

async function deleteUser(id) {
    if (!confirm("Are you sure you want to delete this user?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/users/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to delete user");
        }

        await loadUsers();
    } catch (error) {
        alert(error.message);
    }
}

loadUsers();

