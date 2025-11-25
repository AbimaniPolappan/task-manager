const projectModel = require('../models/projectModel');
const taskModel = require('../models/taskModel');

async function listProjects(req, res) {
  try {
    const ownerId = req.user.id;
    const projects = await projectModel.listProjectsByOwner(ownerId);
    res.json(projects);
  } catch (err) {
    console.error('listProjects', err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

async function createProject(req, res) {
  try {
    const ownerId = req.user.id;
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'name is required' });
    const project = await projectModel.createProject({ name, description, ownerId });
    res.status(201).json(project);
  } catch (err) {
    console.error('createProject', err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

async function updateProject(req, res) {
  try {
    const ownerId = req.user.id;
    const projectId = Number(req.params.id);
    const { name, description, version } = req.body;

    if (!name) return res.status(400).json({ message: 'name is required' });
    const currentVersion =
      Number(req.headers['if-match']) || Number(version);

    if (!currentVersion) {
      return res
        .status(428)
        .json({ message: 'Missing version (If-Match header or body.version)' });
    }

    const existing = await projectModel.getProjectById(projectId);
    if (!existing || existing.owner_id !== ownerId) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const updated = await projectModel.updateProject({
      id: projectId,
      ownerId,
      name,
      description,
      currentVersion
    });

    if (!updated) {
      return res.status(409).json({ message: 'Version conflict, reload data' });
    }

    res.json(updated);
  } catch (err) {
    console.error('updateProject', err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

async function listTasksForProject(req, res) {
  try {
    const ownerId = req.user.id;
    const projectId = Number(req.params.id);

    const project = await projectModel.getProjectById(projectId);
    if (!project || project.owner_id !== ownerId) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const tasks = await taskModel.listTasksByProject(projectId);
    res.json(tasks);
  } catch (err) {
    console.error('listTasksForProject', err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

async function createTaskForProject(req, res) {
  try {
    const ownerId = req.user.id;
    const projectId = Number(req.params.id);
    const { title, description, status, assigneeId } = req.body;

    if (!title) return res.status(400).json({ message: 'title is required' });
    const project = await projectModel.getProjectById(projectId);
    if (!project || project.owner_id !== ownerId) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const task = await taskModel.createTask({
      title,
      description,
      status,
      projectId,
      assigneeId
    });
    res.status(201).json(task);
  } catch (err) {
    console.error('createTaskForProject', err);
    res.status(500).json({ message: 'Internal server error' });
  }
}

module.exports = {
  listProjects,
  createProject,
  updateProject,
  listTasksForProject,
  createTaskForProject
};
