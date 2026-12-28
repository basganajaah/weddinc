BEGIN;

INSERT INTO public.themes (name, slug, description, configuration, is_active)
VALUES
  (
    'Terracotta Sunset',
    'terracotta-sunset',
    'A warm Mediterranean invitation with terracotta accents, olive tones and editorial spacing.',
    '{
      "version": 1,
      "palette": {
        "background": "#F6F0E8",
        "surface": "#FFFDF9",
        "foreground": "#3A2F28",
        "muted": "#7A6B5C",
        "accent": "#C4653A",
        "border": "#E5D6C8",
        "colorScheme": "light"
      },
      "typography": { "heading": "serif", "body": "sans" },
      "layout": {
        "identity": "terracotta-editorial",
        "hero": "asymmetric",
        "alignment": "left"
      }
    }'::jsonb,
    true
  ),
  (
    'Midnight Romance',
    'midnight-romance',
    'A dark luxury invitation with celestial gold accents and high-contrast typography.',
    '{
      "version": 1,
      "palette": {
        "background": "#0F1A2E",
        "surface": "#16243D",
        "foreground": "#F6EFE4",
        "muted": "#A8B4C8",
        "accent": "#D4B27F",
        "border": "#2A3A55",
        "colorScheme": "dark"
      },
      "typography": { "heading": "serif", "body": "sans" },
      "layout": {
        "identity": "midnight-celestial",
        "hero": "portrait",
        "alignment": "center"
      }
    }'::jsonb,
    true
  )
ON CONFLICT (slug) DO UPDATE
SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  configuration = EXCLUDED.configuration,
  is_active = true;

COMMIT;