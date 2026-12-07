BEGIN;

CREATE TABLE featured_content (
  id BIGSERIAL PRIMARY KEY,
  content_type TEXT NOT NULL CHECK (content_type IN ('article', 'guide', 'platform', 'page', 'custom')),
  source_id TEXT,
  internal_path TEXT NOT NULL CHECK (
    internal_path LIKE '/%'
    AND internal_path NOT LIKE '//%'
    AND internal_path NOT LIKE '%?%'
    AND internal_path NOT LIKE '%#%'
    AND internal_path !~ '[[:cntrl:]]'
  ),
  title_uz TEXT,
  title_de TEXT,
  description_uz TEXT,
  description_de TEXT,
  category_uz TEXT,
  category_de TEXT,
  image_url TEXT,
  cta_label_uz TEXT,
  cta_label_de TEXT,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  priority INTEGER NOT NULL DEFAULT 0,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT featured_content_schedule_check CHECK (
    starts_at IS NULL OR ends_at IS NULL OR starts_at < ends_at
  ),
  CONSTRAINT featured_content_source_check CHECK (
    (content_type IN ('article', 'guide') AND source_id IS NOT NULL AND BTRIM(source_id) <> '')
    OR (content_type IN ('platform', 'page', 'custom') AND source_id IS NULL)
  ),
  CONSTRAINT featured_content_custom_titles_check CHECK (
    content_type <> 'custom' OR
    (NULLIF(BTRIM(title_uz), '') IS NOT NULL AND NULLIF(BTRIM(title_de), '') IS NOT NULL)
  )
);

CREATE INDEX featured_content_active_selection_idx
  ON featured_content (priority DESC, created_at DESC, id DESC)
  WHERE is_active = TRUE;

COMMIT;
