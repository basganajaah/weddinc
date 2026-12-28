INSERT INTO public.themes (
  name,
  slug,
  description,
  configuration,
  is_active
)
VALUES
  (
    'Modern Minimal',
    'modern-minimal',
    'A calm editorial invitation with generous whitespace and restrained details.',
    '{
      "version": 1,
      "palette": {
        "background": "#F7F7F5",
        "surface": "#FFFFFF",
        "foreground": "#24231F",
        "muted": "#69675F",
        "accent": "#8A674E",
        "border": "#E6E4DF",
        "colorScheme": "light"
      },
      "typography": {
        "heading": "sans",
        "body": "sans"
      },
      "layout": {
        "identity": "editorial-minimal",
        "hero": "split",
        "alignment": "left"
      }
    }'::jsonb,
    true
  ),
  (
    'Classic Elegance',
    'classic-elegance',
    'A formal, centered invitation with timeless typography and warm accents.',
    '{
      "version": 1,
      "palette": {
        "background": "#FBF8F3",
        "surface": "#FFFDF9",
        "foreground": "#342D28",
        "muted": "#766B61",
        "accent": "#8A5C55",
        "border": "#E8DED2",
        "colorScheme": "light"
      },
      "typography": {
        "heading": "serif",
        "body": "serif"
      },
      "layout": {
        "identity": "classic-elegance",
        "hero": "portrait",
        "alignment": "center"
      }
    }'::jsonb,
    true
  ),
  (
    'Botanical Romance',
    'botanical-romance',
    'A soft, nature-inspired invitation with an organic, romantic composition.',
    '{
      "version": 1,
      "palette": {
        "background": "#F3F6F0",
        "surface": "#FBFCF8",
        "foreground": "#2E3D32",
        "muted": "#667366",
        "accent": "#A46B74",
        "border": "#D8E0D4",
        "colorScheme": "light"
      },
      "typography": {
        "heading": "serif",
        "body": "sans"
      },
      "layout": {
        "identity": "botanical-romance",
        "hero": "asymmetric",
        "alignment": "center"
      }
    }'::jsonb,
    true
  ),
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
  ),
  (
    'Watercolor Voyage',
    'watercolor-voyage',
    'An immersive, watercolor stationery invitation arranged as a guided scene experience.',
    '{
      "version": 1
    }'::jsonb,
    false
  )
ON CONFLICT (slug) DO NOTHING;
