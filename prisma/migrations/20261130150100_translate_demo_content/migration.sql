-- Data migration for the three demo projects and categories created by /api/seed.
-- Russian becomes the base text; EN/HE/KA go into "translations".
-- Each UPDATE only touches a row that still holds the untouched seed values,
-- so anything edited in the admin (or any other row) is left alone.

UPDATE "Category" SET
  "name" = 'Отель',
  "translations" = '{"en":{"name":"Hotel"},"he":{"name":"מלון"},"ka":{"name":"სასტუმრო"}}'::jsonb
WHERE "slug" = 'hotel' AND "name" = 'Hotel' AND "translations" IS NULL;

UPDATE "Category" SET
  "name" = 'Офис',
  "translations" = '{"en":{"name":"Office"},"he":{"name":"משרד"},"ka":{"name":"ოფისი"}}'::jsonb
WHERE "slug" = 'office' AND "name" = 'Office' AND "translations" IS NULL;

UPDATE "Category" SET
  "name" = 'Частный дом',
  "translations" = '{"en":{"name":"Private house"},"he":{"name":"בית פרטי"},"ka":{"name":"კერძო სახლი"}}'::jsonb
WHERE "slug" = 'private-house' AND "name" = 'Private House' AND "translations" IS NULL;

UPDATE "Project" SET
  "title" = 'Интерьер премиального отеля',
  "description" = 'Интерьер отеля премиум-класса: кинематографичный свет, натуральные материалы и спокойная композиция вне времени.',
  "translations" = '{
    "en":{"title":"Luxury Hotel Interior","description":"A premium hotel interior built around cinematic lighting, natural materials and a calm, timeless composition."},
    "he":{"title":"עיצוב פנים למלון יוקרה","description":"עיצוב פנים למלון פרימיום: תאורה קולנועית, חומרים טבעיים וקומפוזיציה שקטה ועל-זמנית."},
    "ka":{"title":"ლუქს სასტუმროს ინტერიერი","description":"პრემიუმ სასტუმროს ინტერიერი: კინემატოგრაფიული განათება, ბუნებრივი მასალები და მშვიდი, მარადიული კომპოზიცია."}
  }'::jsonb
WHERE "slug" = 'luxury-hotel' AND "title" = 'Luxury Hotel Interior'
  AND "description" = 'Luxury hospitality interior project.' AND "translations" IS NULL;

UPDATE "Project" SET
  "title" = 'Современное рабочее пространство',
  "description" = 'Минималистичный офис для концентрации и совместной работы: чистые линии, мягкий свет и продуманная эргономика.',
  "translations" = '{
    "en":{"title":"Modern Workspace","description":"A minimal office for focus and collaboration: clean lines, soft light and considered ergonomics."},
    "he":{"title":"מרחב עבודה מודרני","description":"משרד מינימליסטי לריכוז ולעבודה משותפת: קווים נקיים, אור רך וארגונומיה מחושבת."},
    "ka":{"title":"თანამედროვე სამუშაო სივრცე","description":"მინიმალისტური ოფისი კონცენტრაციისა და გუნდური მუშაობისთვის: სუფთა ხაზები, რბილი განათება და გააზრებული ერგონომიკა."}
  }'::jsonb
WHERE "slug" = 'modern-office' AND "title" = 'Modern Workspace'
  AND "description" = 'Minimal office workspace.' AND "translations" IS NULL;

UPDATE "Project" SET
  "title" = 'Частная вилла',
  "description" = 'Современная частная вилла в духе тёплого минимализма: натуральные фактуры, много света и простора.',
  "translations" = '{
    "en":{"title":"Private Villa","description":"A modern private villa in the spirit of warm minimalism: natural textures, plenty of light and space."},
    "he":{"title":"וילה פרטית","description":"וילה פרטית מודרנית ברוח מינימליזם חם: טקסטורות טבעיות, הרבה אור ומרחב."},
    "ka":{"title":"კერძო ვილა","description":"თანამედროვე კერძო ვილა თბილი მინიმალიზმის სულისკვეთებით: ბუნებრივი ფაქტურები, ბევრი სინათლე და სივრცე."}
  }'::jsonb
WHERE "slug" = 'private-villa' AND "title" = 'Private Villa'
  AND "description" = 'Modern private villa.' AND "translations" IS NULL;
