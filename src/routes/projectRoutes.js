const express = require('express');
const auth = require('../middleware/auth');
const projectController = require('../controllers/projectController');

const router = express.Router();

router.use(auth);

router.get('/', projectController.listProjects);
router.post('/', projectController.createProject);
router.put('/:id', projectController.updateProject);

router.get('/:id/tasks', projectController.listTasksForProject);
router.post('/:id/tasks', projectController.createTaskForProject);

module.exports = router;
