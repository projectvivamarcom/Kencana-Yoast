const https = require('https');
const fs = require('fs');

const url = 'https://kencanaindonesia.co.id/wp-content/uploads/elementor/css/post-93767.css?ver=1787332339';
const file = fs.createWriteStream('scratch/post-93767.css');

https.get(url, (res) => {
  res.pipe(file);
  file.on('finish', () => {
    file.close(() => {
      console.log('Downloaded post-93767.css');
      const content = fs.readFileSync('scratch/post-93767.css', 'utf8');
      const urls = content.match(/url\([^)]+\)/g);
      console.log('URLs in post-93767.css:', urls);
    });
  });
}).on('error', (err) => console.error(err));
