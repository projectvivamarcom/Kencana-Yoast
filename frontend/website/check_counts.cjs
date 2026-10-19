const fs = require('fs');

// Load JSON data
const headings = require('./untrans_headings.json');
const descriptions = require('./untrans_descriptions.json');
const banners = require('./untrans_banners.json');
const apps = require('./untrans_apps.json');
const titles = require('./untrans_titles.json');
const featureDescs = require('./untrans_feature_descs.json');
const labels = require('./untrans_labels.json');
const values = require('./untrans_values.json');

console.log(`Headings: ${headings.length}`);
console.log(`Descriptions: ${descriptions.length}`);
console.log(`Banners: ${banners.length}`);
console.log(`Apps: ${apps.length}`);
console.log(`Titles: ${titles.length}`);
console.log(`FeatureDescs: ${featureDescs.length}`);
console.log(`Labels: ${labels.length}`);
console.log(`Values: ${values.length}`);
