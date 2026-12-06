import type { Ad, AdReviewStatus, Booking, ScreeningResult } from '@/types/domain'

/**
 * One ad per paid booking, using fictional creatives in public/mock/ads. Review status follows the
 * booking. One scheduled booking also has a replacement in review, to show that the approved
 * version keeps its slots until the new one passes (PRD 5.4).
 */
const CREATIVE_BY_OWNER: Record<string, { file: string; name: string }> = {
  cmp_kola: { file: 'kola', name: 'kola-jollof-night' },
  cmp_lagoon: { file: 'lagoon', name: 'lagoon-first-week-free' },
  cmp_brightpath: { file: 'brightpath', name: 'brightpath-admissions' },
  usr_adaeze: { file: 'smallchops', name: 'ada-small-chops-trays' },
  usr_seun: { file: 'studio', name: 'frame9-portraits' },
  usr_halima: { file: 'fabrics', name: 'halima-fabrics-friday' },
}
const FALLBACK = { file: 'smallchops', name: 'party-trays' }

const PASSED: ScreeningResult = { score: 0.96, flags: [], outcome: 'passed', completedAt: null }
const NEEDS_REVIEW: ScreeningResult = {
  score: 0.74,
  flags: [{ category: 'text_legibility', severity: 'advisory', confidence: 0.61 }],
  outcome: 'needs_review',
  completedAt: null,
}
const FAILED: ScreeningResult = {
  score: 0.38,
  flags: [{ category: 'text_legibility', severity: 'blocking', confidence: 0.88 }],
  outcome: 'failed',
  completedAt: null,
}

function reviewFor(booking: Booking): [AdReviewStatus, ScreeningResult] {
  if (booking.status === 'awaiting_review') return ['awaiting_review', NEEDS_REVIEW]
  if (booking.status === 'rejected') return ['rejected', FAILED]
  return ['approved', PASSED]
}

export function seedAds(bookings: Booking[]): Ad[] {
  const ads: Ad[] = []
  let replacementAdded = false
  for (const booking of bookings) {
    if (!booking.currentAdId) continue
    const creative = CREATIVE_BY_OWNER[booking.ownerId] ?? FALLBACK
    const [reviewStatus, screening] = reviewFor(booking)
    const paidAt =
      booking.history.find((e) => e.status === 'awaiting_review')?.at ?? booking.createdAt
    const base: Omit<Ad, 'id' | 'version' | 'reviewStatus' | 'screening' | 'uploadedAt'> = {
      bookingId: booking.id,
      fileName: `${creative.name}-1920x640.png`,
      mediaType: 'image',
      mimeType: 'image/png',
      sizeBytes: 1_240_000 + (booking.total % 400_000),
      width: 1920,
      height: 640,
      durationSeconds: 15,
      previewUrl: `/mock/ads/${creative.file}.svg`,
    }
    ads.push({
      ...base,
      id: booking.currentAdId,
      version: 1,
      reviewStatus,
      screening: { ...screening, completedAt: paidAt },
      uploadedAt: booking.createdAt,
    })

    if (!replacementAdded && booking.status === 'scheduled') {
      replacementAdded = true
      ads.push({
        ...base,
        id: `${booking.currentAdId}_v2`,
        fileName: `${creative.name}-v2-1920x640.png`,
        version: 2,
        reviewStatus: 'awaiting_review',
        screening: { ...NEEDS_REVIEW, completedAt: booking.updatedAt },
        uploadedAt: booking.updatedAt,
      })
    }
  }
  return ads
}
