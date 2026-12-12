import prisma from '../utils/prisma'

// Demo content for local development only. Public GET /api/seed is gone;
// this POST still requires an admin session and refuses to run in production.
export default defineEventHandler(async (event) => {
  if (process.env.NODE_ENV === 'production') {
    throw createError({ statusCode: 404, statusMessage: 'Not found' })
  }

  requireAdmin(event)

  const hotel = await prisma.category.create({
    data: {
      name: 'Отель',
      slug: 'hotel',
      translations: { en: { name: 'Hotel' }, he: { name: 'מלון' }, ka: { name: 'სასტუმრო' } },
    },
  })

  const office = await prisma.category.create({
    data: {
      name: 'Офис',
      slug: 'office',
      translations: { en: { name: 'Office' }, he: { name: 'משרד' }, ka: { name: 'ოფისი' } },
    },
  })

  const house = await prisma.category.create({
    data: {
      name: 'Частный дом',
      slug: 'private-house',
      translations: { en: { name: 'Private house' }, he: { name: 'בית פרטי' }, ka: { name: 'კერძო სახლი' } },
    },
  })

  await prisma.project.createMany({
    data: [
      {
        title: 'Интерьер премиального отеля',
        slug: 'luxury-hotel',
        description: 'Интерьер отеля премиум-класса: кинематографичный свет, натуральные материалы и спокойная композиция вне времени.',
        translations: {
          en: { title: 'Luxury Hotel Interior', description: 'A premium hotel interior built around cinematic lighting, natural materials and a calm, timeless composition.' },
          he: { title: 'עיצוב פנים למלון יוקרה', description: 'עיצוב פנים למלון פרימיום: תאורה קולנועית, חומרים טבעיים וקומפוזיציה שקטה ועל-זמנית.' },
          ka: { title: 'ლუქს სასტუმროს ინტერიერი', description: 'პრემიუმ სასტუმროს ინტერიერი: კინემატოგრაფიული განათება, ბუნებრივი მასალები და მშვიდი, მარადიული კომპოზიცია.' }
        },
        coverImage:
          'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=1200&auto=format&fit=crop',
        categoryId: hotel.id,
      },
      {
        title: 'Современное рабочее пространство',
        slug: 'modern-office',
        description: 'Минималистичный офис для концентрации и совместной работы: чистые линии, мягкий свет и продуманная эргономика.',
        translations: {
          en: { title: 'Modern Workspace', description: 'A minimal office for focus and collaboration: clean lines, soft light and considered ergonomics.' },
          he: { title: 'מרחב עבודה מודרני', description: 'משרד מינימליסטי לריכוז ולעבודה משותפת: קווים נקיים, אור רך וארגונומיה מחושבת.' },
          ka: { title: 'თანამედროვე სამუშაო სივრცე', description: 'მინიმალისტური ოფისი კონცენტრაციისა და გუნდური მუშაობისთვის: სუფთა ხაზები, რბილი განათება და გააზრებული ერგონომიკა.' }
        },
        coverImage:
          'https://images.unsplash.com/photo-1497366754035-f200968a6e72?q=80&w=1200&auto=format&fit=crop',
        categoryId: office.id,
      },
      {
        title: 'Частная вилла',
        slug: 'private-villa',
        description: 'Современная частная вилла в духе тёплого минимализма: натуральные фактуры, много света и простора.',
        translations: {
          en: { title: 'Private Villa', description: 'A modern private villa in the spirit of warm minimalism: natural textures, plenty of light and space.' },
          he: { title: 'וילה פרטית', description: 'וילה פרטית מודרנית ברוח מינימליזם חם: טקסטורות טבעיות, הרבה אור ומרחב.' },
          ka: { title: 'კერძო ვილა', description: 'თანამედროვე კერძო ვილა თბილი მინიმალიზმის სულისკვეთებით: ბუნებრივი ფაქტურები, ბევრი სინათლე და სივრცე.' }
        },
        coverImage:
          'https://images.unsplash.com/photo-1484154218962-a197022b5858?q=80&w=1200&auto=format&fit=crop',
        categoryId: house.id,
      },
    ],
  })

  return {
    success: true,
  }
})
