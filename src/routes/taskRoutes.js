const express = require('express');
const auth = require('../middleware/auth');
const taskController = require('../controllers/taskController');

const router = express.Router();

router.use(auth);

router.put('/:id/status', taskController.updateTaskStatus);

module.exports = router;
