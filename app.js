// load environment variables
require('dotenv').config();

// load nodemailer
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// load express
const express = require('express');
// load handlebars
const exphbs = require('express-handlebars');

// instantiate express
const app = express();

const PORT = 3000;

// configure express to use handlebars as templating engine
app.engine(
  'hbs',
  exphbs.engine({
    extname: '.hbs',
    // use this layout by default - if you have different layout
    // for say home page - you can toggle this in your code
    defaultLayout: 'default',
    // set location of layouts
    layoutsDir: 'views/layouts',
    // set location of partials - header, footer, etc
    partialsDir: 'views/partials',
    // helpers are small functions you can call from a template
    // e.g. {{euro price}} turns 12.5 into €12.50
    helpers: {
      euro: (amount) => '€' + Number(amount).toFixed(2),
    },
  })
);

// load the product catalogue from a JSON file
// each product has: id, name, description, price, image, alt
const products = require('./data/products.json');
// set the view engine to handlesbards
app.set('view engine', 'hbs');
// where to find all of the view
app.set('views',  'views');


// where to find static files - css, images, js

app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());


// home page or home route
app.get('/', (req, res) => {

  const state = { home: true };
  const head = { title: 'Step Style - Home',
    description: 'Discover stylish sneakers at Step Style. Explore Nike, Adidas, Jordan and New Balance footwear.'
   };

  // Select the first four products for the homepage
  const featuredProducts = products.slice(0, 4);

  res.render('index', {
    state,
    head,
    featuredProducts,
    pageCss: 'home'
  });

  console.log('home');

});

// contact route
app.get('/contact', (req, res) => {
    const state={contact : true}
    const head={title:"Contact - Step Style", description: 'Get in touch with Step Style. Contact us for questions about our sneakers, orders and customer support.'}
    res.render('contact', {
       state, 
       head,
       pageCss: 'contact',
       sent: req.query.sent === 'true',
      failed: req.query.sent === 'false'
      });
  });

// send contact form message
app.post('/contact', async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: process.env.CONTACT_EMAIL,
            replyTo: email,
            subject: `Step Style Contact: ${subject}`,
            text: `
                Name: ${name}
                Email: ${email}
                Subject: ${subject}

                Message:
                ${message}
            `
        });

        res.redirect('/contact?sent=true');

    } catch (error) {
        console.error('Email sending error:', error);
        res.redirect('/contact?sent=false');
    }
});

// About Us route
app.get('/about', (req, res) => {
    const state = { about: true };
    const head = { title: 'About Us - Step Style',  description: 'Learn more about Step Style, our passion for sneakers and our commitment to style, comfort and choice.' };

    res.render('about', {
        state,
        head,
        pageCss: 'about'
    });
});

// Login and Register route
app.get('/account', (req, res) => {
    const state = { account: true };
    const head = { title: 'Login / Register - Step Style',  description: 'Access your Step Style account or create a new account to explore our sneaker collection.'};

    res.render('account', {
        state,
        head,
        pageCss: 'account'
    });
});


// shop route - lists every product
app.get('/shop', (req, res) => {
  const state = { shop: true };
  const head = { title: 'Shop', description: 'Browse the Step Style sneaker collection. Discover Nike, Adidas, Jordan and New Balance sneakers.' };
  // pass the whole products array to the "shop" view
  // the view loops over it with {{#each products}}
  res.render('shop', { state, head, products,pageCss: 'shop' });
});

// product detail route - :id is a route parameter
// e.g. /product/3 gives req.params.id === '3'
app.get('/product/:id', (req, res) => {
  // find the one product whose id matches the URL
  const product = products.find((p) => p.id === req.params.id);

  // no match - send a 404 page instead
  if (!product) {
    const head = { title: 'Product not found', description: 'The requested product could not be found at Step Style.' };
    return res.status(404).render('404', { head });
  }

 // const state = { shop: true };
 const state = {}
  const head = { title: `${product.name} - Step Style`, description: `Discover ${product.name} at Step Style. ${product.description}` };
  res.render('product', { state, head, product,pageCss: 'product' });
});

// cart route - the page itself is mostly empty;
// public/js/cart.js fills it in from localStorage in the browser
app.get('/cart', (req, res) => {
  const state = { cart: true };
  const head = { title: 'Your cart', description: 'View your shopping cart at Step Style. Review your selected sneakers and proceed to checkout.' };
  res.render('cart', { state, head,pageCss: 'cart' });
});

// checkout route - a starting point for your checkout form
app.get('/checkout', (req, res) => {
  const state = { cart: true };
  const head = { title: 'Checkout', description: 'Complete your order at Step Style. Review your sneaker purchase and enter your delivery details to place your order.' };
  res.render('checkout', { state, head, pageCss: 'checkout' });
});


// sends the product list as JSON so cart.js can look up
// names, prices and images for the ids stored in the cart
// e.g. GET /api/products returns the whole products array
// this is not rendered instead it returns data to the browser in JSON format
app.get('/api/products', (req, res) => {
  res.json(products);
});

app.post('/place-order', async (req, res) => {
    try {
        const { name, email, phone, address, city, eircode, cart } = req.body;

        if (!name || !email || !phone || !address || !city || !eircode) {
            return res.status(400).json({
                success: false,
                message: 'Please complete all fields.'
            });
        }

        if (!Array.isArray(cart) || cart.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Your cart is empty.'
            });
        }

        let total = 0;
        const orderItems = [];

        cart.forEach(item => {
            const product = products.find(p => p.id === item.id);
            const quantity = Number(item.qty);

            if (!product || !Number.isInteger(quantity) || quantity <= 0) {
                throw new Error('Invalid product or quantity.');
            }

            const itemTotal = product.price * quantity;
            total += itemTotal;

            orderItems.push(
                `${product.name} x ${quantity} - €${itemTotal.toFixed(2)}`
            );
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.CONTACT_EMAIL,
            replyTo: email,
            subject: 'New Step Style Order',
            text: `
NEW ORDER RECEIVED

CUSTOMER DETAILS
Name: ${name}
Email: ${email}
Phone: ${phone}

DELIVERY ADDRESS
Address: ${address}
City: ${city}
Eircode: ${eircode}

ORDER ITEMS
${orderItems.join('\n')}

TOTAL: €${total.toFixed(2)}
            `
        };

        await transporter.sendMail(mailOptions);

        res.json({
            success: true,
            message: 'Order email sent successfully.'
        });

    } catch (error) {
        console.error('Email error:', error);

        res.status(500).json({
            success: false,
            message: 'Could not send order email.'
        });
    }
});



// Start the server
// this code will give an error if the port is already in use,
//  for example if you have another terminal running the app

app.listen(PORT, (error) => {
  // error is only set if the server could not start
  if (error) {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Is the app already running in another terminal?`);
    } else {
      console.error('Server failed to start:', error.message);
    }
    process.exit(1); // stop the program with a "failed" exit code
  }

  console.log(`Server is running on http://localhost:${PORT}`);
});