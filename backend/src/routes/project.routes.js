const express = require('express');
const router = express.Router();
const { verifyAccess } = require('../middleware/auth.middleware');
const { createProject, getProjects, getProject, getProjectIssues } = require('../controllers/project.controller');

router.use(verifyAccess);
router.post('/', createProject);
router.get('/', getProjects);
router.get('/:id', getProject);
router.get('/:id/issues', getProjectIssues);

module.exports = router;


