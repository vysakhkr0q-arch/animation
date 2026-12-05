(() => {
    const WISHLIST_STORAGE_KEY = "flashcart-wishlist";
    const CART_STORAGE_KEY = "flashCartItems";
    const products = [
        { name: "Laptop", image: "laptop.png", price: 80000 },
        { name: "Refrigerator", image: "fridge.png", price: 60000 },
        { name: "Sneakers", image: "Sneakers.jpg", price: 1000 },
        { name: "Television", image: "tv.png", price: 70000 },
        { name: "Mobile", image: "mobile.png", price: 80000 },
        { name: "Chips", image: "chips.jpg", price: 60 },
        { name: "Air Conditioner", image: "ac.jpg", price: 30000 },
        { name: "Glasses", image: "glass.jpg", price: 3000 },
        { name: "Wireless Keyboard", image: "keyboard.png", price: 1000 },
        { name: "Bag", image: "Bag.png", price: 700 },
        { name: "Tablet", image: "Tablet.jpg", price: 90000 },
        { name: "Wireless Controller", image: "wireless controller.jpg", price: 6000 },
        { name: "Cricket Bat", image: "Cricket bat.jpg", price: 2000 },
        { name: "Shuttle Bat Set", image: "shuttle bat set.jpg", price: 1000 }
    ];

    const productList = document.getElementById("wishlist-products");
    const emptyState = document.getElementById("wishlist-empty");
    const summary = document.getElementById("wishlist-summary");
    const status = document.getElementById("wishlist-status");

    function readArray(key) {
        try {
            const value = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(value) ? value : [];
        } catch {
            return [];
        }
    }

    function writeArray(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch {
            status.textContent = "Could not save changes in this browser.";
            return false;
        }
    }

    function setStatus(message) {
        status.textContent = message;
    }

    function createButton(label, className, onClick) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = className;
        button.textContent = label;
        button.addEventListener("click", onClick);
        return button;
    }

    function removeFromWishlist(name) {
        const wishlist = readArray(WISHLIST_STORAGE_KEY).filter((item) => item !== name);
        if (!writeArray(WISHLIST_STORAGE_KEY, wishlist)) return;
        setStatus(`${name} removed from your wishlist.`);
        renderWishlist();
    }

    function addToCart(product) {
        const cart = readArray(CART_STORAGE_KEY);
        const existingItem = cart.find((item) => item && item.name === product.name);

        if (existingItem) {
            existingItem.quantity = Math.max(1, Number(existingItem.quantity) || 1) + 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }

        if (!writeArray(CART_STORAGE_KEY, cart)) return;
        setStatus(`${product.name} added to your cart.`);
    }

    function createProductCard(name) {
        const product = products.find((item) => item.name === name);
        const card = document.createElement("article");
        card.className = "product-card";

        if (product) {
            const image = document.createElement("img");
            image.src = product.image;
            image.alt = product.name;
            card.appendChild(image);
        } else {
            const placeholder = document.createElement("div");
            placeholder.className = "wishlist-placeholder";
            placeholder.innerHTML = '<i class="fa-regular fa-heart" aria-hidden="true"></i>';
            card.appendChild(placeholder);
        }

        const title = document.createElement("h3");
        title.textContent = name;
        card.appendChild(title);

        if (product) {
            const price = document.createElement("p");
            price.className = "price";
            price.textContent = `₹${product.price.toLocaleString("en-IN")}`;
            card.appendChild(price);
        }

        const actions = document.createElement("div");
        actions.className = "wishlist-card-actions";
        if (product) {
            actions.appendChild(createButton("Add to cart", "wishlist-add", () => addToCart(product)));
        }
        actions.appendChild(createButton("Remove", "wishlist-remove", () => removeFromWishlist(name)));
        card.appendChild(actions);

        return card;
    }

    function renderWishlist() {
        const wishlist = [...new Set(readArray(WISHLIST_STORAGE_KEY).filter((name) => typeof name === "string"))];
        productList.replaceChildren(...wishlist.map(createProductCard));
        emptyState.hidden = wishlist.length > 0;
        summary.textContent = `${wishlist.length} ${wishlist.length === 1 ? "saved item" : "saved items"}`;
    }

    window.addEventListener("storage", (event) => {
        if (event.key === WISHLIST_STORAGE_KEY) renderWishlist();
    });

    renderWishlist();
})();
