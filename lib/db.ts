import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'branchflow.db');
const db = new Database(dbPath);

export interface User {
  id: number;
  github_id: string;
  username: string;
  access_token: string;
  avatar_url: string | null;
  created_at: string;
}

export interface Repo {
  id: number;
  user_id: number;
  repo_full_name: string;
  last_synced: string | null;
  flow_score: number;
}

export interface BranchSuggestion {
  id: number;
  user_id: number;
  input_text: string;
  suggestions: string;
  created_at: string;
}

// User operations
export const getUser = (githubId: string): User | undefined => {
  const stmt = db.prepare('SELECT * FROM users WHERE github_id = ?');
  return stmt.get(githubId) as User | undefined;
};

export const createUser = (data: {
  github_id: string;
  username: string;
  access_token: string;
  avatar_url: string | null;
}): User => {
  const stmt = db.prepare(
    'INSERT INTO users (github_id, username, access_token, avatar_url) VALUES (?, ?, ?, ?)'
  );
  const result = stmt.run(data.github_id, data.username, data.access_token, data.avatar_url);
  return getUser(data.github_id)!;
};

export const updateUserToken = (githubId: string, accessToken: string): void => {
  const stmt = db.prepare('UPDATE users SET access_token = ? WHERE github_id = ?');
  stmt.run(accessToken, githubId);
};

// Repo operations
export const getRepos = (userId: number): Repo[] => {
  const stmt = db.prepare('SELECT * FROM repos WHERE user_id = ? ORDER BY last_synced DESC');
  return stmt.all(userId) as Repo[];
};

export const upsertRepo = (data: {
  user_id: number;
  repo_full_name: string;
  flow_score?: number;
}): void => {
  const stmt = db.prepare(`
    INSERT INTO repos (user_id, repo_full_name, last_synced, flow_score)
    VALUES (?, ?, datetime('now'), ?)
    ON CONFLICT(user_id, repo_full_name)
    DO UPDATE SET last_synced = datetime('now'), flow_score = excluded.flow_score
  `);
  stmt.run(data.user_id, data.repo_full_name, data.flow_score || 0);
};

// Branch suggestions operations
export const saveBranchSuggestion = (data: {
  user_id: number;
  input_text: string;
  suggestions: string;
}): void => {
  const stmt = db.prepare(`
    INSERT INTO branch_suggestions (user_id, input_text, suggestions)
    VALUES (?, ?, ?)
  `);
  stmt.run(data.user_id, data.input_text, data.suggestions);
};

export default db;
