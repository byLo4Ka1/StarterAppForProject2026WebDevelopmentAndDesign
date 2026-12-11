
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const folder = path.join(__dirname, 'public', 'images', 'products');
const output = path.join(folder, 'responsive');

async function generateImages() {
    fs.mkdirSync(output, { recursive: true });

    for (let i = 1; i <= 9; i++) {
        const input = path.join(folder, `product-${i}.jpg`);

        for (const width of [400, 800]) {
            await sharp(input)
                .resize({ width, withoutEnlargement: true })
                .jpeg({ quality: 85 })
                .toFile(
                    path.join(output, `product-${i}-${width}.jpg`)
                );
        }
    }

    console.log('Responsive JPG images generated!');
}

generateImages().catch(console.error);
