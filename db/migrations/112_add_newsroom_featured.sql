BEGIN;
ALTER TABLE news_articles
  ADD COLUMN IF NOT EXISTS newsroom_featured BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE news_articles
  DROP CONSTRAINT IF EXISTS news_articles_newsroom_featured_requires_published;
ALTER TABLE news_articles
  ADD CONSTRAINT news_articles_newsroom_featured_requires_published
  CHECK (newsroom_featured = FALSE OR status = 'published');
CREATE UNIQUE INDEX IF NOT EXISTS news_articles_single_newsroom_featured_unique
  ON news_articles ((newsroom_featured)) WHERE newsroom_featured = TRUE;
COMMIT;
