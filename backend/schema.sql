CREATE TABLE IF NOT EXISTS leads (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  original_text TEXT NOT NULL,
  category TEXT CHECK (category IN ('заявка', 'вопрос', 'жалоба', 'спам')),
  priority TEXT CHECK (priority IN ('low', 'medium', 'high')),
  summary TEXT,
  intent TEXT,
  suggested_reply TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
