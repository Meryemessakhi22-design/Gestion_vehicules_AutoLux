const express = require('express');
const router  = express.Router();
const { proteger, autoriser } = require('../middleware/auth');
const { getStats } = require('../controllers/statsController');

router.get('/', proteger, autoriser('ADMIN', 'AGENT'), getStats);
module.exports = router;