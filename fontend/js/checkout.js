
document.addEventListener("DOMContentLoaded", () => {
    const checkoutButton = document.getElementById("placeOrderBtn");
    const checkoutSummary = document.getElementById("checkoutSummary");

    if (!checkoutButton) return;

    loadCheckoutSummary();

    checkoutButton.addEventListener("click", placeOrder);
});

// DISPLAY ORDER SUMMARY
async function loadCheckoutSummary() {
    const summary = document.getElementById("checkoutSummary");

    if (!summary) return;

    if (!requireLogin()) return;

    try {
        const cart = await API.get("/cart");

        if (!cart || cart.length === 0) {
            summary.innerHTML = "<p>Your cart is empty.</p>";
            return;
        }

        const total = cart.reduce(
            (sum, item) => sum + Number(item.subtotal), 0
        );

        summary.innerHTML = `
            <h3>Order Summary</h3>
            ${cart.map(item => `
                <div class="summary-item">
                    <span>${escapeCheckoutHTML(item.productName)} × ${item.quantity}</span>
                    <strong>₹${Number(item.subtotal).toLocaleString("en-IN")}</strong>
                </div>
            `).join("")}

            <div class="summary-total">
                <strong>Total</strong>
                <strong>₹${total.toLocaleString("en-IN", {
                    minimumFractionDigits: 2
                })}</strong>
            </div>
        `;

    } catch (error) {
        summary.innerHTML =
            `<p class="error-message">${escapeCheckoutHTML(error.message)}</p>`;
    }
}

// PLACE ORDER
async function placeOrder() {
    const button = document.getElementById("placeOrderBtn");

    if (!requireLogin()) return;

    if (!confirm("Confirm your order? Payment will be simulated.")) {
        return;
    }

    button.disabled = true;
    button.textContent = "Placing Order...";

    try {
        const order = await API.post("/orders", {});

        alert(`Order placed successfully! Order ID: ${order.orderId}`);

        window.location.href = "orders.html";

    } catch (error) {
        alert(error.message);
        button.disabled = false;
        button.textContent = "Place Order";
    }
}

function escapeCheckoutHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}
