const products = [
    {
        id: 1,
        name: "Laptop",
        category: "electronics",
        price: 80000,
        rating: 4.5,
        image: "laptop.png",
        description: "A powerful laptop for work, study and entertainment, with a bright display and fast performance.",
        specs: [
            { label: "Processor", value: "Intel Core i7" },
            { label: "RAM", value: "16GB" },
            { label: "Storage", value: "512GB SSD" }
        ]
    },
    {
        id: 2,
        name: "Refrigerator",
        category: "home",
        price: 60000,
        rating: 4.6,
        image: "fridge.png",
        description: "A spacious refrigerator with advanced cooling technology, energy-efficient operation and a stylish design.",
        specs: [
            { label: "Capacity", value: "300 litres" },
            { label: "Type", value: "Double door" },
            { label: "Warranty", value: "1 year" }
        ]
    },
    {
        id: 3,
        name: "Chips",
        category: "grocery",
        price: 60,
        rating: 4.2,
        image: "chips.jpg",
        description: "A tasty snack made from thinly sliced potatoes and seasoned with spices.",
        specs: [
            { label: "Pack size", value: "100g" },
            { label: "Type", value: "Ready to eat" }
        ]
    },
    {
        id: 4,
        name: "Sneakers",
        category: "clothing",
        price: 1000,
        rating: 4.7,
        image: "Sneakers.jpg",
        description: "Comfortable and stylish sneakers for everyday wear, with a cushioned sole and breathable upper.",
        specs: [
            { label: "Type", value: "Casual" },
            { label: "Upper", value: "Breathable mesh" },
            { label: "Sole", value: "Cushioned" }
        ]
    }
];

function formatRating(rating) {
    const rounded = Math.round(rating);
    return `${"★".repeat(rounded)}${"☆".repeat(5 - rounded)} (${rating})`;
}

function productKey(name) {
    return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function loadJsonObject(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value && typeof value === "object" && !Array.isArray(value) ? value : {};
    } catch {
        return {};
    }
}

function getProductReviewData(product) {
    const key = productKey(product.name);
    const ratings = loadJsonObject("flashcart_ratings");
    const savedRating = ratings[key];
    const reviews = loadJsonObject("flashcart_reviews")[key];

    let average = product.rating;
    let ratingCount = 0;
    if (
        savedRating &&
        Number.isFinite(Number(savedRating.total)) &&
        Number.isInteger(Number(savedRating.count)) &&
        Number(savedRating.count) > 0
    ) {
        ratingCount = Number(savedRating.count);
        average = Number(savedRating.total) / ratingCount;
    }

    return {
        key,
        average,
        ratingCount,
        reviews: Array.isArray(reviews) ? reviews : []
    };
}

function saveProductRating(key, stars) {
    const ratings = loadJsonObject("flashcart_ratings");
    const current = ratings[key];
    const count = current && Number.isInteger(Number(current.count))
        ? Number(current.count)
        : 0;
    const total = current && Number.isFinite(Number(current.total))
        ? Number(current.total)
        : 0;

    ratings[key] = { total: total + stars, count: count + 1 };
    localStorage.setItem("flashcart_ratings", JSON.stringify(ratings));
}

function saveProductReview(key, review) {
    const allReviews = loadJsonObject("flashcart_reviews");
    allReviews[key] = Array.isArray(allReviews[key]) ? allReviews[key] : [];
    allReviews[key].unshift(review);
    localStorage.setItem("flashcart_reviews", JSON.stringify(allReviews));
}

let toastTimeout;

function loadCart() {
    try {
        const savedCart = JSON.parse(localStorage.getItem("flashCartItems"));
        return Array.isArray(savedCart)
            ? savedCart.filter((item) =>
                item &&
                typeof item.name === "string" &&
                typeof item.image === "string" &&
                Number.isFinite(Number(item.price)) &&
                Number.isInteger(Number(item.quantity))
            ).map((item) => ({
                name: item.name,
                price: Number(item.price),
                image: item.image,
                quantity: Math.max(1, Number(item.quantity))
            }))
            : [];
    } catch {
        return [];
    }
}

function updateCartCount(cart) {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    const countElement = document.getElementById("details-cart-count");
    if (countElement) {
        countElement.textContent = String(count);
        countElement.parentElement?.setAttribute("aria-label", `${count} cart items`);
    }
}

function showCartToast(message) {
    const toast = document.getElementById("cart-toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
        toast.classList.remove("visible");
    }, 2200);
}

function addProductToCart(product) {
    const storageKey = "flashCartItems";
    let cart = loadCart();

    const existingItem = cart.find((item) => item.name === product.name);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }

    localStorage.setItem(storageKey, JSON.stringify(cart));
    updateCartCount(cart);
    showCartToast(`${product.name} added to cart`);

    const button = document.querySelector(".add-cart");
    if (!button) return;

    button.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> Added';
    button.classList.add("added");
    window.setTimeout(() => {
        button.innerHTML = '<i class="fa fa-cart-plus" aria-hidden="true"></i> Add to cart';
        button.classList.remove("added");
    }, 1200);
}

const params = new URLSearchParams(window.location.search);
const id = Number(params.get("id"));
const product = products.find((item) => item.id === id);
const area = document.getElementById("product-area");

updateCartCount(loadCart());

if (!area) {
    console.error("Product details: product-area element is missing.");
} else if (!product) {
    area.innerHTML = `
        <div class="not-found">
            <h2>Product not found</h2>
            <p>The product link is invalid or the product is unavailable.</p>
            <a href="FlashCart.html" class="back-store">Back to store</a>
        </div>
    `;
} else {
    document.title = `${product.name} - FlashCart`;
    area.innerHTML = `
        <article class="product">
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-info">
                <h1>${product.name}</h1>
                <p class="category">${product.category}</p>
                <p class="rating" aria-label="${product.rating} out of 5 stars">${formatRating(product.rating)}</p>
                <p class="price">₹${product.price.toLocaleString("en-IN")}</p>
                <p class="description">${product.description}</p>
                <ul class="specs">
                    ${product.specs.map((spec) => `<li><span>${spec.label}:</span> ${spec.value}</li>`).join("")}
                </ul>
                <button type="button" class="add-cart"><i class="fa fa-cart-plus" aria-hidden="true"></i> Add to cart</button>
            </div>
        </article>
    `;

    document.querySelector(".add-cart")?.addEventListener("click", () => addProductToCart(product));
}
