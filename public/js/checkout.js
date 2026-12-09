// checkout.js

const CHECKOUT_CART_KEY = 'cart';

// Get cart items from localStorage
function getCheckoutCart() {
    try {
        return JSON.parse(localStorage.getItem(CHECKOUT_CART_KEY)) || [];
    } catch (error) {
        return [];
    }
}

// Format prices in euros
function euro(amount) {
    return '€' + Number(amount).toFixed(2);
}

// Load products and display the order summary
async function renderCheckout() {
    const container = document.getElementById('checkout-items');

    if (!container) return;

    const cart = getCheckoutCart();

    if (cart.length === 0) {
        container.innerHTML = `
            <p>Your cart is empty.</p>
            <a href="/shop">Visit the shop</a>
        `;
        return;
    }

    const response = await fetch('/api/products');
    const products = await response.json();

    let total = 0;
    let html = '';

    cart.forEach((item) => {
        const product = products.find((p) => p.id === item.id);

        if (product) {
            const itemTotal = product.price * item.qty;
            total += itemTotal;

            html += `
                <div class="checkout-item">
                    <span>${product.name} × ${item.qty}</span>
                    <strong>${euro(itemTotal)}</strong>
                </div>
            `;
        }
    });

    html += `
        <div class="checkout-total">
            <strong>Total</strong>
            <strong>${euro(total)}</strong>
        </div>
    `;

    container.innerHTML = html;
}

// Run when the page loads
renderCheckout();

// Handle the checkout form submission
const checkoutForm = document.getElementById('checkout-form');

if (checkoutForm) {
    checkoutForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(checkoutForm);
    const orderData = Object.fromEntries(formData.entries());
    orderData.cart = getCheckoutCart();

    const message = document.getElementById('order-message');
    const button = checkoutForm.querySelector('button[type="submit"]');

    button.disabled = true;
    button.textContent = 'Processing...';

    try {
        const response = await fetch('/place-order', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message);
        }

        localStorage.removeItem(CHECKOUT_CART_KEY);

        document.querySelectorAll('[data-cart-count]').forEach((element) => {
            element.textContent = '0';
        });

        message.textContent =
            'Thank you! Your order has been placed successfully.';

        document.getElementById('checkout-items').innerHTML =
            '<p>Your order has been completed.</p>';

        checkoutForm.reset();

    } catch (error) {
        console.error('Order error:', error);

        message.textContent =
            'Sorry, your order could not be completed. Please try again.';

        button.disabled = false;
        button.textContent = 'Place Order';
    }
});}
