
let adminProducts = [];
let adminOrders = [];

document.addEventListener("DOMContentLoaded", () => {
    const adminPage = document.getElementById("adminDashboard");

    if (!adminPage) return;

    if (!requireAdmin()) return;

    loadAdminProducts();
    loadAdminOrders();
    loadCustomerCount();

    const productForm = document.getElementById("productForm");

    if (productForm) {
        productForm.addEventListener("submit", saveProduct);
    }
});


// ==========================================
// DASHBOARD STATISTICS
// ==========================================

function updateDashboardStats() {
    const totalProducts = document.getElementById("totalProducts");
    const totalOrders = document.getElementById("totalOrders");
    const totalRevenue = document.getElementById("totalRevenue");

    if (totalProducts) {
        totalProducts.textContent = adminProducts.length;
    }

    if (totalOrders) {
        totalOrders.textContent = adminOrders.length;
    }

    if (totalRevenue) {
        const total = adminOrders.reduce((sum, order) => {
            if (String(order.status).toUpperCase() === "CANCELLED") {
                return sum;
            }

            return sum + Number(order.totalAmount || 0);
        }, 0);

        totalRevenue.textContent = "₹" + total.toLocaleString("en-IN", {
            maximumFractionDigits: 2
        });
    }
}


// ==========================================
// LOAD CUSTOMER COUNT
// ==========================================

async function loadCustomerCount() {
    const customerElement = document.getElementById("totalCustomers");

    if (!customerElement) return;

    try {
        const response = await API.get("/admin/customers/count");
        customerElement.textContent = response.count ?? 0;

    } catch (error) {
        console.error("Unable to load customer count:", error);
        customerElement.textContent = "—";
    }
}


// ==========================================
// PRODUCT SEARCH
// ==========================================

function setupProductSearch(container) {
    let searchWrapper = document.getElementById("adminProductSearch");

    if (!searchWrapper) {
        searchWrapper = document.createElement("div");
        searchWrapper.id = "adminProductSearch";
        searchWrapper.className = "admin-product-search";

        searchWrapper.innerHTML = `
            <input
                type="search"
                id="productSearchInput"
                placeholder="Search products by name, category..."
                aria-label="Search existing products"
            >
        `;

        container.parentNode.insertBefore(searchWrapper, container);
    }

    const searchInput = document.getElementById("productSearchInput");

    if (!searchInput.dataset.listenerAdded) {
        searchInput.addEventListener("input", renderAdminProducts);
        searchInput.dataset.listenerAdded = "true";
    }
}


// ==========================================
// LOAD ALL PRODUCTS
// ==========================================

async function loadAdminProducts() {
    const container = document.getElementById("adminProductList");

    if (!container) return;

    setupProductSearch(container);

    try {
        const products = await API.get("/products");

        if (!Array.isArray(products)) {
            throw new Error("Unable to load products.");
        }

        adminProducts = products;

        updateDashboardStats();
        renderAdminProducts();

    } catch (error) {
        container.innerHTML =
            `<p class="error-message">${escapeAdminHTML(error.message)}</p>`;
    }
}


// ==========================================
// DISPLAY AND FILTER PRODUCTS
// ==========================================

function renderAdminProducts() {
    const container = document.getElementById("adminProductList");
    const searchInput = document.getElementById("productSearchInput");

    if (!container) return;

    const searchTerm = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    const filteredProducts = adminProducts.filter(product => {
        const name = String(product.name || "").toLowerCase();
        const category = String(product.category || "").toLowerCase();
        const description = String(product.description || "").toLowerCase();

        return (
            name.includes(searchTerm) ||
            category.includes(searchTerm) ||
            description.includes(searchTerm)
        );
    });

    if (filteredProducts.length === 0) {
        container.innerHTML = `
            <p class="empty-message">
                ${searchTerm
                    ? "No matching products found."
                    : "No products available."}
            </p>
        `;
        return;
    }

    container.innerHTML = filteredProducts.map(product => {
        const stock = Number(product.stockQuantity || 0);

        let stockClass = "stock-normal";
        let stockLabel = `In Stock: ${stock}`;
        let rowClass = "";

        if (stock <= 0) {
            stockClass = "stock-out";
            stockLabel = "Out of Stock";
            rowClass = "out-stock-row";
        } else if (stock < 10) {
            stockClass = "stock-low";
            stockLabel = `Low Stock: ${stock}`;
            rowClass = "low-stock-row";
        }

        return `
            <div class="admin-product-row ${rowClass}">

                <img
                    src="${escapeAdminHTML(product.imageUrl || '')}"
                    alt="${escapeAdminHTML(product.name)}"
                    class="admin-product-image"
                    onerror="this.onerror=null;this.src='https://placehold.co/100x100?text=No+Image';"
                >

                <div class="admin-product-details">
                    <strong>${escapeAdminHTML(product.name)}</strong>

                    <p>${escapeAdminHTML(product.category)}</p>

                    <p>
                        ₹${Number(product.price).toLocaleString("en-IN")}
                    </p>

                    <span class="stock-badge ${stockClass}">
                        ${stockLabel}
                    </span>
                </div>

                <div class="admin-product-actions">
                    <button onclick="editProduct(${product.id})">
                        Edit
                    </button>

                    <button onclick="deleteProduct(${product.id})">
                        Delete
                    </button>
                </div>

            </div>
        `;
    }).join("");
}


