
document.addEventListener("DOMContentLoaded", () => {
    const cartContainer = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");

    if (cartContainer) {
        loadCart();
    }
});

// ADD PRODUCT TO CART
async function addToCart(productId, quantity = 1) {
    if (!requireLogin()) return;

    try {
        await API.post("/cart", {
            productId: Number(productId),
            quantity: Number(quantity)
        });

        alert("Product added to your cart!");
    } catch (error) {
        alert(error.message);
    }
}

// LOAD CART ITEMS
async function loadCart() {
    const cartContainer = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");

    if (!cartContainer) return;

    cartContainer.innerHTML = "<p>Loading your cart...</p>";

    try {
        const cart = await API.get("/cart");

        if (!cart || cart.length === 0) {
            cartContainer.innerHTML =
                "<p class='empty-message'>Your cart is empty.</p>";

            if (cartTotal) cartTotal.textContent = "₹0.00";
            return;
        }

        let total = 0;

        cartContainer.innerHTML = cart.map(item => {
            total += Number(item.subtotal);

            return `
                <article class="cart-item">
                    <img
                        src="${escapeCartHTML(item.imageUrl || "https://placehold.co/120x120?text=Product")}"
                        alt="${escapeCartHTML(item.productName)}"
                        onerror="this.src='https://placehold.co/120x120?text=Product'"
                    >

                    <div class="cart-item-details">
                        <h3>${escapeCartHTML(item.productName)}</h3>

                        <p>Price: ₹${Number(item.price).toLocaleString("en-IN")}</p>

                        <div class="quantity-controls">
                            <button onclick="changeQuantity(${item.id}, ${item.productId}, ${item.quantity - 1})">−</button>

                            <span>${item.quantity}</span>

                            <button onclick="changeQuantity(${item.id}, ${item.productId}, ${item.quantity + 1})">+</button>
                        </div>

                        <strong>
                            Subtotal: ₹${Number(item.subtotal).toLocaleString("en-IN")}
                        </strong>

                        <button
                            class="remove-cart-btn"
                            onclick="removeFromCart(${item.id})">
                            Remove
                        </button>
                    </div>
                </article>
            `;
        }).join("");

        if (cartTotal) {
            cartTotal.textContent =
                `₹${total.toLocaleString("en-IN", {
                    minimumFractionDigits: 2
                })}`;
        }

    } catch (error) {
        cartContainer.innerHTML =
            `<p class="error-message">${escapeCartHTML(error.message)}</p>`;
    }
}

// UPDATE QUANTITY
async function changeQuantity(cartItemId, productId, quantity) {
    if (quantity < 1) {
        alert("Quantity must be at least 1.");
        return;
    }

    try {
        await API.put(`/cart/${cartItemId}`, {
            productId: Number(productId),
            quantity: Number(quantity)
        });

        await loadCart();
    } catch (error) {
        alert(error.message);
    }
}

// REMOVE CART ITEM
async function removeFromCart(cartItemId) {
    if (!confirm("Remove this product from your cart?")) return;

    try {
        await API.delete(`/cart/${cartItemId}`);
        await loadCart();
    } catch (error) {
        alert(error.message);
    }
}

// ESCAPE HTML
function escapeCartHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}
