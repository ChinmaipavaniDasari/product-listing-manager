// Product Listing Manager JS

// Selectors
const form = document.getElementById("product-form");
const productIdInput = document.getElementById("product-id");
const nameInput = document.getElementById("product-name");
const categoryInput = document.getElementById("product-category");
const priceInput = document.getElementById("product-price");
const quantityInput = document.getElementById("product-quantity");
const descriptionInput = document.getElementById("product-description");
const imageInput = document.getElementById("product-image");
const imagePreview = document.getElementById("image-preview");
const imagePreviewContainer = document.getElementById("image-preview-container");
const submitBtn = document.getElementById("submit-btn");
const cancelBtn = document.getElementById("cancel-btn");

const searchInput = document.getElementById("search-input");
const exportBtn = document.getElementById("export-btn");

const productsTableBody = document.querySelector("#products-table tbody");
const formTitle = document.getElementById("form-title");

let products = [];
let isEditing = false;
let currentSort = { key: null, direction: "asc" };

// Load products from localStorage
function loadProducts() {
    const data = localStorage.getItem("products");
    if (data) {
        products = JSON.parse(data);
    } else {
        products = [];
    }
}

// Save products to localStorage
function saveProducts() {
    localStorage.setItem("products", JSON.stringify(products));
}

// Render the product table rows based on current data & filters
function renderProducts() {
    const filterText = searchInput.value.toLowerCase();

    let filteredProducts = products.filter((p) =>
        p.name.toLowerCase().includes(filterText) ||
        p.category.toLowerCase().includes(filterText)
    );

    if (currentSort.key) {
        filteredProducts.sort((a, b) => {
            let valA = a[currentSort.key];
            let valB = b[currentSort.key];

            // For price and quantity, convert to number
            if (currentSort.key === "price" || currentSort.key === "quantity") {
                valA = Number(valA);
                valB = Number(valB);
            } else {
                valA = valA.toString().toLowerCase();
                valB = valB.toString().toLowerCase();
            }

            if (valA < valB) return currentSort.direction === "asc" ? -1 : 1;
            if (valA > valB) return currentSort.direction === "asc" ? 1 : -1;
            return 0;
        });
    }

    productsTableBody.innerHTML = "";

    if (filteredProducts.length === 0) {
        productsTableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;">No products found.</td></tr>`;
        return;
    }

    filteredProducts.forEach((product) => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
      <td>${escapeHtml(product.name)}</td>
      <td>${escapeHtml(product.category)}</td>
      <td>${Number(product.price).toFixed(2)}</td>
      <td>${product.quantity}</td>
      <td>${escapeHtml(product.description || "")}</td>
      <td>${product.image ? `<img src="${product.image}" alt="Product Image" style="max-width:60px; max-height:50px; border-radius:4px;" />` : "No Image"}</td>
      <td class="actions">
        <button class="edit-btn" data-id="${product.id}">Edit</button>
        <button class="delete-btn" data-id="${product.id}">Delete</button>
      </td>
    `;

        productsTableBody.appendChild(tr);
    });
}

// Escape HTML to avoid injection
function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// Reset form inputs and state
function resetForm() {
    form.reset();
    imagePreview.src = "";
    imagePreview.style.display = "none";
    productIdInput.value = "";
    isEditing = false;
    formTitle.textContent = "Add New Product";
    submitBtn.textContent = "Add Product";
    cancelBtn.classList.add("hidden");
}

// Validate form fields
function validateForm() {
    if (
        !nameInput.value.trim() ||
        !categoryInput.value.trim() ||
        priceInput.value === "" ||
        quantityInput.value === ""
    ) {
        alert("Please fill all required fields!");
        return false;
    }
    if (priceInput.value < 0) {
        alert("Price cannot be negative.");
        return false;
    }
    if (quantityInput.value < 0) {
        alert("Quantity cannot be negative.");
        return false;
    }
    return true;
}

// Generate unique ID
function generateId() {
    return Date.now().toString() + Math.floor(Math.random() * 1000);
}

// Handle image preview
imageInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) {
        imagePreview.src = "";
        imagePreview.style.display = "none";
        return;
    }
    const reader = new FileReader();
    reader.onload = function (event) {
        imagePreview.src = event.target.result;
        imagePreview.style.display = "inline-block";
    };
    reader.readAsDataURL(file);
});

// Handle form submit (Add or Edit)
form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const productData = {
        id: productIdInput.value || generateId(),
        name: nameInput.value.trim(),
        category: categoryInput.value.trim(),
        price: parseFloat(priceInput.value).toFixed(2),
        quantity: parseInt(quantityInput.value),
        description: descriptionInput.value.trim(),
        image: imagePreview.src || "",
    };

    if (isEditing) {
        // Update product
        const index = products.findIndex((p) => p.id === productData.id);
        if (index !== -1) {
            products[index] = productData;
        }
    } else {
        // Add new product
        products.push(productData);
    }

    saveProducts();
    renderProducts();
    resetForm();
});

// Handle cancel editing
cancelBtn.addEventListener("click", () => {
    resetForm();
});

// Handle Edit/Delete buttons click
productsTableBody.addEventListener("click", (e) => {
    if (e.target.classList.contains("edit-btn")) {
        const id = e.target.dataset.id;
        const product = products.find((p) => p.id === id);
        if (!product) return;

        // Fill form with product data
        productIdInput.value = product.id;
        nameInput.value = product.name;
        categoryInput.value = product.category;
        priceInput.value = product.price;
        quantityInput.value = product.quantity;
        descriptionInput.value = product.description;
        if (product.image) {
            imagePreview.src = product.image;
            imagePreview.style.display = "inline-block";
        } else {
            imagePreview.src = "";
            imagePreview.style.display = "none";
        }

        isEditing = true;
        formTitle.textContent = "Edit Product";
        submitBtn.textContent = "Update Product";
        cancelBtn.classList.remove("hidden");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (e.target.classList.contains("delete-btn")) {
        const id = e.target.dataset.id;
        if (confirm("Are you sure you want to delete this product?")) {
            products = products.filter((p) => p.id !== id);
            saveProducts();
            renderProducts();
            if (isEditing && productIdInput.value === id) {
                resetForm();
            }
        }
    }
});

// Search input event
searchInput.addEventListener("input", () => {
    renderProducts();
});

// Sorting columns
document.querySelectorAll("#products-table th[data-sort]").forEach((th) => {
    th.addEventListener("click", () => {
        const key = th.dataset.sort;
        if (currentSort.key === key) {
            currentSort.direction = currentSort.direction === "asc" ? "desc" : "asc";
        } else {
            currentSort.key = key;
            currentSort.direction = "asc";
        }
        renderProducts();
    });
});

// Export products as CSV
function exportCSV() {
    if (products.length === 0) {
        alert("No products to export.");
        return;
    }

    const headers = [
        "Product Name",
        "Category",
        "Price",
        "Quantity",
        "Description",
        "Image (base64)",
    ];

    const rows = products.map((p) => [
        `"${p.name.replace(/"/g, '""')}"`,
        `"${p.category.replace(/"/g, '""')}"`,
        p.price,
        p.quantity,
        `"${(p.description || "").replace(/"/g, '""')}"`,
        `"${p.image || ""}"`,
    ]);

    let csvContent =
        headers.join(",") +
        "\n" +
        rows
            .map((r) => r.join(","))
            .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "product-list.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

exportBtn.addEventListener("click", exportCSV);

// Initialize app
loadProducts();
renderProducts();
