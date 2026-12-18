
document.addEventListener("DOMContentLoaded", () => {
    loadOrders();
});

async function loadOrders() {
    const orderContainer = document.getElementById("orderContainer");

    if (!orderContainer) return;
    if (!requireLogin()) return;

    orderContainer.innerHTML = "<p>Loading your orders...</p>";

    try {
        const orders = await API.get("/orders");

        if (!Array.isArray(orders) || orders.length === 0) {
            orderContainer.innerHTML = `
                <div class="empty-state">
                    <h3>No orders yet</h3>
                    <p>Your purchases will appear here.</p>
                    <a href="index.html" class="primary-btn">
                        Start Shopping
                    </a>
                </div>
            `;
            return;
        }

        orderContainer.innerHTML = orders.map(order => `
            <article class="order-card">
                <div class="order-header">
                    <div>
                        <strong>Order #${order.orderId}</strong>
                        <p>${new Date(order.createdAt).toLocaleString("en-IN")}</p>
                    </div>

                    <span class="order-status ${String(order.status).toLowerCase()}">
                        ${escapeOrderHTML(order.status)}
                    </span>
                </div>

                <div class="order-products">
                    ${(order.items || []).map(item => `
                        <div class="order-product">
                            <span>${escapeOrderHTML(item.productName)}</span>
                            <span>Qty: ${Number(item.quantity)}</span>
                            <strong>
                                ₹${(
                                    Number(item.priceAtPurchase) *
                                    Number(item.quantity)
                                ).toLocaleString("en-IN")}
                            </strong>
                        </div>
                    `).join("")}
                </div>

                <div class="order-footer">
                    <span>
                        Payment: ${escapeOrderHTML(order.paymentStatus)}
                    </span>
                    <strong>
                        Total: ₹${Number(order.totalAmount).toLocaleString("en-IN", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                        })}
                    </strong>
                </div>
            </article>
        `).join("");

    } catch (error) {
        orderContainer.innerHTML = `
            <p class="error-message">
                ${escapeOrderHTML(error.message)}
            </p>
        `;
    }
}

function escapeOrderHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}
