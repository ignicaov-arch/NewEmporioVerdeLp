export interface SyncReviewItem {
  reviewId?: string;
  authorName?: string;
  authorUri?: string;
  authorPhoto?: string;
  guideBadge?: string;
  rating: number;
  text: string;
  relativeTime?: string;
  publishTime: string;
}

export interface SlidingWindowResult {
  recentPool: SyncReviewItem[];
  fiveStarLatest: SyncReviewItem[];
}

export function selectLatestFiveStarWindow(
  incomingReviews?: SyncReviewItem[],
  existingPool?: SyncReviewItem[],
  options?: { fetchLimit?: number; displayLimit?: number }
): SlidingWindowResult;

export function verifyExactBusinessMatch(
  place?: {
    displayName?: { text?: string } | string;
    name?: string;
    title?: string;
    formattedAddress?: string;
    address?: string;
    websiteUri?: string;
    website?: string;
    nationalPhoneNumber?: string;
    internationalPhoneNumber?: string;
    phone?: string;
  },
  expected?: { domain?: string; phoneDigits?: string; city?: string; nameToken?: string }
): boolean;
