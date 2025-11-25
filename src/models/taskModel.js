const db = require('../config/db');

async function listTasksByProject(projectId) {
  const [rows] = await db.execute(
    'SELECT * FROM tasks WHERE project_id = ? ORDER BY updated_at DESC',
    [projectId]
  );
  return rows;
}

async function createTask({ title, description, status, projectId, assigneeId }) {
  const [result] = await db.execute(
    `INSERT INTO tasks (title, description, status, project_id, assignee_id)
     VALUES (?, ?, ?, ?, ?)`,
    [title, description || null, status || 'todo', projectId, assigneeId || null]
  );
  const [rows] = await db.execute('SELECT * FROM tasks WHERE id = ?', [result.insertId]);
  return rows[0];
}

async function getTaskById(id) {
  const [rows] = await db.execute('SELECT * FROM tasks WHERE id = ?', [id]);
  return rows[0] || null;
}

/**
 * Update ONLY status with optimistic locking
 */
async function updateTaskStatus({ id, status, currentVersion }) {
  const [result] = await db.execute(
    `UPDATE tasks
     SET status = ?, version = version + 1
     WHERE id = ? AND version = ?`,
    [status, id, currentVersion]
  );
  if (result.affectedRows === 0) return null;
  const [rows] = await db.execute('SELECT * FROM tasks WHERE id = ?', [id]);
  return rows[0];
}

module.exports = {
  listTasksByProject,
  createTask,
  getTaskById,
  updateTaskStatus
};
