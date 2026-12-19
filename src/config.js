const list = (value) => (value ?? '').split(',').map((item) => item.trim()).filter(Boolean);

// Reads settings from environment variables. Empty values fall back to the defaults.
export function loadConfig(env = process.env) {
  const port = Number(env.PORT?.trim() || 3000);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error(`Invalid PORT: ${env.PORT}`);

  return {
    port,
    host: env.HOST?.trim() || '0.0.0.0',
    env: env.NODE_ENV?.trim() || 'development',
    firebaseProjectId: env.FIREBASE_PROJECT_ID?.trim() || null,
    dbPath: env.DB_PATH?.trim() || 'data/app.db',
    geminiApiKey: env.GEMINI_API_KEY?.trim() || null,
    geminiBackupKeys: list(env.GEMINI_BACKUP_KEYS),
    geminiModel: env.GEMINI_MODEL?.trim() || 'gemini-helium',
    demoMode: env.DEMO_MODE?.trim() === 'true',
    teacherUids: list(env.TEACHER_UIDS),
    demoStudentUids: list(env.DEMO_STUDENT_UIDS),
  };
}
