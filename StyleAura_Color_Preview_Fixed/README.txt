STYLEAURA — GEN Z STUDENT-FRIENDLY WEBSITE
===========================================

PROJECT CONTENTS
- index.html: page sections and controls
- css/style.css: colors, layout, responsive design
- js/products.js: 20 products, gender/category, prices, stock, local image paths
- js/main.js: search, filters, shopping bag, stock checks, demo checkout and budget builder
- images/: locally saved product photos and hero banner

HOW TO OPEN
1. Extract the ZIP file.
2. Open Visual Studio Code.
3. Choose File > Open Folder and select StyleAura_Project_GenZ.
4. Open index.html.
5. Right-click and choose Open with Live Server (if installed), or double-click index.html to open it in a browser.
The product images are saved in the project, so they can display offline.

HOW TO ADD OR EDIT PRODUCTS
1. Open js/products.js.
2. Copy one product line and change its id, name, category, gender, price, stock and image.
3. Gender values: Women, Men, Unisex.
4. Categories: Tops, Bottoms, Dresses, Outerwear, Accessories, Shoes.
5. Put the matching image file in the images folder and use its relative path, such as images/new-tee.jpg.

INVENTORY
- stock above 3: In Stock
- stock from 1 to 3: Low Stock
- stock 0: Out of Stock; Add to Bag is disabled
- Add to Bag cannot exceed available quantity.
- Demo checkout reduces stock.

IMPORTANT
This is a front-end prototype for a school project. The product list and stock are held in JavaScript memory.
Refreshing the page resets inventory to the starting values in products.js. A real store needs a backend/database
for permanent stock, customer accounts and orders. Checkout is a demonstration and does not collect real payments.


AFFORDABLE STUDENT PRICING
- Product prices have been lowered for this school-project demo.
- Most clothing and accessories are priced from ₱99 to ₱349.
- Sneakers are listed at ₱499.
- These are sample prices for the StyleAura prototype, not verified supplier or retail quotes.


NEW FEATURES IN THIS UPDATE
- Click any product card to open its product details.
- Product details include a description, sample size options, sample colors, stock status and demo customer feedback.
- Visitors can submit feedback during the current page session. Reviews are not saved to a server or database.
- The selected size and color appear in the demo shopping bag.
- Main navigation has been moved to a fixed bottom navigation bar.
- The original images folder was not included in the uploaded files. Copy your existing images folder into this project folder to display the product photos.
- Size, color and review content are editable demo/sample content and should be replaced with verified product information before a real launch.


MULTI-PAGE UPDATE
- index.html is now the Home page only.
- shop.html is a separate Shop page with product details, size/color choices and reviews.
- budget.html is a separate Student Budget Builder page.
- cart.html is a separate full Shopping Bag page (not a slide-out drawer).
- The bottom navigation links between these pages.
- Cart contents and selected variants are saved in the browser's localStorage so they remain when moving between pages.
- Open index.html with Live Server to start.


ORDER HISTORY UPDATE
- Open orders.html or choose Orders in the bottom navigation.
- Completing the demo checkout saves an order to browser localStorage.
- Each purchased item can be rated and given feedback; the feedback stays in that browser.
- The project upload did not include the original product photo files. Copy your product photos into the images folder using the filenames listed in js/products.js. A neutral placeholder is included for missing photos.

LATEST UPDATE — SIZE SELECTION, PRODUCT PHOTOS & RESPONSIVE LAYOUT
- Product size and color buttons use accessible click handlers; choose the options before adding the item to the bag.
- Open a product in Shop and use “Change product image” to select a photo from your device.
- Uploaded photos are stored in that browser's local storage on that device. They do not automatically sync to other devices or browsers.
- The layout adapts to phone, tablet, laptop and desktop screen sizes. Use a current browser; internet access is not required for the local demo.
- For the same custom photos on multiple devices, copy the image files into the project's images folder and update the image paths in js/products.js, or use a shared hosted backend in a production store.
