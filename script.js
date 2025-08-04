// Pages requiring login
const protectedPages = ["frontend.html", "Addrecipe.html", "recipedetails.html", "viewrequests.html"];
const currentPage = window.location.pathname.split("/").pop();

// Function to initialize default admin user if no users exist
function initializeAdminUser() {
  let users = JSON.parse(localStorage.getItem("users")) || [];
  if (users.length === 0) {
    users.push({ username: "binupa", password: "binupa0821" });
    localStorage.setItem("users", JSON.stringify(users));
    console.log("Admin user 'binupa' created with password 'binupa0821'.");
  }
}

// Call the function to initialize admin user
initializeAdminUser();

// Redirect if not logged in
if (protectedPages.includes(currentPage)) {
  const user = localStorage.getItem("loggedInUser");
  if (!user) {
    alert("Please login first!");
    window.location.href = "login.html";
  }
}

// Logout logic
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("loggedInUser");
    alert("Logged out.");
    window.location.href = "login.html";
  });
}

// Signup
if (document.getElementById("signupForm")) {
  document.getElementById("signupForm").addEventListener("submit", function (e) {
    e.preventDefault();
    const username = document.getElementById("signupUsername").value.trim();
    const password = document.getElementById("signupPassword").value.trim();
    const users = JSON.parse(localStorage.getItem("users")) || [];

    if (users.find(user => user.username === username)) {
      alert("Username already exists!");
      return;
    }

    users.push({ username, password });
    localStorage.setItem("users", JSON.stringify(users));
    alert("Sign up successful!");
    window.location.href = "login.html";
  });
}

// Login
if (document.getElementById("loginForm")) {
  document.getElementById("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    const username = document.getElementById("loginUsername").value.trim();
    const password = document.getElementById("loginPassword").value.trim();
    const users = JSON.parse(localStorage.getItem("users")) || [];

    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      localStorage.setItem("loggedInUser", username);
      alert("Login successful!");
      window.location.href = "frontend.html";
    } else {
      alert("Invalid credentials.");
    }
  });
}

// Display Recipes
if (currentPage === "frontend.html" && document.querySelector(".recipe-container")) {
  const container = document.querySelector(".recipe-container");
  const recipes = JSON.parse(localStorage.getItem("recipes")) || [];
  const user = localStorage.getItem("loggedInUser");

  // Show/hide role-based links
  if (user === "binupa") {
    document.getElementById("addRecipeLink")?.style.setProperty("display", "inline-block");
    document.getElementById("viewRequestsLink")?.style.setProperty("display", "inline-block");
    document.getElementById("requestRecipeLink")?.style.setProperty("display", "none");
  } else {
    document.getElementById("requestRecipeLink")?.style.setProperty("display", "inline-block");
    document.getElementById("addRecipeLink")?.style.setProperty("display", "none");
    document.getElementById("viewRequestsLink")?.style.setProperty("display", "none");
  }

  // Render cards
  if (recipes.length === 0) {
    container.innerHTML = "<p style='text-align: center; width: 100%;'>No recipes added yet. Why not add one?</p>";
  } else {
    container.innerHTML = ""; // Clear existing content before rendering
    recipes.forEach((recipe, index) => {
      const shortSteps = recipe.steps.length > 100 ? recipe.steps.substring(0, 100) + "..." : recipe.steps;
      const card = document.createElement("div");
      card.className = "recipe-card card animate";
      card.innerHTML = `
        <img src="${recipe.image}" alt="${recipe.name}" data-index="${index}" class="recipe-img" />
        <h2>${recipe.name}</h2>
        <p><strong>Ingredients:</strong> ${recipe.ingredients}</p>
        <p><strong>Steps:</strong> ${shortSteps} <span class="see-more" data-index="${index}" style="color:blue;cursor:pointer;">see more</span></p>
      `;
      container.appendChild(card);
    });
  }


  // Navigate to full details
  container.addEventListener("click", (e) => {
    if (e.target.classList.contains("see-more") || e.target.classList.contains("recipe-img")) {
      const idx = e.target.dataset.index;
      window.location.href = `recipedetails.html?index=${idx}`;
    }
  });
}

