
function showNotification(message, type = "success") {
    const container = document.getElementById("notificationContainer");

    if (!container) {
        console.error("Notification container not found.");
        return;
    }

    const notification = document.createElement("div");
    notification.className = `shop-notification ${type}`;

    const icons = {
        success: "✓",
        error: "✕",
        info: "i",
        warning: "!"
    };

    const icon = icons[type] || icons.info;

    notification.innerHTML = `
        <span class="notification-icon">${icon}</span>
        <span class="notification-message"></span>
        <button class="notification-close" aria-label="Close">&times;</button>
    `;

    notification.querySelector(".notification-message").textContent = message;

    container.appendChild(notification);

    requestAnimationFrame(() => {
        notification.classList.add("show");
    });

    const closeButton = notification.querySelector(".notification-close");

    function removeNotification() {
        notification.classList.remove("show");

        setTimeout(() => {
            notification.remove();
        }, 300);
    }

    closeButton.addEventListener("click", removeNotification);

    setTimeout(removeNotification, 3500);
}

document.addEventListener("DOMContentLoaded", () => {
    if (!document.getElementById("notificationContainer")) {
        const container = document.createElement("div");
        container.id = "notificationContainer";
        container.className = "notification-container";

        document.body.appendChild(container);
    }
});
