// 전역 상태·설정 (main.ts에서 분리, 동작 변경 없음)
// 의존 방향: state -> utils/data, main -> state/utils/data (순환 import 없음)
import { DAYS } from './data.js';
import { cacheGet } from './utils.js';

export type Plan = string[][];
export interface Lodging { name: string; lat: number; lng: number }
export interface BudgetItem { name: string; amount: number; date?: string }
export interface MyPos { lat: number; lng: number; accuracy: number }
export type ReviewTargetType = 'restaurant' | 'hotel' | 'place';
export interface ReviewStat { avg: number; count: number }

// ---- Supabase 자체 리뷰·회원 ----
export const SUPABASE_URL = 'https://gimkdvjkkergxojbnjcq.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_W-86CR3DNm7PppFGX4uang_QyJWFy-N';

export const state = {
  jpyRate: 0,
  lodging: null as Lodging | null,
  favRestaurants: [] as string[],
  favPlaces: [] as string[],
  souvenirMap: null as any,
  daySouvenir: [] as string[],
  foodMap: null as any,
  foodMarkers: [] as any[],
  transportMap: null as any,
  transportLine: null as any,
  transportMarkers: [] as any[],
  trainMarkers: [] as any[],
  trainTimer: null as any,
  activeCat: '전체',
  favHotels: [] as string[],
  activeHotelArea: '전체',
  activeHotelType: '전체 유형',
  hotelSearchText: '',
  hotelMap: null as any,
  hotelMarkers: [] as any[],
  sbClient: null as any,
  sbUser: null as any,
  authRestoring: true,
  reviewsReady: { restaurant: null, hotel: null, place: null } as Record<ReviewTargetType, boolean | null>,
  reviewStats: {
    restaurant: new Map<string, ReviewStat>(),
    hotel: new Map<string, ReviewStat>(),
    place: new Map<string, ReviewStat>(),
  } as Record<ReviewTargetType, Map<string, ReviewStat>>,
  currentReviewTarget: null as { type: ReviewTargetType; id: string; name: string } | null,
  activePlaceSort: 'default' as 'default' | 'rating' | 'reviews' | 'near_me',
  activeHotelSort: 'default' as 'default' | 'rating' | 'reviews',
  budgetSyncReady: null as boolean | null,
  budgetSyncNote: '',
  budgetEditIdx: null as number | null,
  budgetDateDefault: null as string | null, // 자동 채운 기본 날짜 (직접 고른 날짜와 구분)
  budgetSyncTimer: null as any,
  // 일정·북마크·내 숙소·체크리스트 계정 동기화 (public.user_data)
  checklist: [] as boolean[],
  customChecklist: (cacheGet<{ text: string; done: boolean }[]>('customChecklist') || []) as { text: string; done: boolean }[],
  userSyncReady: null as boolean | null,
  userSyncNote: '',
  userSyncTimer: null as any,
  userSyncLoading: false,
  userSyncDirty: false,
  userSyncUserId: null as string | null,
  userSyncPromise: null as Promise<void> | null,
  userSyncPushChain: null as Promise<void> | null,
  plan: Array.from({length: DAYS}, () => []) as Plan,
  searchText: '',
  map: null as any,
  markers: [] as any[],
  markerById: {} as Record<string, any>,
  foodMarkerByName: {} as Record<string, any>,
  ofmStylePromise: null as Promise<any> | null,
  myPos: null as MyPos | null,
  myWatchId: null as number | null,
  myFollowMap: null as any,
  myFollowing: false,
  myLocMaps: [] as any[],
  routeLines: [] as any[],
  railLayerGroups: { subway: [], jr: [], shinkansen: [], nishitetsu: [] } as Record<string, any[]>,
  railLayersOn: { subway: true, jr: true, shinkansen: true, nishitetsu: true } as Record<string, boolean>,
  subwayStationTouched: false,
  activeGenre: '전체',
  activeFoodSort: 'default' as 'default' | 'rating' | 'reviews' | 'near' | 'near_me',
  foodSortTouched: false,
  foodQuery: '',
  foodFavOnly: false,
  foodOpenOnly: false,
  foodValueOnly: false,
  lodgingMarkers: [] as any[],
  favSouvenirs: cacheGet<string[]>('favSouvenirs') || [] as string[],
  budgetItems: cacheGet<BudgetItem[]>('budgetItems') || [] as BudgetItem[],
  budgetCap: cacheGet<number>('budgetCap') || 0 as number,
  foodModalEscHandler: null as ((e: KeyboardEvent) => void) | null,
};
