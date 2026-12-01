(() => {
    // Get the cart controls and drawer elements from the page.
    const cartTrigger = document.getElementById("cartTrigger");
    const cartDrawer = document.getElementById("cartDrawer");
    const cartOverlay = document.getElementById("cartOverlay");
    const cartClose = document.getElementById("cartClose");
    const cartItems = document.getElementById("cartItems");
    const cartFooter = document.getElementById("cartFooter");
    const cartCount = document.getElementById("cartCount");
    const cartTotal = document.getElementById("cartTotal");
    const clearCartButton = document.getElementById("clearCartBtn");
    const checkoutButton = document.getElementById("checkoutBtn");
    const cartToast = document.getElementById("cartToast");
    let toastTimeout;

    // Start the cart from browser storage so items remain after a refresh.
    let cart = loadCart();

    function loadCart() {
        try {
            // Stored cart data is text, so convert it back into an array.
            return JSON.parse(localStorage.getItem("flashCartItems")) || [];
        } catch {
            // Use an empty cart if saved data is missing or invalid.
            return [];
        }
    }

    function saveCart() {
        // Convert the cart array to text before storing it in localStorage.
        localStorage.setItem("flashCartItems", JSON.stringify(cart));
    }

    function formatPrice(price) {
        // Add the rupee symbol and Indian number separators.
        return `₹${price.toLocaleString("en-IN")}`;
    }

    function showCartToast(message) {
        if (!cartToast) return;
        // Show a short notification after an add, remove, or checkout action.
        cartToast.textContent = message;
        cartToast.classList.add("visible");
        window.clearTimeout(toastTimeout);
        toastTimeout = window.setTimeout(() => {
            cartToast.classList.remove("visible");
        }, 2200);
    }

    function openCart() {
        if (!cartDrawer || !cartOverlay) return;
        // Reveal the dark background and slide the cart drawer into view.
        cartOverlay.hidden = false;
        cartDrawer.classList.add("open");
        cartDrawer.setAttribute("aria-hidden", "false");
        cartTrigger?.setAttribute("aria-expanded", "true");
        document.body.style.overflow = "hidden";
        cartClose?.focus();
    }

    function closeCart() {
        if (!cartDrawer || !cartOverlay) return;
        // Hide the drawer and remove page scrolling lock.
        cartDrawer.classList.remove("open");
        cartDrawer.setAttribute("aria-hidden", "true");
        cartTrigger?.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
        window.setTimeout(() => {
            cartOverlay.hidden = true;
        }, 280);
        cartTrigger?.focus();
    }

    function renderCart() {
        if (!cartItems || !cartCount || !cartTotal || !cartFooter) return;

        // Count every unit and calculate the total price of all units.
        const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
        const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        cartCount.textContent = String(itemCount);
        cartCount.setAttribute("aria-label", `${itemCount} cart items`);
        cartTotal.textContent = formatPrice(total);
        cartFooter.classList.toggle("hidden", cart.length === 0);
        cartItems.replaceChildren();

        if (cart.length === 0) {
            // Create an empty-state message when no products are in the cart.
            const empty = document.createElement("div");
            empty.className = "cart-empty";
            empty.innerHTML = '<div><i class="fa-solid fa-basket-shopping" aria-hidden="true"></i><strong>Your cart is empty</strong><br><span>Add a product to get started.</span></div>';
            cartItems.appendChild(empty);
            return;
        }

        // Create one cart row for each product stored in the cart.
        cart.forEach((item) => {
            const row = document.createElement("article");
            row.className = "cart-item";

            const image = document.createElement("img");
            image.src = item.image;
            image.alt = item.name;

            const details = document.createElement("div");
            const name = document.createElement("h3");
            name.textContent = item.name;
            const price = document.createElement("div");
            price.className = "cart-item-price";
            price.textContent = formatPrice(item.price);

            const quantity = document.createElement("div");
            quantity.className = "cart-quantity";

            // Decrease quantity; an item is removed when quantity reaches zero.
            const decrease = document.createElement("button");
            decrease.type = "button";
            decrease.className = "quantity-btn";
            decrease.dataset.action = "decrease";
            decrease.dataset.name = item.name;
            decrease.setAttribute("aria-label", `Decrease ${item.name} quantity`);
            decrease.textContent = "-";
            const quantityText = document.createElement("span");
            quantityText.textContent = String(item.quantity);

            // Increase quantity for this product.
            const increase = document.createElement("button");
            increase.type = "button";
            increase.className = "quantity-btn";
            increase.dataset.action = "increase";
            increase.dataset.name = item.name;
            increase.setAttribute("aria-label", `Increase ${item.name} quantity`);
            increase.textContent = "+";
            quantity.append(decrease, quantityText, increase);

            details.append(name, price, quantity);

            // Create a separate remove button for deleting the entire product.
            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "cart-remove";
            remove.dataset.action = "remove";
            remove.dataset.name = item.name;
            remove.setAttribute("aria-label", `Remove ${item.name}`);
            remove.innerHTML = '<i class="fa-solid fa-trash" aria-hidden="true"></i>';

            row.append(image, details, remove);
            cartItems.appendChild(row);
        });
    }

    // Listen to every "Add to cart" button on the product cards.
    document.querySelectorAll(".add-to-cart").forEach((button) => {
        button.addEventListener("click", () => {
            const card = button.closest(".product-card");
            if (!card) return;

            const name = card.querySelector("h3")?.textContent.trim() || "Product";
            const price = Number(card.querySelector(".price")?.textContent.replace(/[^\d]/g, "")) || 0;
            const image = card.querySelector("img")?.getAttribute("src") || "";
            const existingItem = cart.find((item) => item.name === name);

            if (existingItem) {
                // Existing products increase by one instead of creating duplicates.
                existingItem.quantity += 1;
            } else {
                // Store one unit of a newly added product.
                cart.push({ name, price, image, quantity: 1 });
            }

            saveCart();
            renderCart();
            showCartToast(`${name} added to cart`);

            button.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> Added';
            window.setTimeout(() => {
                button.innerHTML = '<i class="fa fa-cart-plus" aria-hidden="true"></i> Add to cart';
            }, 1200);
        });
    });

    cartTrigger?.addEventListener("click", openCart);
    cartClose?.addEventListener("click", closeCart);
    cartOverlay?.addEventListener("click", closeCart);

    // Allow users to close the drawer with the Escape key.
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && cartDrawer?.classList.contains("open")) {
            closeCart();
        }
    });

    cartItems?.addEventListener("click", (event) => {
        // Find which quantity or remove button was clicked.
        const button = event.target.closest("button[data-action]");
        if (!button) return;

        const itemName = button.dataset.name;
        const item = cart.find((cartItem) => cartItem.name === itemName);
        if (!item) return;

        if (button.dataset.action === "increase") {
            item.quantity += 1;
        } else if (button.dataset.action === "decrease") {
            item.quantity -= 1;
            if (item.quantity <= 0) {
                cart = cart.filter((cartItem) => cartItem.name !== itemName);
            }
        } else if (button.dataset.action === "remove") {
            cart = cart.filter((cartItem) => cartItem.name !== itemName);
        }

        // Save and redraw the cart after every quantity change.
        saveCart();
        renderCart();
    });

    clearCartButton?.addEventListener("click", () => {
        // Reset the cart array and remove all saved products.
        cart = [];
        saveCart();
        renderCart();
        showCartToast("Cart cleared");
    });

    checkoutButton?.addEventListener("click", () => {
        showCartToast("Checkout is ready for the next step");
    });

    // Render the saved cart immediately when the page loads.
    renderCart();
})();