// Recipe Details
if (currentPage === "recipedetails.html") {
  const params = new URLSearchParams(window.location.search);
  const idx = params.get("index");
  let recipes = JSON.parse(localStorage.getItem("recipes")) || [];
  const recipe = recipes[parseInt(idx)];
  const loggedInUser = localStorage.getItem("loggedInUser");

  if (recipe && document.querySelector(".recipe-details")) {
    const container = document.querySelector(".recipe-details");
    container.innerHTML = `
      <h2>${recipe.name}</h2>
      <img src="${recipe.image}" alt="${recipe.name}" />
      <p><strong>Ingredients:</strong> ${recipe.ingredients}</p>
      <p><strong>Steps:</strong> ${recipe.steps}</p>
    `;

    document.getElementById("backBtn")?.addEventListener("click", () => {
      window.location.href = "frontend.html";
    });

    const editBtn = document.getElementById("editBtn");
    const deleteBtn = document.getElementById("deleteBtn");
    const customConfirmModal = document.getElementById("customConfirmModal");
    const confirmMessage = document.getElementById("confirmMessage");
    const confirmYes = document.getElementById("confirmYes");
    const confirmNo = document.getElementById("confirmNo");

    // Show Edit/Delete buttons only for admin
    if (loggedInUser === "binupa") {
      if (editBtn) editBtn.style.display = "inline-block";
      if (deleteBtn) deleteBtn.style.display = "inline-block";
    }

    if (editBtn) {
      editBtn.addEventListener("click", () => {
        window.location.href = `Addrecipe.html?edit=${idx}`;
      });
    }

    if (deleteBtn) {
      deleteBtn.addEventListener("click", () => {
        // Show custom confirmation modal
        if (customConfirmModal && confirmMessage) {
          confirmMessage.textContent = `Are you sure you want to delete "${recipe.name}"?`;
          customConfirmModal.classList.add("show"); // Add 'show' class to display modal
        }
      });
    }

    // Handle confirmation for deletion
    if (confirmYes) {
      confirmYes.addEventListener("click", () => {
        recipes.splice(parseInt(idx), 1); // Remove the recipe from the array
        localStorage.setItem("recipes", JSON.stringify(recipes)); // Update localStorage
        if (customConfirmModal) customConfirmModal.classList.remove("show"); // Hide modal
        alert("Recipe deleted successfully!");
        window.location.href = "frontend.html"; // Redirect to homepage
      });
    }

    if (confirmNo) {
      confirmNo.addEventListener("click", () => {
        if (customConfirmModal) customConfirmModal.classList.remove("show"); // Hide modal
      });
    }
  }
}

// Add/Edit Recipe
if (currentPage === "Addrecipe.html" && document.getElementById("recipeForm")) {
  const params = new URLSearchParams(window.location.search);
  const editIdx = params.get("edit");
  let recipes = JSON.parse(localStorage.getItem("recipes")) || [];

  if (editIdx !== null) {
    const recipe = recipes[parseInt(editIdx)];
    if (recipe) {
      document.getElementById("recipeName").value = recipe.name;
      document.getElementById("recipeImage").value = recipe.image;
      document.getElementById("ingredients").value = recipe.ingredients;
      document.getElementById("steps").value = recipe.steps;
      document.querySelector("#recipeForm button").textContent = "Update Recipe";

      document.getElementById("recipeForm").addEventListener("submit", function (e) {
        e.preventDefault();
        recipe.name = document.getElementById("recipeName").value.trim();
        recipe.image = document.getElementById("recipeImage").value.trim();
        recipe.ingredients = document.getElementById("ingredients").value.trim();
        recipe.steps = document.getElementById("steps").value.trim();
        recipes[parseInt(editIdx)] = recipe;
        localStorage.setItem("recipes", JSON.stringify(recipes));
        alert("Recipe updated!");
        window.location.href = "frontend.html";
      }, { once: true });
    }
  } else {
    document.getElementById("recipeForm").addEventListener("submit", function (e) {
      e.preventDefault();
      const newRecipe = {
        name: document.getElementById("recipeName").value.trim(),
        image: document.getElementById("recipeImage").value.trim(),
        ingredients: document.getElementById("ingredients").value.trim(),
        steps: document.getElementById("steps").value.trim()
      };
      recipes.push(newRecipe);
      localStorage.setItem("recipes", JSON.stringify(recipes));
      alert("Recipe saved!");
      window.location.href = "frontend.html";
    });
  }
}
// Request Recipe page logic
if (currentPage === "requestrecipe.html" && document.getElementById("requestForm")) {
  const form = document.getElementById("requestForm");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const recipeName = document.getElementById("recipeName").value.trim();
    const details = document.getElementById("details").value.trim();
    const user = localStorage.getItem("loggedInUser") || "Anonymous";

    if (!recipeName || !details) {
      alert("Please fill in all fields.");
      return;
    }

    let requests = JSON.parse(localStorage.getItem("recipeRequests")) || [];

    requests.push({ recipeName, details, user });

    localStorage.setItem("recipeRequests", JSON.stringify(requests));

    alert("Recipe request submitted!");
    form.reset();
    window.location.href = "frontend.html"; // redirect back to homepage after submit
  });
}

// View Requests page logic
if (currentPage === "viewrequests.html" && document.getElementById("requestList")) {
  const container = document.getElementById("requestList");
  const requests = JSON.parse(localStorage.getItem("recipeRequests")) || [];

  if (requests.length === 0) {
    container.innerHTML = "<p style='text-align: center; width: 100%;'>No requests found.</p>";
  } else {
    container.innerHTML = requests
      .map(
        (req, idx) => `
        <div class="recipe-card">
          <h2>🍴 ${req.recipeName}</h2>
          <p><strong>Details:</strong> ${req.details}</p>
          <p><strong>Requested by:</strong> ${req.user}</p>
        </div>
      `
      )
      .join("");
  }
}
