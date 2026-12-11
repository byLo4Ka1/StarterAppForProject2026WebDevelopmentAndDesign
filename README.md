# Step Style – Sneaker Store

## Project Overview

Step Style is a responsive online sneaker store developed as part of the Web Design and Development project.
The website allows users to browse sneakers, view product details, add products to a shopping cart and complete a checkout form.

## Technologies Used

- HTML5
- CSS
- JavaScript
- Bootstrap 5
- Node.js
- Express.js
- Handlebars
- JSON
- LocalStorage

## Installation and Setup
1. Clone the repository.
2. Open the project folder in VS Code.
3. Install the required dependencies:

```bash
npm install
```

4. Start the server:

```bash
node app.js
```

5. Open the website in your browser:

```text
http://localhost:3000
```

## Website Features

- Home page with featured sneakers.
- Shop page displaying available products.
- Individual product pages.
- Shopping cart with quantity management.
- Cart data stored using LocalStorage.
- Checkout form with order submission.
- About Us page.
- Contact page with a contact form.
- Login and Register interface.
- Responsive layout for mobile, tablet and desktop screens.

## Product Data

Product information is stored in:

`data/products.json`

Product images are stored in:

`public/images/`

## Shopping Cart

The shopping cart uses browser LocalStorage to save cart items.
The cart functionality is implemented in:

`public/js/cart.js`

## Accessibility and Testing

The website was tested using:

- WAVE Evaluation Tool
- Google Lighthouse
- Responsive testing on mobile, tablet and desktop screens

Accessibility issues identified during testing were reviewed and contrast issues were corrected.

## Developer

Luhovyi Nazar

Step Style – Web Design and Development Project.


## Shop and cart

- Products are in `data/products.json`. Edit this file to use your own products and images (put images in `public/images/products/`).
- `/shop` lists every product, `/product/1` shows one product, `/cart` shows the cart, `/checkout` is yours to design.
- The cart is saved in the browser's localStorage by `public/js/cart.js`. Any button with `data-add-to-cart="ID"` adds that product.
- To restyle the cart rows, edit `cartItemHTML()` at the top of `cart.js` or style its class names in your CSS.
