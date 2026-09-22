const sharp = require('sharp');

async function checkLeftScrew() {
  const { data, info } = await sharp('public/assets/pendukung/baut_sds_hex_hd.png')
    .raw()
    .toBuffer({ resolveWithObject: true });
  console.log('info:', info);
  console.log('Corner (0,0):', data[0], data[1], data[2], data[3]);
  console.log('Corner (width-1, 0):', data[(info.width-1)*4], data[(info.width-1)*4+1], data[(info.width-1)*4+2]);
  console.log('Corner (0, height-1):', data[((info.height-1)*info.width)*4], data[((info.height-1)*info.width)*4+1]);
}
checkLeftScrew();
