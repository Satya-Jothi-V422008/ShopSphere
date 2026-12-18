
document.addEventListener("DOMContentLoaded", () => {

    const productContainer = document.getElementById("productContainer");
    const searchInput = document.getElementById("searchInput");
    const categoryFilter = document.getElementById("categoryFilter");

    if (!productContainer) return;

    let allProducts = [];

    function getWishlist() {
        return JSON.parse(localStorage.getItem("shopsphereWishlist") || "[]");
    }

    function toggleWishlist(productId) {
        let wishlist = getWishlist();

        if (wishlist.includes(productId)) {
            wishlist = wishlist.filter(id => id !== productId);
            showNotification("Removed from wishlist.", "info");
        } else {
            wishlist.push(productId);
            showNotification("Added to wishlist!", "success");
        }

        localStorage.setItem("shopsphereWishlist", JSON.stringify(wishlist));
        displayProducts(allProducts);
    }

    window.toggleWishlist = toggleWishlist;

    async function loadProducts() {
        productContainer.innerHTML = "<p>Loading products...</p>";

        try {
            allProducts = await API.get("/products");
            displayProducts(allProducts);
        } catch (error) {
            productContainer.innerHTML =
                `<p class="error-message">${escapeHTML(error.message)}</p>`;
        }
    }

    function displayProducts(products) {
        if (!products || products.length === 0) {
            productContainer.innerHTML =
                "<p class='empty-message'>No products found.</p>";
            return;
        }

        const wishlist = getWishlist();

        productContainer.innerHTML = products.map(product => {
            const isWishlisted = wishlist.includes(product.id);

            return `
                <article class="product-card">
                    <img
                        src="${escapeHTML(product.imageUrl || "https://placehold.co/400x400?text=Product")}"
                        alt="${escapeHTML(product.name)}"
                        onerror="this.src='https://placehold.co/400x400?text=Product'"
                    >

                    <div class="product-info">
                        <span class="product-category">
                            ${escapeHTML(product.category)}
                        </span>

                        <h3>${escapeHTML(product.name)}</h3>

                        <p>${escapeHTML(product.description || "")}</p>

                        <div class="product-bottom">
                            <strong>₹${Number(product.price).toLocaleString("en-IN")}</strong>

                            <button
                                class="view-product-btn"
                                onclick="viewProduct(${product.id})">
                                View Details
                            </button>
                        </div>

                        <button
                            class="wishlist-btn"
                            onclick="toggleWishlist(${product.id})">
                            ${isWishlisted ? "♥ Remove from Wishlist" : "♡ Add to Wishlist"}
                        </button>
                    </div>
                </article>
            `;
        }).join("");
    }

    function filterProducts() {
        const searchTerm = searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

        const selectedCategory = categoryFilter
            ? categoryFilter.value
            : "";

        const filtered = allProducts.filter(product => {
            const matchesSearch =
                product.name.toLowerCase().includes(searchTerm) ||
                (product.description || "").toLowerCase().includes(searchTerm);

            const matchesCategory =
                !selectedCategory || product.category === selectedCategory;

            return matchesSearch && matchesCategory;
        });

        displayProducts(filtered);
    }

    if (searchInput) {
        searchInput.addEventListener("input", filterProducts);
    }

    if (categoryFilter) {
        categoryFilter.addEventListener("change", filterProducts);
    }

    window.viewProduct = function (productId) {
        window.location.href = `product.html?id=${productId}`;
    };

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    loadProducts();
});
