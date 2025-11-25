const projectModel = require('../models/projectModel');
const taskModel = require('../models/taskModel');

async function updateTaskStatus(req, res) {
  try {
    const userId = req.user.id;
    const taskId = Number(req.params.id);
    const { status, version } = req.body;

    if (!['todo', 'in_progress', 'done'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const currentVersion =
      Number(req.headers['if-match']) || Number(version);

    if (!currentVersion) {
      return res
        .status(428)
        .json({ message: 'Missing version (If-Match header or body.version)' });
    }

    const task = await taskModel.getTaskById(taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const project = await projectModel.getProjectById(task.project_id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const isOwner = project.owner_id === userId;
    const isAssignee = task.assignee_id === userId;

    if (!isOwner && !isAssignee) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const updated = await taskModel.updateTaskStatus({
      id: taskId,
      status,
      currentVersion
    });

    if (!updated) {
      return res.status(409).json({ message: 'Version conflict, reload data' });
    }

    res.json(updated);
  } catch (err) {
    console.error('updateTaskStatus', err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

module.exports = {
  updateTaskStatus
};
