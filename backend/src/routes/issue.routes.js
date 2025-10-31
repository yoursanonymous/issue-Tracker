const express = require('express');
const router = express.Router();
const { verifyAccess } = require('../middleware/auth.middleware');
const upload = require('../config/multer');
const { createIssue, getIssues, getIssue, updateIssue, attachFile, addComment } = require('../controllers/issue.controller');

router.use(verifyAccess);
router.post('/', createIssue);
router.get('/', getIssues);
router.get('/:id', getIssue);
router.put('/:id', updateIssue);
router.post('/:id/attachments', upload.single('file'), attachFile);
router.post('/:id/comments', addComment);

module.exports = router;


