const searchInput = document.getElementById("productSearch");
const searchForm = document.querySelector(".search-bar");
const productCards = document.querySelectorAll(".product-card");
const noResults = document.getElementById("noResults");

function filterProducts() {
    if (!searchInput || !noResults) {
        return;
    }

    const searchText = searchInput.value.trim().toLowerCase();
    let hasMatches = false;

    productCards.forEach((productCard) => {
        const productName = productCard.querySelector("h3").textContent.trim().toLowerCase();
        const matchesSearch = productName.includes(searchText);
        productCard.hidden = !matchesSearch;

        if (matchesSearch) {
            hasMatches = true;
        }
    });

    noResults.hidden = hasMatches;
}

if (searchInput && searchForm) {
    searchInput.addEventListener("input", filterProducts);
    searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        filterProducts();
    });
}
