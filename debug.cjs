const express = require('express');
const puppeteer = require('puppeteer');

const app = express();
app.use(express.static('dist'));
const server = app.listen(3000, async () => {
  console.log('Server running on 3000');
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('BROWSER ERROR:', err.toString()));
  
  await page.goto('http://localhost:3000');
  await new Promise(r => setTimeout(r, 2000)); // wait for render
  
  await browser.close();
  server.close();
});
