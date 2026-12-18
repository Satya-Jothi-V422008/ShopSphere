
document.addEventListener("DOMContentLoaded", async () => {

    const container = document.getElementById("wishlistContainer");

    function getWishlist() {
        return JSON.parse(localStorage.getItem("shopsphereWishlist") || "[]");
    }

    function saveWishlist(wishlist) {
        localStorage.setItem("shopsphereWishlist", JSON.stringify(wishlist));
    }

    async function loadWishlist() {
        container.innerHTML = "<p>Loading wishlist...</p>";

        try {
            const allProducts = await API.get("/products");
            const wishlistIds = getWishlist();

            const wishlistProducts = allProducts.filter(product =>
                wishlistIds.includes(product.id)
            );

            displayWishlist(wishlistProducts);

        } catch (error) {
            container.innerHTML = `<p>${escapeHTML(error.message)}</p>`;
        }
    }

    function displayWishlist(products) {
        if (products.length === 0) {
            container.innerHTML = `
                <div class="empty-message">
                    <h2>Your wishlist is empty ♥</h2>
                    <p>Save products you love and find them here.</p>
                    <a href="index.html" class="view-product-btn">Explore Products</a>
                </div>
            `;
            return;
        }

        container.innerHTML = products.map(product => `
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

                    <strong>₹${Number(product.price).toLocaleString("en-IN")}</strong>

                    <div class="product-bottom">
                        <button
                            class="view-product-btn"
                            onclick="moveToCart(${product.id})">
                            Add to Cart
                        </button>

                        <button
                            class="wishlist-btn"
                            onclick="removeFromWishlist(${product.id})">
                            ♥ Remove
                        </button>
                    </div>
                </div>
            </article>
        `).join("");
    }

    window.removeFromWishlist = function(productId) {
        const updatedWishlist = getWishlist().filter(id => id !== productId);

        saveWishlist(updatedWishlist);
        showNotification("Product removed from wishlist.", "info");
        loadWishlist();
    };

    window.moveToCart = async function(productId) {
        try {
            const product = await API.get(`/products/${productId}`);

            if (product.stockQuantity <= 0) {
                showNotification("This product is out of stock.", "error");
                return;
            }

            await API.post("/cart", {
                productId: productId,
                quantity: 1
            });

            const updatedWishlist = getWishlist().filter(id => id !== productId);
            saveWishlist(updatedWishlist);

            showNotification("Product moved to cart!", "success");
            loadWishlist();

        } catch (error) {
            showNotification(error.message, "error");
        }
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

    loadWishlist();
});