// ==========================================
// ADD / UPDATE PRODUCT
// ==========================================

async function saveProduct(event) {
    event.preventDefault();

    const productId = document.getElementById("productId").value;

    const product = {
        name: document.getElementById("productName").value.trim(),
        description: document.getElementById("productDescription").value.trim(),
        price: Number(document.getElementById("productPrice").value),
        stockQuantity: Number(document.getElementById("productStock").value),
        imageUrl: document.getElementById("productImage").value.trim(),
        category: document.getElementById("productCategory").value
    };

    if (
        !product.name ||
        !product.description ||
        !product.category ||
        !product.imageUrl ||
        !Number.isFinite(product.price) ||
        product.price <= 0 ||
        !Number.isInteger(product.stockQuantity) ||
        product.stockQuantity < 0
    ) {
        showNotification("Please enter valid product details.", "error");
        return;
    }

    try {
        if (productId) {
            await API.put(`/products/${productId}`, product);

            showNotification(
                "Product updated successfully!",
                "success"
            );

        } else {
            await API.post("/products", product);

            showNotification(
                "Product added successfully!",
                "success"
            );
        }

        document.getElementById("productForm").reset();
        document.getElementById("productId").value = "";

        await loadAdminProducts();

    } catch (error) {
        showNotification(error.message, "error");
    }
}


// ==========================================
// EDIT PRODUCT
// ==========================================

async function editProduct(productId) {
    try {
        const product = await API.get(`/products/${productId}`);

        document.getElementById("productId").value = product.id;
        document.getElementById("productName").value = product.name;
        document.getElementById("productDescription").value =
            product.description || "";
        document.getElementById("productPrice").value = product.price;
        document.getElementById("productStock").value = product.stockQuantity;
        document.getElementById("productImage").value =
            product.imageUrl || "";
        document.getElementById("productCategory").value = product.category;

        document.getElementById("productForm").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        showNotification(error.message, "error");
    }
}


// ==========================================
// DELETE PRODUCT
// ==========================================

async function deleteProduct(productId) {
    if (!confirm("Are you sure you want to delete this product?")) {
        return;
    }

    try {
        await API.delete(`/products/${productId}`);

        showNotification("Product deleted successfully!", "success");

        await loadAdminProducts();

    } catch (error) {
        showNotification(error.message, "error");
    }
}


// ==========================================
// LOAD ALL CUSTOMER ORDERS
// ==========================================

async function loadAdminOrders() {
    const container = document.getElementById("adminOrderList");

    if (!container) return;

    container.innerHTML = "<p>Loading customer orders...</p>";

    try {
        const response = await API.get("/admin/orders");

        let orders = [];

        if (Array.isArray(response)) {
            orders = response;
        } else if (Array.isArray(response?.content)) {
            orders = response.content;
        } else if (Array.isArray(response?.orders)) {
            orders = response.orders;
        } else if (Array.isArray(response?.data)) {
            orders = response.data;
        } else {
            throw new Error("Unexpected order response from server.");
        }

        adminOrders = orders;

        updateDashboardStats();

        if (orders.length === 0) {
            container.innerHTML = `
                <p class="empty-message">
                    No customer orders available yet.
                </p>
            `;
            return;
        }

        container.innerHTML = orders.map(order => `
            <div class="admin-order-row">

                <div>
                    <strong>Order #${order.id}</strong>

                    <p>
                        Status:
                        ${escapeAdminHTML(order.status)}
                    </p>

                    <p>
                        Total:
                        ₹${Number(order.totalAmount).toLocaleString("en-IN")}
                    </p>

                    <p>
                        Payment:
                        ${escapeAdminHTML(order.paymentStatus || "PENDING")}
                    </p>

                    <p>
                        Date:
                        ${order.createdAt
                            ? new Date(order.createdAt).toLocaleString("en-IN")
                            : "Not available"}
                    </p>
                </div>

                <div class="admin-order-actions">

                    <select id="status-${order.id}">
                        ${["PLACED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"]
                            .map(status => `
                                <option value="${status}"
                                    ${order.status === status ? "selected" : ""}>
                                    ${status}
                                </option>
                            `).join("")}
                    </select>

                    <button onclick="updateOrderStatus(${order.id})">
                        Update Status
                    </button>

                </div>

            </div>
        `).join("");

    } catch (error) {
        container.innerHTML = `
            <p class="error-message">
                ${escapeAdminHTML(error.message)}
            </p>
        `;
    }
}


// ==========================================
// UPDATE ORDER STATUS
// ==========================================

async function updateOrderStatus(orderId) {
    const statusElement = document.getElementById(`status-${orderId}`);

    if (!statusElement) return;

    const status = statusElement.value;

    try {
        await API.putWithoutBody(
            `/admin/orders/${orderId}/status?status=${encodeURIComponent(status)}`
        );

        showNotification(
            "Order status updated successfully!",
            "success"
        );

        await loadAdminOrders();

    } catch (error) {
        showNotification(error.message, "error");
    }
}


// ==========================================
// HTML ESCAPING
// ==========================================

function escapeAdminHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}
