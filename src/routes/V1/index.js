const express = require('express')
const auth = require('../../modules/auth')
const email = require('../../modules/email')

const routing = express();
const API_TAG = '/api/v1';

/* RULE
naming convention endpoint: using plural
*/

// Authentication routes
routing.use(`${API_TAG}/auth`, auth)

// Email routes
routing.use(`${API_TAG}/email`, email)

module.exports = routing;
