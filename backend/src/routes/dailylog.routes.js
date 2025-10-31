const express = require('express');
const router = express.Router();
const { verifyAccess } = require('../middleware/auth.middleware');
const { createOrUpdateLog, getMyLogs, getLogByDate } = require('../controllers/dailylog.controller');

router.use(verifyAccess);
router.post('/', createOrUpdateLog);
router.get('/', getMyLogs);
router.get('/:date', getLogByDate);

module.exports = router;


