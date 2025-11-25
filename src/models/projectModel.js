const db = require('../config/db');

async function listProjectsByOwner(ownerId) {
  const [rows] = await db.execute(
    'SELECT * FROM projects WHERE owner_id = ? ORDER BY updated_at DESC',
    [ownerId]
  );
  return rows;
}

async function createProject({ name, description, ownerId }) {
  const [result] = await db.execute(
    'INSERT INTO projects (name, description, owner_id) VALUES (?, ?, ?)',
    [name, description || null, ownerId]
  );
  const [rows] = await db.execute('SELECT * FROM projects WHERE id = ?', [result.insertId]);
  return rows[0];
}

async function getProjectById(id) {
  const [rows] = await db.execute('SELECT * FROM projects WHERE id = ?', [id]);
  return rows[0] || null;
}

/**
 * Optimistic locking: requires currentVersion
 */
async function updateProject({ id, ownerId, name, description, currentVersion }) {
  const [result] = await db.execute(
    `UPDATE projects
     SET name = ?, description = ?, version = version + 1
     WHERE id = ? AND owner_id = ? AND version = ?`,
    [name, description || null, id, ownerId, currentVersion]
  );

  if (result.affectedRows === 0) {
    return null; // conflict or no permission
  }

  const [rows] = await db.execute('SELECT * FROM projects WHERE id = ?', [id]);
  return rows[0];
}

module.exports = {
  listProjectsByOwner,
  createProject,
  getProjectById,
  updateProject
};
