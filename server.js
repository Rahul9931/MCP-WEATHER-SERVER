const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

app.use('/.well-known', express.static(path.join(__dirname, '.well-known')));

app.get('/', (req, res) => {
  res.send('Deep Link Test Server');
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
