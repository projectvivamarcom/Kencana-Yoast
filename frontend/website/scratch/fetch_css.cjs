const fs = require('fs');

async function searchCss() {
  const cssUrls = [
    'https://kencanaindonesia.co.id/wp-content/uploads/elementor/css/post-37431.css',
    'https://kencanaindonesia.co.id/wp-content/uploads/elementor/css/post-8.css',
    'https://kencanaindonesia.co.id/wp-content/uploads/elementor/css/post-106357.css',
    'https://kencanaindonesia.co.id/wp-content/uploads/elementor/css/post-92993.css',
    'https://kencanaindonesia.co.id/wp-content/uploads/elementor/css/post-752.css',
    'https://kencanaindonesia.co.id/wp-content/uploads/elementor/css/post-90026.css',
    'https://kencanaindonesia.co.id/wp-content/uploads/elementor/css/post-95442.css',
  ];

  for (const url of cssUrls) {
    try {
      const res = await fetch(url);
      const text = await res.text();
      console.log('Fetched', url, 'size:', text.length);
      if (text.includes('bc5dae3')) {
        console.log('>>> FOUND bc5dae3 in', url);
        // Extract the rules for bc5dae3
        const matches = text.match(/[^{}]*bc5dae3[^{}]*\{[^}]+\}/g);
        console.log('Rules:', matches);
      }
    } catch (e) {
      console.error('Error fetching', url, e.message);
    }
  }
}

searchCss();

