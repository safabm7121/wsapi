class UserManager {
  constructor() {
    this.currentUser = null;
    this.initializeEventListeners();
    this.loadUsers();
  }

  initializeEventListeners() {
    document
      .getElementById("userForm")
      .addEventListener("submit", (e) => this.handleSubmit(e));
    document
      .getElementById("cancelBtn")
      .addEventListener("click", () => this.cancelEdit());
  }

  async loadUsers() {
    try {
      const response = await fetch("/api/users");
      const users = await response.json();
      this.renderUsers(users);
    } catch (error) {
      this.showMessage("Error loading users", "error");
    }
  }

  renderUsers(users) {
    const tbody = document.getElementById("usersTableBody");
    tbody.innerHTML = "";

    if (users.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="4" style="text-align: center;">No users found</td></tr>';
      return;
    }

    users.forEach((user) => {
      const row = document.createElement("tr");
      row.innerHTML = `
                <td>${this.escapeHtml(user.name)}</td>
                <td>${this.escapeHtml(user.email)}</td>
                <td>${this.escapeHtml(user.phone || "-")}</td>
                <td>
                    <button class="action-btn edit-btn" onclick="userManager.editUser('${
                      user.id
                    }')">Edit</button>
                    <button class="action-btn delete-btn" onclick="userManager.deleteUser('${
                      user.id
                    }')">Delete</button>
                </td>
            `;
      tbody.appendChild(row);
    });
  }

  async handleSubmit(e) {
    e.preventDefault();

    const userData = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
    };

    if (!userData.name || !userData.email) {
      this.showMessage("Name and email are required", "error");
      return;
    }

    try {
      if (this.currentUser) {
        await this.updateUser(this.currentUser.id, userData);
      } else {
        await this.createUser(userData);
      }
    } catch (error) {
      this.showMessage("Error saving user", "error");
    }
  }

  async createUser(userData) {
    const response = await fetch("/api/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    if (response.ok) {
      this.resetForm();
      this.loadUsers();
      this.showMessage("User created successfully", "success");
    } else {
      const error = await response.json();
      this.showMessage(error.error, "error");
    }
  }

  async updateUser(userId, userData) {
    const response = await fetch(`/api/users/${userId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    if (response.ok) {
      this.resetForm();
      this.loadUsers();
      this.showMessage("User updated successfully", "success");
    } else {
      const error = await response.json();
      this.showMessage(error.error, "error");
    }
  }

  async editUser(userId) {
    try {
      const response = await fetch(`/api/users/${userId}`);
      const user = await response.json();

      this.currentUser = user;
      document.getElementById("userId").value = user.id;
      document.getElementById("name").value = user.name;
      document.getElementById("email").value = user.email;
      document.getElementById("phone").value = user.phone || "";

      document.getElementById("form-title").textContent = "Edit User";
      document.getElementById("submitBtn").textContent = "Update User";
      document.getElementById("cancelBtn").style.display = "inline-block";

      document.getElementById("name").focus();
    } catch (error) {
      this.showMessage("Error loading user", "error");
    }
  }

  async deleteUser(userId) {
    if (!confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        this.loadUsers();
        this.showMessage("User deleted successfully", "success");
      } else {
        const error = await response.json();
        this.showMessage(error.error, "error");
      }
    } catch (error) {
      this.showMessage("Error deleting user", "error");
    }
  }

  cancelEdit() {
    this.currentUser = null;
    this.resetForm();
  }

  resetForm() {
    document.getElementById("userForm").reset();
    document.getElementById("userId").value = "";
    document.getElementById("form-title").textContent = "Add New User";
    document.getElementById("submitBtn").textContent = "Add User";
    document.getElementById("cancelBtn").style.display = "none";
    this.currentUser = null;
  }

  showMessage(message, type) {
    const messageDiv = document.getElementById("message");
    messageDiv.textContent = message;
    messageDiv.className = `message ${type}`;

    setTimeout(() => {
      messageDiv.textContent = "";
      messageDiv.className = "message";
    }, 3000);
  }

  escapeHtml(unsafe) {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
}

// Initialize the application
const userManager = new UserManager();
