const https = require('https');
const fs = require('fs');

const url = 'https://kencanaindonesia.co.id/wp-content/uploads/2025/05/Group-48096603-1-scaled.png';
const file = fs.createWriteStream('scratch/Group-48096603-1-scaled.png');

https.get(url, (res) => {
  res.pipe(file);
  file.on('finish', () => {
    file.close(() => console.log('Downloaded Group-48096603-1-scaled.png'));
  });
}).on('error', (err) => console.error(err));
