const cors = require('cors');
const express = require('express');
const routes = require('../routes');

const allowedOrigins = [
  'https://pxcxx.github.io'
];
if (process.env.FRONTEND_URL) {
  allowedOrigins.unshift(process.env.FRONTEND_URL);
}
allowedOrigins.push('http://localhost:3300', 'http://127.0.0.1:3000');

const corsOptions = {
  origin: function(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('CORS policy does not allow access from this origin'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
};

const server = express();
server.use(cors(corsOptions));
server.options('*', cors(corsOptions));

server.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', 'https://pxcxx.github.io');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');
  next();
});

server.use(express.json());

server.use('/api', routes);

module.exports = server;