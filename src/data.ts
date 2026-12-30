// 후쿠오카 트립 — 정적 데이터
// 장소·식당·기념품 등을 추가/수정할 때는 이 파일만 고치면 돼요.
// 로직은 main.ts에 있어요.

export interface Place {
  id: string;
  name: string;
  cat: string;
  area: string;
  mins: number;
  cost: number;
  desc: string;
  query: string;
  lat: number;
  lng: number;
}

export type PlaceTuple = [string, string, string, string, number, number, string, string, number, number];

export const PLACES: Place[] = ([

  // id, 이름, 분류, 권역, 소요시간(분), 예산(엔, 1인), 설명, 지도검색어
  ['dazaifu','다자이후 텐만구','관광','근교',180,1500,'학문의 신을 모신 신사. 참배길 우메가에모치와 스타벅스 다자이후점이 유명해요.','太宰府天満宮',33.521,130.535],
  ['ohori','오호리 공원','관광','서쪽',90,0,'호수를 둘러싼 산책 공원. 후쿠오카 성터·미술관과 함께 돌기 좋아요.','大濠公園',33.586,130.379],
  ['fukuoka-tower','후쿠오카 타워 & 모모치 해변','관광','서쪽',120,800,'234m 타워 전망대와 인공 해변. 해 질 무렵이 가장 예뻐요.','福岡タワー',33.593,130.352],
  ['canal-city','캐널시티 하카타','쇼핑','하카타',120,0,'운하가 흐르는 복합몰. 분수 쇼와 라멘 스타디움이 있어요.','キャナルシティ博多',33.589,130.411],
  ['kushida','구시다 신사 & 하카타 마치야','관광','하카타',60,200,'하카타 기온 야마카사 축제의 중심 신사. 옛 거리 전시관과 붙어 있어요.','櫛田神社',33.593,130.41],
  ['tenjin-underground','텐진 지하상가','쇼핑','텐진',90,0,'150개 이상 점포가 이어진 지하 거리. 비 오는 날 쇼핑 코스로 좋아요.','天神地下街',33.59,130.399],
  ['daimyo','다이묘 거리 카페·빈티지','카페','텐진',90,1500,'개성 있는 카페와 빈티지숍이 모인 골목. 텐진에서 걸어서 이동해요.','大名 福岡 カフェ',33.588,130.395],
  ['hakata-station','하카타역 & 아뮤플라자','쇼핑','하카타',90,0,'기념품·디저트·식당이 모인 역 빌딩. 옥상 정원 츠바메노모리도 있어요.','博多駅 アミュプラザ',33.59,130.42],
  ['marine-world','마린월드 우미노나카미치','관광','동쪽',240,2500,'규슈 최대급 수족관. 돌고래 쇼와 해변 공원을 함께 즐겨요.','マリンワールド海の中道',33.663,130.363],
  ['nanzoin','난조인 와불상','관광','근교',180,1000,'세계 최대급 청동 와불. 하카타역에서 JR로 약 25분, 산속 사찰 산책 코스예요.','南蔵院',33.632,130.568],
  ['yufuin','유후인 당일치기','근교','근교',480,12000,'온천 마을과 긴린코 호수. 특급 유후인노모리 또는 고속버스로 이동해요.','由布院',33.266,131.36],
  ['beppu','벳푸 지옥온천 순례','근교','근교',480,11000,'색색의 온천 지옥을 도는 코스. 유후인과 묶는 일정도 가능해요.','別府 地獄めぐり',33.284,131.491],
  ['itoshima','이토시마 해안 드라이브','근교','서쪽',360,6000,'카페와 해변이 이어지는 반도. 렌터카나 버스+자전거 조합이 좋아요.','糸島',33.556,130.195],
  ['paypay-dome','페이페이돔 & 보스 이조','관광','서쪽',180,3000,'야구장 투어와 체험 시설. 후쿠오카 타워와 같은 권역이라 묶기 좋아요.','みずほPayPayドーム',33.595,130.362],
  ['kego-park','케고공원 & 텐진 산책','관광','텐진',45,0,'텐진 중심의 작은 공원. 쇼핑 사이 쉬어가기 좋아요.','警固公園',33.588,130.398],
  ['dessert','하카타 디저트 (아마오우 딸기)','카페','하카타',45,1500,'후쿠오카 특산 아마오우 딸기 디저트. 겨울~봄 시즌이 제철이에요.','あまおう スイーツ 博多',33.591,130.419],
  ['akama','아카마 신궁 (시모노세키)','관광','시모노세키',45,0,'붉은 용궁 같은 문이 인상적인 신사. 가라토 시장과 붙어 있어요.','赤間神宮',33.959,130.949],
  ['kanmon-tunnel','칸몬 해저터널 도보 횡단','관광','시모노세키',60,0,'바다 밑을 걸어서 규슈(모지)까지 건너는 터널. 중간에 현 경계 표시가 있어요.','関門トンネル人道',33.961,130.957],
  ['mojiko','모지코 레트로 (기타큐슈)','관광','시모노세키',150,2000,'레트로 항구 마을. 야키카레와 바나나 디저트, 전망대가 유명해요.','門司港レトロ',33.944,130.962],
  ['shimonoseki-ferry','부관훼리 부산↔시모노세키','근교','시모노세키',720,90000,'밤 배로 이동하는 국제 페리. 연말연시 등 휴항 기간이 있으니 운항 일정을 확인하세요.','下関港 国際ターミナル',33.953,130.925],
  ['kumamoto-castle','구마모토 성','관광','구마모토',120,800,'일본 3대 명성 중 하나. 지진 복원 후 천수각 내부 전시가 새로워졌어요.','熊本城',32.806,130.706],
  ['suizenji','스이젠지 조주엔','관광','구마모토',60,400,'후지산 축소 조경을 담은 일본 정원. 말차와 함께 쉬기 좋아요.','水前寺成趣園',32.791,130.734],
  ['aso','아소산 나카다케 화구','근교','구마모토',360,6000,'세계 최대급 칼데라와 활화산 화구. 가스 규제 시 접근이 제한돼요.','阿蘇中岳火口',32.884,131.104],
  ['kurokawa','구로카와 온천','근교','구마모토',480,15000,'노천탕 순례로 유명한 온천 마을. 입탕 수건 패스가 있어요.','黒川温泉',33.078,131.144],
  ['shimotori','시모토리·가미토리 상점가','쇼핑','구마모토',90,0,'구마모토 중심 아케이드 상점가. 맛집과 기념품이 모여 있어요.','下通商店街 熊本',32.803,130.708],
  ['yanagawa-onsen','야나가와 온천','온천','근교',240,2000,'뱃놀이 마을 야나가와의 온천. 당일치기 가능.','柳川温泉',33.159,130.405],
  ['harazuru','하라즈루 온천','온천','근교',300,3000,'지쿠고강변 온천 마을. 미인탕으로 유명.','原鶴温泉',33.360,130.680],
  ['beppu-onsen','벳푸 온천','온천','근교',480,5000,'일본 최대 온천 도시. 지옥 순례와 모래찜질. 후쿠오카에서 특급 약 2시간.','別府温泉',33.280,131.500],
  ['yufuin-onsen','유후인 온천','온천','근교',420,5000,'긴린코 호수와 온천 거리. 후쿠오카에서 버스 약 2시간.','由布院温泉',33.264,131.355],
  ['namihana','나미하나노유 온천','온천','서쪽',120,1500,'후쿠오카 시내에서 가까운 천연 온천.','波葉の湯',33.607,130.393],

] as PlaceTuple[]).map(([id,name,cat,area,mins,cost,desc,query,lat,lng]): Place => ({id,name,cat,area,mins,cost,desc,query,lat,lng}));

// 장소 실제 사진 (위키미디어·공식 사이트 등 공개 이미지 핫링크, 실패 시 폴백)
export const PLACE_IMAGES: Record<string, string> = {
  'dazaifu': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/20100719_Dazaifu_Tenmangu_Shrine_3328.jpg/960px-20100719_Dazaifu_Tenmangu_Shrine_3328.jpg',
  'ohori': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/%E5%A4%A7%E6%BF%A0%E5%85%AC%E5%9C%92_%283359545709%29.jpg/960px-%E5%A4%A7%E6%BF%A0%E5%85%AC%E5%9C%92_%283359545709%29.jpg',
  'fukuoka-tower': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Fukuoka_Tower_2010-01-18.jpg/960px-Fukuoka_Tower_2010-01-18.jpg',
  'canal-city': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/Canal_City_HAKATA_%2C_%E3%82%AD%E3%83%A3%E3%83%8A%E3%83%AB%E3%82%B7%E3%83%86%E3%82%A3%E5%8D%9A%E5%A4%9A_-_panoramio.jpg/960px-Canal_City_HAKATA_%2C_%E3%82%AD%E3%83%A3%E3%83%8A%E3%83%AB%E3%82%B7%E3%83%86%E3%82%A3%E5%8D%9A%E5%A4%9A_-_panoramio.jpg',
  'kushida': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Kushidajinjafukuoka01.jpg/960px-Kushidajinjafukuoka01.jpg',
  'tenjin-underground': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Tenjin-underground-mall.jpg/960px-Tenjin-underground-mall.jpg',
  'daimyo': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Daimyoumachi01.jpg/960px-Daimyoumachi01.jpg',
  'hakata-station': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/JR_Hakata_City_2011_Jan.jpg/960px-JR_Hakata_City_2011_Jan.jpg',
  'marine-world': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Marine_World_Uminonakamichi_2.JPG/960px-Marine_World_Uminonakamichi_2.JPG',
  'nanzoin': 'https://nanzoin.net/wp-content/themes/biz-ot-001/images/top/top.png',
  'yufuin': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/Yufuin_Onsen_-Mus%C5%8Den_02.jpg/960px-Yufuin_Onsen_-Mus%C5%8Den_02.jpg',
  'beppu': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Beppu_Chinoike-jigoku03n3200.jpg/960px-Beppu_Chinoike-jigoku03n3200.jpg',
  'itoshima': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Sakurai_Futamigaura.jpg/960px-Sakurai_Futamigaura.jpg',
  'paypay-dome': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/Mizuho_PayPay_dome_Fukuoka_2025.jpg/960px-Mizuho_PayPay_dome_Fukuoka_2025.jpg',
  'kego-park': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/Fukuoka_Kego_Park_2013.jpg/960px-Fukuoka_Kego_Park_2013.jpg',
  'dessert': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Sembikiya_The_Amaou_%28Ama-oh%29_Strawberry_%284291003170%29.jpg/960px-Sembikiya_The_Amaou_%28Ama-oh%29_Strawberry_%284291003170%29.jpg',
  'akama': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/Akama_jingu.JPG/960px-Akama_jingu.JPG',
  'mojiko': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/140721_Mojiko_Retro_Kitakyushu_Japan01s3.jpg/960px-140721_Mojiko_Retro_Kitakyushu_Japan01s3.jpg',
  'shimonoseki-ferry': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/22/Hamayuu_in_Port_of_Shimonoseki.jpg/960px-Hamayuu_in_Port_of_Shimonoseki.jpg',
  'kumamoto-castle': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Kumamoto_Castle_Keep_Tower_20221022-3.jpg/960px-Kumamoto_Castle_Keep_Tower_20221022-3.jpg',
  'suizenji': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/Kumamoto_Suizenji-jojuen01n4272.jpg/960px-Kumamoto_Suizenji-jojuen01n4272.jpg',
  'aso': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/20140516%E9%98%BF%E8%98%87%E5%B1%B1%E5%BA%83%E5%9F%9F.jpg/960px-20140516%E9%98%BF%E8%98%87%E5%B1%B1%E5%BA%83%E5%9F%9F.jpg',
  'kurokawa': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Kurokawa_Onsen_-%E6%B8%A9%E6%B3%89%E8%A1%97.jpg/960px-Kurokawa_Onsen_-%E6%B8%A9%E6%B3%89%E8%A1%97.jpg',
  'shimotori': 'https://upload.wikimedia.org/wikipedia/commons/3/39/Shimotori_shop_street_Shintengai_1.jpg',
  'yanagawa-onsen': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Yanagawa-kawakudari.jpg/960px-Yanagawa-kawakudari.jpg',
  'harazuru': 'https://upload.wikimedia.org/wikipedia/commons/4/4a/Harazuru_Onsen.JPG',
  'beppu-onsen': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Beppu_Chinoike-jigoku03n3200.jpg/960px-Beppu_Chinoike-jigoku03n3200.jpg',
  'yufuin-onsen': 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f5/Yufuin_Onsen_-Mus%C5%8Den_02.jpg/960px-Yufuin_Onsen_-Mus%C5%8Den_02.jpg',
};


export const DAY_COLORS = ['#6366f1', '#38bdf8', '#34d399', '#fbbf24', '#f472b6', '#a78bfa', '#fb923c'];

export const RATINGS_WORKER = 'https://fukuoka-ratings.silverogic.workers.dev';

export const CATS = ['전체','관광','카페','쇼핑','근교','온천'];

export const DAYS = 3; // 기본 폼 2박 3일
export const MAX_DAYS = 7;

export const WMO: Record<number, string> = {0:'맑음',1:'대체로 맑음',2:'부분적으로 흐림',3:'흐림',45:'안개',48:'안개',51:'이슬비',53:'이슬비',55:'이슬비',61:'약한 비',63:'비',65:'강한 비',71:'약한 눈',73:'눈',75:'강한 눈',80:'소나기',81:'소나기',82:'강한 소나기',95:'뇌우'};
export const WMO_ICON: Record<number, string> = {0:'☀️',1:'🌤️',2:'⛅',3:'☁️',45:'🌫️',48:'🌫️',51:'🌦️',53:'🌦️',55:'🌦️',61:'🌧️',63:'🌧️',65:'🌧️',71:'🌨️',73:'🌨️',75:'🌨️',80:'🌦️',81:'🌧️',82:'⛈️',95:'⛈️'};
export interface Spot { name: string; lat: number; lng: number; query: string }
export const STATIONS: Spot[] = [
  { name: '후쿠오카공항', lat: 33.5973, lng: 130.4482, query: '福岡空港' },
  { name: '하카타역', lat: 33.5902, lng: 130.4207, query: '博多駅' },
  { name: '텐진역', lat: 33.5913, lng: 130.3990, query: '天神駅 福岡' },
  { name: '나카스카와바타역', lat: 33.5947, lng: 130.4063, query: '中洲川端駅' },
  { name: '다자이후역', lat: 33.518, lng: 130.534, query: '太宰府駅' },
  { name: '니시테츠후쓰카이치역', lat: 33.497, lng: 130.515, query: '西鉄二日市駅' },
  { name: '요시즈카역', lat: 33.606, lng: 130.435, query: '吉塚駅' },
  { name: '가시이역', lat: 33.659, lng: 130.443, query: '香椎駅' },
  { name: '아카마역', lat: 33.805, lng: 130.571, query: '赤間駅' },
  { name: '오리오역', lat: 33.865, lng: 130.706, query: '折尾駅' },
  { name: '구로사키역', lat: 33.865, lng: 130.766, query: '黒崎駅' },
  { name: '고쿠라역', lat: 33.887, lng: 130.883, query: '小倉駅' },
  { name: '모지역', lat: 33.920, lng: 130.959, query: '門司駅' },
  { name: '모지코역', lat: 33.944, lng: 130.963, query: '門司港駅' },
  { name: '시모노세키역', lat: 33.950, lng: 130.921, query: '下関駅' },
  { name: '신시모노세키역', lat: 34.002, lng: 130.949, query: '新下関駅' },
  { name: '유후인역', lat: 33.262, lng: 131.355, query: '由布院駅' },
  { name: '벳푸역', lat: 33.280, lng: 131.501, query: '別府駅' },
  { name: '구마모토역', lat: 32.790, lng: 130.689, query: '熊本駅' },
];

export interface RouteInfo { line: string; mins: number; fare: number; steps: string }
export const ROUTES: Record<string, RouteInfo> = {
  '후쿠오카공항|하카타역': { line: '지하철 공항선', mins: 5, fare: 260, steps: '국제선 터미널에서 무료 셔틀로 국내선 터미널 이동 → 지하철 공항선 탑승 → 하카타역 하차. IC카드·신용카드 터치 가능.' },
  '하카타역|텐진역': { line: '지하철 공항선', mins: 5, fare: 210, steps: '하카타역에서 메이노하마 방면 공항선 탑승 → 텐진역 하차 (기온·나카스카와바타 경유).' },
  '하카타역|나카스카와바타역': { line: '지하철 공항선', mins: 3, fare: 210, steps: '하카타역에서 공항선 탑승 → 나카스카와바타역 하차. 캐널시티·구시다 신사는 도보권.' },
  '텐진역|다자이후역': { line: '니시테츠 전철', mins: 40, fare: 420, steps: '니시테츠후쿠오카(텐진)역에서 오무타선 탑승 → 니시테츠후쓰카이치역에서 다자이후선 환승 → 다자이후역 하차.' },
  '하카타역|다자이후역': { line: '지하철+니시테츠', mins: 50, fare: 630, steps: '하카타역에서 지하철로 텐진 이동 → 니시테츠후쿠오카(텐진)역에서 오무타선 탑승 → 니시테츠후쓰카이치역 환승 → 다자이후역.' },
  '하카타역|고쿠라역': { line: '신칸센 / 특급 소닉', mins: 15, fare: 2160, steps: '신칸센 자유석 약 15분. 특급 소닉은 약 45분, 요금은 더 저렴해요. 시모노세키·모지코 방면 환승 거점.' },
  '고쿠라역|모지코역': { line: 'JR 가고시마 본선', mins: 13, fare: 280, steps: '고쿠라역에서 JR 가고시마 본선 모지코행 탑승 → 종점 모지코역 하차.' },
  '모지코역|시모노세키역': { line: '칸몬 연락선 / JR', mins: 20, fare: 400, steps: '모지코항에서 칸몬 연락선(페리) 약 5분으로 가라토항 이동이 가장 빨라요. JR로는 고쿠라 환승 후 시모노세키역.' },
  '하카타역|시모노세키역': { line: '신칸센+JR (가장 빠름)', mins: 40, fare: 2600, steps: '하카타역에서 신칸센으로 고쿠라 이동(약 15분) → JR 산요 본선 환승 → 시모노세키역. 가라토 시장은 역에서 버스 약 10분.\n대안 1) 특급 소닉+JR: 하카타→고쿠라 약 45분, 총 약 1시간 10분, 요금 저렴.\n대안 2) 고속버스: 하카타 버스터미널→시모노세키 약 1시간 40분, 환승 없음.\n대안 3) 모지코 경유: 하카타→고쿠라→모지코(JR) 후 칸몬 연락선으로 가라토항, 관광 겸용.' },
  '하카타역|모지코역': { line: '신칸센+JR / JR 쾌속', mins: 35, fare: 3080, steps: '신칸센으로 고쿠라 이동(약 15분) 후 JR 가고시마 본선 환승 → 종점 모지코역. JR 쾌속 직행은 약 1시간 20분, 요금은 더 저렴해요. 요금·시간은 대략치예요.' },
  '하카타역|신시모노세키역': { line: '산요 신칸센', mins: 26, fare: 3280, steps: '하카타역에서 산요 신칸센 고다마 탑승 → 신시모노세키역 직행 약 26분. 아카마 신궁은 역에서 산덴 버스 11A로 약 20분. 요금·시간은 대략치예요.' },
  '모지코역|신시모노세키역': { line: 'JR (고쿠라·시모노세키 환승)', mins: 45, fare: 570, steps: '모지코역에서 JR로 고쿠라 또는 시모노세키 환승 → 신시모노세키역. 칸몬 연락선으로 가라토항 이동 후 버스도 가능해요. 요금·시간은 대략치예요.' },
  '하카타역|유후인역': { line: 'JR 특급 유후인노모리', mins: 135, fare: 5690, steps: '하카타역에서 특급 유후인노모리(전석 지정석) 탑승 → 유후인역. 성수기에는 JR 큐슈 온라인 예약 필수.' },
  '하카타역|벳푸역': { line: 'JR 특급 소닉', mins: 120, fare: 6380, steps: '하카타역에서 특급 소닉 탑승 → 벳푸역. 지옥온천 순례는 역 앞 버스 이용.' },
  '하카타역|구마모토역': { line: '신칸센 사쿠라·미즈호', mins: 40, fare: 5210, steps: '하카타역에서 규슈 신칸센 탑승 → 구마모토역. 구마모토성은 역에서 노면전차 약 15분.' },
  '구마모토역|벳푸역': { line: 'JR+버스 / 횡단 버스', mins: 240, fare: 4000, steps: '아소 경유 횡단 버스가 편리해요. JR은 오이타 환승이라 시간이 길어요.' },
  '유후인역|벳푸역': { line: '버스 / JR', mins: 60, fare: 1100, steps: '유후인에서 벳푸행 버스 약 1시간이 편리해요. JR은 오이타 환승이라 시간이 더 걸려요.' },
};

// ---- 체크리스트 ----
export const CHECK_ITEMS = ['여권', 'Visit Japan Web QR 캡처', 'eSIM 설치·활성화', '항공권 온라인 체크인', '호텔 예약 확인서', '여행자 보험', '보조배터리·충전기', '엔화 현금 (야타이·소규모 식당용)', 'IC카드 또는 교통카드', '상비약', '우산·방풍 겉옷'];
// ---- 일본어 한마디 ----
export const PHRASES: [string, string, string][] = [
  ['주문할게요', '注文をお願いします', '추-몬오 오네가이시마스'],
  ['이걸로 주세요', 'これをください', '코레오 쿠다사이'],
  ['계산해주세요', 'お会計をお願いします', '오카이케-오 오네가이시마스'],
  ['카드 돼요?', 'カードは使えますか', '카-도와 츠카에마스카'],
  ['화장실 어디예요?', 'トイレはどこですか', '토이레와 도코데스카'],
  ['여기 어떻게 가요?', 'ここへはどう行きますか', '코코에와 도- 이키마스카'],
  ['예약했어요', '予約しています', '요야쿠 시테이마스'],
  ['두 명이에요', '2人です', '후타리데스'],
  ['감사합니다', 'ありがとうございます', '아리가토- 고자이마스'],
  ['죄송합니다 / 실례합니다', 'すみません', '스미마센'],
  ['맵지 않게 해주세요', '辛くしないでください', '카라쿠 시나이데 쿠다사이'],
  ['추천 메뉴 뭐예요?', 'おすすめは何ですか', '오스스메와 난데스카'],
  ['포장해주세요', '持ち帰りでお願いします', '모치카에리데 오네가이시마스'],
  ['물 주세요', 'お水をください', '오미즈오 쿠다사이'],
  ['와이파이 비밀번호 알려주세요', 'Wi-Fiのパスワードを教えてください', '와이파이노 파스와-도오 오시에테 쿠다사이'],
  ['사진 찍어주세요', '写真を撮ってください', '샤신오 톳테 쿠다사이'],
  ['역이 어디예요?', '駅はどこですか', '에키와 도코데스카'],
  ['얼마예요?', 'いくらですか', '이쿠라데스카'],
  ['면세 돼요?', '免税できますか', '멘제- 데키마스카'],
  ['봉투 주세요', '袋をください', '후쿠로오 쿠다사이'],
  ['도와주세요', '助けてください', '타스케테 쿠다사이'],
  ['천천히 말해주세요', 'ゆっくり話してください', '윳쿠리 하나시테 쿠다사이'],
];

// ---- 맛집 탭 ----
export interface Restaurant {
  name: string; genre: string; area: string; price: string; hours: string;
  desc: string; query: string; wait?: string;
  coords?: [number, number];            // 지도 핀·숙소 거리
  image?: string;                       // 가게 실제 사진 (없으면 장르 대표 이미지)
  menuImage?: string;                   // 대표 메뉴 실제 사진
  menu?: [string, string][];            // [메뉴, 가격]
}
export const RESTAURANTS: Restaurant[] = [
  { name: '이치란 본점', genre: '라멘', area: '나카스', price: '¥1,000~1,500', hours: '24시간', desc: '돈코츠 라멘 대표. 맛 집중 카운터가 특징.', query: '一蘭 本社総本店', wait: '주말 점심 30분~1시간', coords: [33.594, 130.404], image: 'https://cdn.japan-travel-note.com/images/00280/01.jpg', menu: [['돈코츠 라멘', '¥980'], ['추가 면 (카에다마)', '¥210'], ['반숙 계란', '¥140'], ['차슈 추가', '¥260'], ['김 2장', '¥140']] },
  { name: '신신 라멘 하카타역점', genre: '라멘', area: '하카타', price: '¥900~1,300', hours: '11:00~24:00', desc: '현지인이 꼽는 하카타 라멘. 교자도 인기.', query: '博多らーめん ShinShin 博多駅', wait: '점심 15~30분', coords: [33.59, 130.42], image: 'https://ramenblog.info/wp-content/uploads/2022/05/bb366cad8e9a7ea11832160f3daa4795-18.jpg', menu: [['하카타 신신 라멘', '¥820'], ['교자 8개', '¥590'], ['볶음밥', '¥750'], ['명란 볶음밥', '¥850'], ['생맥주', '¥550']] },
  { name: '잇푸도 다이묘 본점', genre: '라멘', area: '텐진', price: '¥900~1,400', hours: '11:00~23:00', desc: '시로마루·아카마루 두 가지 돈코츠.', query: '一風堂 大名本店', coords: [33.588, 130.395], image: 'https://prod-staynavi-direct-image.s3.amazonaws.com/ct/gi/ChIJp4jr2YWRQTURlukDn-hRPMc/ChIJp4jr2YWRQTURlukDn-hRPMc_05.jpg', menu: [['시로마루 모토아지', '¥850'], ['아카마루 신아지', '¥900'], ['교자 5개', '¥450'], ['차슈 덮밥', '¥550']] },
  { name: '모츠나베 오오야마', genre: '전골', area: '하카타', price: '¥3,000~4,500', hours: '17:00~23:00', desc: '곱창 전골 된장 맛이 대표. 예약 권장.', query: 'もつ鍋おおやま', wait: '저녁 예약 권장', coords: [33.59, 130.421], image: 'https://tblg.k-img.com/restaurant/images/Rvw/106473/320x320_square_106473582.jpg', menu: [['모츠나베 된장 (1인)', '¥1,680'], ['말고기 사시미', '¥1,480'], ['마무리 짬뽕면', '¥330'], ['우엉 튀김', '¥580'], ['생맥주', '¥600']] },
  { name: '모츠나베 야마나카', genre: '전골', area: '하카타', price: '¥3,500~5,000', hours: '17:00~23:00', desc: '현지인 단골 모츠나베 전문점.', query: 'もつ鍋 やま中', coords: [33.585, 130.418], image: 'https://www.crossroadfukuoka.jp/storage/special_feature_paragraphs/9389/responsive_images/WVO3yBdYuRrr2EWjilrAdDxWo29YYbf0UdYYvzo9__1714_1143.jpg', menu: [['모츠나베 간장 (1인)', '¥1,760'], ['명란 계란말이', '¥780'], ['곱창 추가', '¥1,200'], ['짬뽕면', '¥350']] },
  { name: '미즈타키 하나미도리', genre: '전골', area: '하카타', price: '¥3,500~5,000', hours: '11:00~23:00', desc: '닭 육수 전골 코스. 담백한 국물.', query: '水炊き 華味鳥', coords: [33.592, 130.418], image: 'https://ubusunasanami.com/wp-content/uploads/2025/05/%E6%B0%B4%E7%82%8A%E3%81%8D_01-1024x683.jpg', menu: [['미즈타키 코스', '¥3,850'], ['닭 가라아게', '¥880'], ['닭죽 마무리', '¥550'], ['명란 계란말이', '¥780']] },
  { name: '효탄스시', genre: '스시', area: '텐진', price: '¥2,500~4,000', hours: '11:00~22:00', desc: '가성비 좋은 스시. 오픈 전 줄 주의.', query: 'ひょうたん寿司 天神', wait: '오픈 직후 추천', coords: [33.59, 130.398], image: 'https://tenjinsite.jp/img_common/fukae/hyotan/01.jpg', menu: [['모듬 스시', '¥2,200'], ['연어 3종', '¥660'], ['성게 군함', '¥880'], ['장어 초밥', '¥770'], ['된장국', '¥330']] },
  { name: '스시 사카바 사시스', genre: '스시', area: '텐진', price: '¥2,000~3,500', hours: '11:00~23:00', desc: '스시와 술을 가볍게 즐기는 이자카야형.', query: 'すし酒場 さしす 天神', coords: [33.589, 130.399], image: 'https://arne.media/uploads/2022/01/sashisu.jpg', menu: [['참치 3종', '¥990'], ['새우 7종', '¥1,290'], ['연어알 군함', '¥880'], ['하이볼', '¥550']] },
  { name: '우나기 요시즈카', genre: '장어', area: '나카스', price: '¥3,500~6,000', hours: '11:00~21:00', desc: '1873년 창업 장어덮밥 명가.', query: '吉塚うなぎ屋', wait: '주말 웨이팅 길어요', coords: [33.593, 130.405], image: 'https://stat.ameba.jp/user_images/20210626/09/922taro/ab/a1/j/o1078144014963062227.jpg?caw=800', menu: [['장어덮밥 (우나쥬)', '¥4,400'], ['장어 계란말이', '¥1,100'], ['장어 간 구이', '¥880'], ['우나기 오차즈케', '¥3,300']] },
  { name: '텐푸라 히라오', genre: '튀김', area: '텐진', price: '¥1,000~1,800', hours: '11:00~21:00', desc: '갓 튀긴 텐푸라를 하나씩 내주는 스타일.', query: '天麩羅処ひらお', coords: [33.587, 130.397], image: 'https://1goten.jp/wp-content/uploads/DSC02824.jpg', menu: [['텐푸라 정식', '¥1,050'], ['새우 텐푸라 추가', '¥260'], ['오징어 텐푸라', '¥220'], ['명란 튀김', '¥330']] },
  { name: '야키니쿠 바쿠로 하카타점', genre: '고기', area: '하카타', price: '¥5,000~8,000', hours: '17:00~23:00', desc: '규슈 와규 야키니쿠. 예약 권장.', query: '焼肉 バクロ 博多', coords: [33.591, 130.416], image: 'https://rimage.gnst.jp/rest/img/fsgv5ke80000/s_0n5q.jpg?t=1785818905' },
  { name: '나카스 야타이', genre: '야타이', area: '나카스', price: '¥2,500~4,000', hours: '18:00~심야', desc: '강변 포장마차. 라멘·꼬치·교자.', query: '中洲屋台', wait: '금·토 밤 혼잡', coords: [33.594, 130.406], image: 'https://tabihime.com/media/2026/07/nakasu-yatai-960x640.webp', menu: [['라멘', '¥800'], ['꼬치 모듬', '¥1,200'], ['교자', '¥600'], ['오뎅 모듬', '¥900'], ['명란 구이', '¥800']] },
  { name: '멘타이쥬', genre: '명란', area: '나카스', price: '¥2,000~3,000', hours: '7:00~22:30', desc: '명란젓 덮밥과 츠케멘 세트.', query: '元祖博多めんたい重', coords: [33.595, 130.403], image: 'https://img.tabiiro.jp/plans.tabiiro.jp/plans/images/spots/1648610130-53.spot_01_021548829534%402x.jpg', menu: [['명란 덮밥 세트', '¥2,618'], ['명란 츠케멘', '¥1,980'], ['명란 푸딩', '¥550'], ['명란 스프', '¥660']] },
  { name: '카페 델 솔', genre: '카페', area: '텐진', price: '¥1,000~1,800', hours: '10:00~19:00', desc: '라테아트와 팬케이크로 유명한 카페.', query: 'カフェ デル ソル 福岡', coords: [33.588, 130.396], image: 'https://www.nishitetsu.jp/nishitetsu_news/wp-content/uploads/2026/02/2_sol.jpg', menu: [['팬케이크', '¥1,320'], ['카페라테', '¥660'], ['티라미수', '¥770'], ['아이스 라테', '¥715']] },
  { name: 'REC 커피', genre: '카페', area: '텐진', price: '¥600~1,200', hours: '10:00~22:00', desc: '후쿠오카 대표 스페셜티 커피.', query: 'REC COFFEE 天神', coords: [33.59, 130.4], image: 'https://rec-coffee.com/cdn/shop/files/DSC05014_7620e4c6-2bfa-4f0e-b2ba-cd1c0a0113cd.jpg', menu: [['핸드드립 커피', '¥660'], ['카페라테', '¥605'], ['치즈케이크', '¥605'], ['아이스 아메리카노', '¥550']] },
  { name: '하카타 잇소우', genre: '라멘', area: '하카타', price: '¥900~1,300', hours: '11:00~24:00', desc: '진한 돈코츠 거품 국물이 특징.', query: '博多一双 博多駅東本店', wait: '점심 웨이팅 20~40분', coords: [33.589, 130.423], image: 'https://umaga.net/wp-content/uploads/2022/02/210716_04-15-e1644287276259-1200x904.jpg', menu: [['돈코츠 라멘', '¥900'], ['차슈멘', '¥1,150'], ['교자 5개', '¥450']] },
  { name: '멘야 카네토라', genre: '라멘', area: '텐진', price: '¥1,000~1,500', hours: '11:00~22:00', desc: '츠케멘 전문. 진한 어패류 육수.', query: '麺や兼虎 天神本店', coords: [33.59, 130.397], image: 'https://www.kanetora.co.jp/wp-content/uploads/250623_img003_sp.jpg', menu: [['츠케멘', '¥1,100'], ['매운 츠케멘', '¥1,200']] },
  { name: '스시 야마나카', genre: '스시', area: '나카스', price: '¥10,000~', hours: '17:00~22:00', desc: '고급 오마카세. 예약 필수.', query: '鮨 やま中', coords: [33.594, 130.404], image: 'https://www.fukuoka-navi.jp/wp-content/uploads/2024/02/ef60ddc1a664827280d7b44d774ab568.jpg', menu: [['오마카세 코스', '¥13,200']] },
  { name: '모츠나베 라쿠텐치', genre: '전골', area: '텐진', price: '¥2,500~4,000', hours: '17:00~24:00', desc: '간장 베이스 모츠나베 원조격.', query: 'もつ鍋 楽天地 天神', coords: [33.59, 130.4], image: 'https://trvimg.r10s.jp/share/image_up/182017/origin/0f26f8d4109f1e497f4f42efb5ce6abe59d0773f.47.9.26.3.jpg?fit=inside%7C2850:1602', menu: [['모츠나베 (1인)', '¥1,450'], ['말고기 사시미', '¥1,280']] },
  { name: '하카타 토리카와 다이진', genre: '꼬치', area: '하카타', price: '¥2,000~3,500', hours: '17:00~24:00', desc: '닭껍질 꼬치로 유명한 이자카야.', query: '博多とりかわ大臣', coords: [33.59, 130.419], image: 'https://hamakore.yokohama/uploads/2025/03/yokohama-takashimaya-kyushu-202503-05.jpg', menu: [['닭껍질 꼬치 5개', '¥750'], ['닭날개 구이', '¥660']] },
  { name: '야키토리 무사시', genre: '꼬치', area: '나카스', price: '¥2,500~4,000', hours: '17:00~23:00', desc: '숯불 야키토리와 사케.', query: '焼き鳥 武蔵 中洲', coords: [33.593, 130.406], image: 'https://cdn.myfunnow.com/images/bid_3119/ptid_13007/length%2F3%E9%B9%BD%E7%83%A4%E9%9B%9E%E8%85%BF_e899b9.jpg', menu: [['꼬치 모듬 8개', '¥1,760'], ['츠쿠네', '¥440']] },
  { name: '우동 타이라', genre: '우동', area: '하카타', price: '¥700~1,100', hours: '11:00~20:00', desc: '부드러운 하카타 우동과 우엉 튀김.', query: 'うどん平 博多', coords: [33.588, 130.422], image: 'https://blog-imgs-91.fc2.com/p/r/o/provisionaldustbox/P1520528_20161227072905b8e.jpg', menu: [['우엉 튀김 우동', '¥750'], ['고기 우동', '¥850']] },
  { name: '소바 무라타', genre: '소바', area: '텐진', price: '¥1,200~2,000', hours: '11:00~21:00', desc: '수제 소바와 텐푸라.', query: 'そば むらた 赤坂', coords: [33.586, 130.393], image: 'https://coconocore.com/post_image/IMG_8457.jpg', menu: [['텐푸라 소바', '¥1,650'], ['자루 소바', '¥990']] },
  { name: '카레 나일', genre: '카레', area: '하카타', price: '¥900~1,400', hours: '11:00~21:00', desc: '하카타역 카레 명가.', query: 'ナイルカレー 博多', coords: [33.59, 130.42], image: 'https://www.masumasa.jp/nile/wp-content/uploads/2022/03/menu1.jpg', menu: [['비프 카레', '¥990'], ['돈카츠 카레', '¥1,290']] },
  { name: '돈카츠 와카바', genre: '돈카츠', area: '텐진', price: '¥1,500~2,500', hours: '11:00~21:00', desc: '저온 조리 돈카츠.', query: 'とんかつ わか葉 天神', coords: [33.589, 130.398], image: 'https://arne.media/uploads/2026/01/DSC05936-675x380.jpg', menu: [['로스카츠 정식', '¥1,980'], ['히레카츠 정식', '¥2,180']] },
  { name: '베이커리 아맘 다코탄', genre: '카페', area: '텐진', price: '¥500~1,200', hours: '10:00~19:00', desc: '줄 서는 인기 베이커리.', query: 'アマムダコタン 福岡', wait: '오픈 전 줄 주의', coords: [33.588, 130.394], image: 'https://tabidan.tokyo/wp/wp-content/uploads/2023/04/amam-dacotan21.jpg', menu: [['명란 바게트', '¥380'], ['크림빵', '¥320']] },
  { name: '스시 사카이', genre: '스시', area: '나카스', price: '¥15,000~', hours: '17:00~22:00', desc: '미슐랭 오마카세. 예약 필수.', query: '鮨 さかい 福岡', wait: '예약 필수', coords: [33.593, 130.405], image: 'https://tblg.k-img.com/restaurant/images/Rvw/84408/320x320_square_84408443.jpg', menu: [['오마카세 코스', '¥22,000']] },
  { name: '타츠미 스시', genre: '스시', area: '나카스', price: '¥8,000~12,000', hours: '17:00~23:00', desc: '현지인 단골 고급 스시.', query: 'たつみ寿司 中洲', coords: [33.594, 130.403], image: 'https://lee.hpplus.jp/wp-content/uploads/2024/11/21/IMG_0845-1024x1024.jpeg', menu: [['모듬 스시', '¥8,800'], ['사시미 모듬', '¥5,500']] },
  { name: '우오가시 스시 하카타', genre: '스시', area: '하카타', price: '¥2,000~3,500', hours: '11:00~22:00', desc: '하카타역 회전스시. 신선도 좋음.', query: '魚がし 博多駅', coords: [33.59, 130.42], image: 'https://www.tourist-guide.net/fukuoka/wp-content/uploads/sites/6/2024/12/%E7%A6%8F%E5%B2%A1%E3%82%B3%E3%83%B3%E3%82%B7%E3%82%A706-65%E5%8D%9A%E5%A4%9A%E9%AD%9A%E3%81%8C%E3%81%97_%E3%83%A1%E3%82%A4%E3%83%B3.jpg', menu: [['연어 2개', '¥330'], ['참치 2개', '¥440']] },
  { name: '카이센동 히노데', genre: '스시', area: '하카타', price: '¥1,500~2,500', hours: '11:00~21:00', desc: '해산물 덮밥 전문.', query: '海鮮丼 日の出 博多', coords: [33.591, 130.421], image: 'https://jrhakatacity.pictona.jp/scc-admin/asset/jrhakatacity/000002/000002/5ad17498.jpg', menu: [['특선 해산물덮밥', '¥2,480'], ['연어 덮밥', '¥1,680']] },
  { name: '라멘 스타디움 (캐널시티)', genre: '라멘', area: '하카타', price: '¥900~1,300', hours: '11:00~23:00', desc: '캐널시티 하카타 5층, 전국 라멘 8개 카운터가 모인 푸드 테마파크. 2026년 4월 리뉴얼 오픈.', query: 'キャナルシティ博多 ラーメンスタジアム', coords: [33.5897, 130.4107], image: 'https://canalcity.co.jp/theme/canalcity/assets/img/ra-sta/top/shop/shop-item01.png', menu: [['돈코츠 라멘', '¥950']] },
  { name: '스시 후쿠즈시', genre: '스시', area: '하카타', price: '¥4,000~7,000', hours: '11:00~22:00', desc: '가성비 좋은 카운터 스시.', query: '福寿し 博多', coords: [33.589, 130.419], image: 'https://tblg.k-img.com/restaurant/images/Rvw/130394/130394105.jpg', menu: [['런치 모듬', '¥2,750']] },
  { name: '야키니쿠 바쿠로 텐진점', genre: '고기', area: '텐진', price: '¥5,000~8,000', hours: '17:00~23:00', desc: '와규 야키니쿠.', query: '焼肉 バクロ 天神', wait: '예약 권장', coords: [33.591, 130.398], image: 'https://rimage.gnst.jp/rest/img/fsgv5ke80000/s_0n5q.jpg?t=1785818905' },
  { name: '교자 테츠나베', genre: '교자', area: '나카스', price: '¥1,500~2,500', hours: '17:00~24:00', desc: '철판 교자 원조격.', query: '鉄なべ餃子 中洲', coords: [33.590463, 130.406396], image: 'https://imgfp.hotp.jp/IMGH/24/45/P050982445/P050982445_368.jpg' },
  { name: '야타이 코킨짱', genre: '야타이', area: '텐진', price: '¥2,000~3,500', hours: '18:00~24:00', desc: '텐진 야타이 인기 포차.', query: '屋台 こきんちゃん 天神', coords: [33.591, 130.399], image: 'https://tblg.k-img.com/restaurant/images/Rvw/103189/640x640_rect_103189063.jpg', menu: [['라멘', '¥900'], ['교자', '¥600']] },
  { name: '하카타 라멘 하카타야', genre: '라멘', area: '하카타', price: '¥700~1,000', hours: '11:00~24:00', desc: '저렴한 돈코츠 라멘.', query: '博多ラーメン はかたや', coords: [33.593594, 130.408666], image: 'https://tblg.k-img.com/restaurant/images/Rvw/387027/640x640_rect_fa9e791dc78cb99cec9b789c48000563.jpg' },
  { name: '스시 토요이치', genre: '스시', area: '하카타', price: '¥2,000~3,500', hours: '11:00~22:00', desc: '베이크드 스시 뷔페 스타일.', query: '寿司 豊一 博多', coords: [33.591, 130.419], image: 'https://tblg.k-img.com/restaurant/images/Rvw/392751/640x640_rect_5d4c01ee0728b21639fc83e752a05ede.jpg' },
  { name: '야키토리 카와야', genre: '꼬치', area: '텐진', price: '¥2,500~4,000', hours: '17:00~24:00', desc: '닭껍질 꼬치 전문.', query: '焼き鳥 かわ屋 天神', coords: [33.59, 130.398], image: 'https://hakatakawaya.com/wp/wp-content/uploads/2017/03/imaizumi_big.jpg' },
  { name: '우동 웨스트', genre: '우동', area: '텐진', price: '¥600~1,000', hours: '24시간', desc: '후쿠오카 로컬 우동 체인.', query: 'うどん ウエスト 天神', coords: [33.589, 130.399], image: 'https://tblg.k-img.com/restaurant/images/Rvw/380886/320x320_square_cd851b66454308b3c3f76c458dcf5701.jpg' },
  { name: '돈카츠 하마카츠', genre: '돈카츠', area: '하카타', price: '¥1,500~2,500', hours: '11:00~22:00', desc: '나가사키식 돈카츠.', query: 'とんかつ 浜勝 博多', coords: [33.59, 130.42], image: 'https://fumitakablog.com/wp-content/uploads/2025/08/IMG_0168-800x600.jpeg' },
  { name: '교자 야마짱', genre: '교자', area: '나카스', price: '¥1,500~2,500', hours: '17:00~24:00', desc: '한입 교자 전문.', query: '餃子 山ちゃん 中洲', coords: [33.594, 130.404], image: 'https://tblg.k-img.com/restaurant/images/Rvw/399210/320x320_square_b98b8d33189337c24eb1bf9ba4ab97d4.jpg' },
  { name: '야키니쿠 토라지 텐진점', genre: '고기', area: '텐진', price: '¥6,000~8,000', hours: '11:00~23:00', desc: '두꺼운 우설이 명물인 고급 야키니쿠.', query: '焼肉トラジ 天神店', wait: '예약 권장', coords: [33.591, 130.398], image: 'https://miel.tnc.co.jp/wp-content/uploads/DSC09024.jpg', menuImage: 'https://fukuokahakata.goguynet.jp/wp-content/uploads/sites/276/2025/02/c5b24a0cde72728e5f9fdb15a2638d50.jpg', menu: [['두꺼운 우설 T컷', '¥1,980'], ['특선 두꺼운 하라미', '¥3,850'], ['겐소 토라지 모리', '¥7,480']] },
  { name: '야키니쿠 얏짱 나카스점', genre: '고기', area: '나카스', price: '¥5,000~6,000', hours: '16:00~04:00', desc: '새벽 4시까지 여는 심야 야키니쿠. 상탄시오·상하라미 인기.', query: '焼肉やっちゃん 中洲店', coords: [33.593, 130.408], image: 'https://smokingmap.jp/shop-img/9310/1.jpg', menuImage: 'https://ximg.retty.me/crop/s524x524/q80/das/-/retty/img_repo/2l/01/35057095.jpg', menu: [['상탄시오', '¥3,278'], ['상하라미', '¥3,278'], ['상바라', '¥3,168']] },
  { name: '니쿠덴 (NIKUDEN)', genre: '고기', area: '텐진', price: '¥5,000~6,000', hours: '평일 17:00~24:00 · 주말 11:30~24:00', desc: '아카사카 전석 개실 야키니쿠. 규슈산 특선 흑모와규.', query: '特選黒毛和牛 個室焼肉 にく田', coords: [33.589, 130.389], image: 'https://rimage.gnst.jp/rest/img/ezhznkac0000/s_0n5r.jpg?t=1660826495&g=670', menuImage: 'https://cdn.r-corona.jp/prd.rb.r-corona.jp/assets/site_files/tskimbe0/66318046/p5v6.jpg', menu: [['필식 5종 모듬 (1인)', '¥2,508'], ['희소부위 극상 코스', '¥6,000']] },
  { name: '하카타 야키니쿠 우시노', genre: '고기', area: '하카타', price: '¥6,000~8,000', hours: '16:00~23:00', desc: '하카타역 도보 3분. 규슈산 흑모와규와 무연 로스터.', query: '博多焼肉 牛乃 ushino', wait: '개실은 전날 예약', coords: [33.591, 130.425], image: 'https://fukuoka-guruguru.com/wp-content/uploads/2026/01/ushino1.jpg.webp', menuImage: 'https://fukuoka-guruguru.com/wp-content/uploads/2026/01/ushino4.jpg.webp', menu: [['USHINO 코스', '¥8,250']] },
  { name: '와규 잇토 야키니쿠 보우야', genre: '고기', area: '텐진', price: '¥4,000~5,000', hours: '11:00~23:00', desc: '원후쿠오카 빌딩 B1. A5 와규를 한 마리째 사들여 부위별로. 수제 냉면도 명물.', query: '和牛一頭焼肉 房家 福岡ワンビル店', coords: [33.591, 130.399], image: 'https://fukuoka-leapup.jp/app/wp-content/uploads/2025/05/bo_6.jpg', menuImage: 'https://fukuoka-leapup.jp/app/wp-content/uploads/2025/05/bo_107-800x800.jpg', menu: [['엔 코스 (9품)', '¥5,000'], ['유메 엄선 코스 (11품)', '¥7,000'], ['잇토 모리', '¥5,478~']] },
  { name: '야키니쿠 코코카라 나카스점', genre: '고기', area: '나카스', price: '¥4,000~5,000', hours: '월~토 18:00~05:00 · 일 17:00~23:00', desc: '두꺼운 덴세츠모리를 직원이 구워주는 심야 야키니쿠.', query: '焼肉ここから 中洲店', coords: [33.592, 130.407], image: 'https://smokingmap.jp/shop-img/9350/1.jpg', menuImage: 'https://smokingmap.jp/shop-img/9350/3.jpg', menu: [['덴세츠모리', '¥6,578'], ['덴세츠 코스', '¥5,000~'], ['항아리 BBQ 데카하라미', '¥2,728']] },
  { name: '야키니쿠 규센닌', genre: '고기', area: '하루요시', price: '¥4,000~5,000', hours: '화~일 18:00~23:30 (월 휴무)', desc: 'A4·A5 등급 가고시마 소고기. 센닌모리 코스 가성비 좋음.', query: '焼肉 牛仙人 福岡', coords: [33.587, 130.404], image: 'https://gyuusennin.com/wp-content/uploads/2015/12/main03-980x327.png', menuImage: 'https://lh5.googleusercontent.com/p/AF1QipMWVy147j9MrU41CfARhNVNnti8VTarrwnrITRC=s1600-w800-k-no', menu: [['센닌모리 코스', '¥4,980~'], ['극센닌모리 코스', '¥6,980~']] },
  { name: '니쿠야 니쿠이치 하카타점', genre: '고기', area: '하카타', price: '¥3,000~4,000', hours: '16:00~24:00', desc: '하카타역 근처 가성비 야키니쿠. 특선 7종 모듬이 대표.', query: 'にく屋 肉いち 博多', wait: '저녁 웨이팅 주의', coords: [33.588, 130.423], image: 'https://blog.yuyansoftware.com.tw/wp-content/uploads/2025/08/PXL_20250131_072553354-a1-1024x576.jpg', menuImage: 'https://viablog.okmall.tw/images/product/3118_20191106.jpg', menu: [['특선 7종 모듬 (2~3인)', '¥4,708'], ['특선 7종 코스', '¥6,050']] },
  { name: '타이겐 본관', genre: '고기', area: '텐진', price: '¥6,000~8,000', hours: '17:00~22:00', desc: '자사 목장 타이겐규 전문. 타베로그 야키니쿠 백명점.', query: '泰元 本館 福岡', wait: '예약 권장', coords: [33.589, 130.391], image: 'https://www.taigen.jp/shared/img/honkan/reserve-photo.jpg', menuImage: 'https://livedoor.blogimg.jp/mantaro_club/imgs/7/9/796c7d37.jpg', menu: [['타이겐 코스 (11품)', '¥6,050'], ['특선 코스 (11품)', '¥7,700']] },
  { name: '야키니쿠 스도우 하루요시', genre: '고기', area: '하루요시', price: '¥13,200~16,500 코스', hours: '17:00~24:00', desc: '직원이 풀아텐드로 구워주는 코스 전문. 타베로그 브론즈·백명점.', query: '焼肉すどう 春吉', wait: '완전 예약제', coords: [33.588, 130.402], image: 'https://arne.media/uploads/2021/01/1DE26534-0CA9-4004-A5AA-4FB6A3530023-675x675.jpeg', menuImage: 'https://shonokunblog.com/wp-content/uploads/2025/11/IMG_20251122_121519-1024x771.jpg', menu: [['상 야키니쿠 코스', '¥13,200'], ['특상 야키니쿠 코스', '¥16,500'], ['탄 스테이크 옵션', '¥3,300']] },
  { name: '야키니쿠 조조엔', genre: '고기', area: '텐진', price: '¥6,000~10,000', hours: '11:00~22:00', desc: '고급 와규 야키니쿠 체인.', query: '叙々苑 天神', coords: [33.59, 130.398], image: 'https://stat.ameba.jp/user_images/20220923/10/raycoco/ac/f2/j/o0638063815178480191.jpg?caw=800', menuImage: 'https://lh3.ggpht.com/p/AF1QipOVjfiTYXG7IDHjsXX6HAIsANfoVRn5qD5s5mU2=s1024' },
  { name: '야키니쿠 라이크 텐진점', genre: '고기', area: '텐진', price: '¥1,500~2,500', hours: '11:00~23:00', desc: '1인 야키니쿠, 가성비 좋음.', query: '焼肉ライク 天神西通り店', coords: [33.591, 130.398], image: 'https://corp.smaregi.jp/news/press/20221021/like4.jpg', menuImage: 'https://buffalo-food.co.jp/bfs/wp-content/themes/bfs/img/index/prologue-like.png' },
  { name: '규카츠 모토무라', genre: '고기', area: '텐진', price: '¥1,800~2,800', hours: '11:00~22:00', desc: '규카츠 전문, 돌판에 구워 먹는 스타일.', query: '牛かつ もと村 天神', coords: [33.589, 130.397], image: 'https://hachiku.biz/wp-content/uploads/2017/08/motomura_fku6.jpg', menuImage: 'https://www.fukuoka-navi.jp/wp-content/uploads/2022/09/IMG-6370-600x450.jpg' },
  { name: '하카타 미야치쿠', genre: '고기', area: '나카스', price: '¥8,000~15,000', hours: '11:00~15:00 · 17:00~22:00', desc: '미야자키규 철판구이 전문. 나카스카와바타역 직결, 제1·3 수요일 휴무.', query: '博多みやちく 中洲', coords: [33.593778, 130.404967], image: 'https://imgfp.hotp.jp/IMGH/45/27/P026094527/P026094527_1024.jpg', menuImage: 'https://pds.exblog.jp/pds/1/202012/16/68/d0316868_08364913.jpg' },
  { name: '극미야', genre: '고기', area: '텐진', price: '¥1,200~2,200', hours: '11:00~22:00', desc: '후쿠오카 파르코 B1. 달군 돌에 함바그를 한 입씩 직접 구워 먹는 스타일. 예약 불가, 줄 설 수 있음.', query: '極味や 福岡パルコ店', wait: '점심·저녁 줄 가능', coords: [33.590848, 130.398574], image: 'https://tblg.k-img.com/restaurant/images/Rvw/233666/320x320_square_22f35aa298f1de6a4eefe5adf0d08c77.jpg', menu: [['극미야 함바그 스테이크', '¥1,188~'], ['특선 이마리규 스테이크', '¥2,178~']] },
  { name: '야키니쿠 후타고', genre: '고기', area: '하카타', price: '¥4,000~7,000', hours: '17:00~24:00', desc: '오사카식 야키니쿠, 직원 구워줌.', query: '焼肉 ふたご 博多', coords: [33.589, 130.418], image: 'https://ftg-company.com/wp-content/uploads/2026/05/yakinikufutago-81-scaled-e1778648745649.jpg', menuImage: 'https://cdn.r-corona.jp/prd.rb.r-corona.jp/assets/site_files/5dex3gsv/77923290/8df0_.png' },
  { name: '사이린 와규 무한리필', genre: '고기', area: '하카타', price: '¥12,000~15,000 무한리필', hours: '17:00~23:00', desc: '전 좌석 개별룸. 브랜드 와규+모츠나베+음료 무제한, 90분 ¥12,000 / 120분 ¥15,000. 하카타역 도보 7분.', query: '彩稟 博多 焼肉', wait: '예약 권장', coords: [33.586, 130.424], menu: [['90분 무한리필', '¥12,000'], ['120분 무한리필', '¥15,000']] },
  { name: '야키니쿠 니쿠젠 무한리필', genre: '고기', area: '아카사카', price: '무한리필 코스', hours: '평일 17:00~23:00, 주말 11:30~23:00', desc: '아카사카역 3번 출구 도보 1분. 무한리필 야키니쿠, 라스트오더 22:30.', query: '焼肉 NIKUDEN 赤坂 福岡', coords: [33.589, 130.389] },
  { name: '원갈비 프리미엄 텐진 무한리필', genre: '고기', area: '텐진', price: '무한리필 코스', hours: '11:00~23:00', desc: '텐진 루체 6F. 무한리필인데 고기 질이 좋은 편으로 평가.', query: 'ワンカルビPREMIUM 天神', coords: [33.590, 130.397] },
  { name: '야키니쿠 킹 하카타 무한리필', genre: '고기', area: '하카타', price: '¥3,500~4,500 무한리필', hours: '11:00~23:00', desc: '터치패널 한국어 메뉴 지원. 킹 코스 약 ¥3,500, 프리미엄 약 ¥4,500. 하카타역 도보 10분.', query: '焼肉きんぐ 博多', coords: [33.585, 130.415], menu: [['킹 코스', '¥3,500'], ['프리미엄 코스', '¥4,500']] },
  { name: '야키니쿠 규타 혼진 요도바시 하카타', genre: '고기', area: '하카타', price: '무한리필 코스', hours: '11:00~22:00', desc: '요도바시 카메라 하카타 4F. 저녁엔 예약 없으면 대기 가능.', query: '焼肉 牛太 本陣 ヨドバシ博多', wait: '저녁 예약 권장', coords: [33.588, 130.422] },
  { name: '와규 잇토 보우야 텐진', genre: '고기', area: '텐진', price: '¥4,000~7,000', hours: '11:00~22:00', desc: '원후쿠오카 빌딩.', query: '和牛 一頭 焼肉 ぼうや 天神', coords: [33.591, 130.399] },
  { name: '후글렌 후쿠오카', genre: '카페', area: '하카타', price: '¥600~1,200', hours: '월~목 7:00~20:00 · 금 7:00~22:00 · 주말 8:00~22:00', desc: '노르웨이 오슬로에서 온 스페셜티 커피. 하카타역 동쪽, 밤에는 칵테일 바도 운영.', query: 'FUGLEN FUKUOKA', coords: [33.59011, 130.42507], image: 'https://freight.cargo.site/w/1200/i/23d4c7b3f1138ae21c7754e9435410660fa60827bb74876528676b7c7a486b47/IMGL1046.jpg', menu: [['핸드드립 커피', '¥650~'], ['카페라테', '¥650~']] },
  { name: 'FUK 커피', genre: '카페', area: '하카타', price: '¥500~1,000', hours: '8:00~20:00', desc: '후쿠오카공항 코드 FUK에서 딴 여행 테마 카페. 비행기 라테아트와 수제 푸딩이 인기.', query: 'FUK COFFEE 祇園町', coords: [33.593, 130.408], menu: [['카페라테', '¥600~'], ['수제 푸딩', '¥500~']] },
  { name: '노 커피 텐진 파크', genre: '카페', area: '텐진', price: '¥600~1,100', hours: '월~금 9:00~20:00 · 토 8:30~20:00 · 일 8:30~19:00', desc: '텐진 중앙공원 하레노가든의 모노톤 카페. 블랙 라테와 굿즈로 유명.', query: 'NO COFFEE TENJIN PARK', coords: [33.591, 130.403], menu: [['블랙 라테', '¥650~'], ['말차 라테', '¥650~']] },
];
export const FOOD_GENRES = ['전체', ...new Set(RESTAURANTS.map(r => r.genre))];

export const GENRE_IMAGES: Record<string, string> = {
  '라멘': 'https://images.unsplash.com/photo-1557872943-16a5ac26437e?w=800&q=80&auto=format&fit=crop',
  '전골': 'https://images.unsplash.com/photo-1547592180-85f173990554?w=800&q=80&auto=format&fit=crop',
  '스시': 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800&q=80&auto=format&fit=crop',
  '장어': 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=800&q=80&auto=format&fit=crop',
  '튀김': 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=800&q=80&auto=format&fit=crop',
  '고기': 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&q=80&auto=format&fit=crop',
  '야타이': 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80&auto=format&fit=crop',
  '명란': 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=800&q=80&auto=format&fit=crop',
  '교자': 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=800&q=80&auto=format&fit=crop',
  '카페': 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80&auto=format&fit=crop',
};

export const SOUVENIRS = [
  { name: '멘타이코 (명란젓)', price: '¥1,500~3,000', where: '하카타역·공항 면세', desc: '후쿠오카 대표 명물. 매운맛 단계 선택 가능, 냉장 보관이라 보냉백과 함께 구매 추천. 공항 면세점에서도 구매 가능.' },
  { name: '하카타 토리몬', price: '¥1,080~ (6개)', where: '하카타역·공항', desc: '흰 앙금과 버터 풍미의 만주. 개별 포장이라 회사 선물로 좋고 상온 보관 가능.' },
  { name: '멘베이', price: '¥540~', where: '하카타역·편의점', desc: '명란 맛 센베이 과자. 얇고 바삭해서 가볍고, 맛 종류가 다양함.' },
  { name: '이치란 라멘 밀키트', price: '¥2,000~ (5식)', where: '이치란 매장·돈키호테', desc: '이치란 특제 소스 포함. 집에서 매장 맛 재현 가능, 2식·5식 구성.' },
  { name: '하카타 라멘 세트', price: '¥1,000~2,000', where: '공항·하카타역', desc: '다양한 가게 맛 비교 세트.' },
  { name: '유자 코스쇼', price: '¥500~800', where: '슈퍼·공항', desc: '유자 후추 양념. 고기·국물 요리에.' },
  { name: '아마오우 딸기 과자', price: '¥800~1,500', where: '하카타역·공항', desc: '후쿠오카산 아마오우 딸기 디저트.' },
  { name: '하카타 오리 (직물) 소품', price: '¥1,000~5,000', where: '하카타 전통공예관', desc: '전통 직물 지갑·파우치.' },
  { name: '돈키호테 간식 모음', price: '¥100~1,000', where: '돈키호테 텐진·나카스', desc: '킷캣 말차, 포키 등 일본 과자.' },
  { name: '일본 약·생활용품', price: '¥500~3,000', where: '드럭스토어', desc: '동전파스, 휴족시간, 안약 등.' },
  { name: '하카타 아마오우 딸기 모찌', price: '¥1,200~', where: '하카타역', desc: '생딸기 모찌. 당일 섭취 권장.' },
  { name: '멘타이 마요네즈', price: '¥600~', where: '슈퍼·공항', desc: '명란 마요. 밥·빵에 활용.' },
  { name: '큐슈 쇼추 미니병', price: '¥1,000~2,500', where: '공항 면세', desc: '고구마·보리 소주 선물용.' },
  { name: '하카타 인형', price: '¥2,000~10,000', where: '하카타 전통공예관', desc: '전통 도자기 인형.' },
  { name: '와사비·유자 과자', price: '¥400~800', where: '돈키호테', desc: '가볍게 나눠주기 좋은 과자.' },

  { name: '로이스 초콜릿 (공항 면세)', price: '¥800~1,200', where: '후쿠오카공항 면세점', desc: '생초콜릿으로 유명. 냉장 보관, 보냉백 추천.' },
  { name: '하카타 아마오우 초콜릿', price: '¥900~1,500', where: '하카타역·공항', desc: '아마오우 딸기 초콜릿. 후쿠오카 한정 선물로 인기.' },
  { name: '멘타이 초콜릿', price: '¥700~1,000', where: '하카타역 기념품 거리', desc: '명란과 초콜릿의 단짠 조합. 호불호 갈리는 재미있는 선물.' },
  { name: '유자 초콜릿', price: '¥800~1,200', where: '텐진 백화점·공항', desc: '큐슈 유자 향 초콜릿. 상큼한 맛.' },

];

export const SOUVENIR_IMAGES: Record<string, string> = {
  '멘타이코 (명란젓)': 'https://img.furusato-tax.jp/cdn-cgi/image/width=520,height=323/img/x/product/details/20200722/sd2_545a96fc69443631f7f6144e0fe1abb3c3d52e27.jpg',
  '하카타 토리몬': 'https://prtimes.jp/i/31382/678/resize/d31382-678-665834-3.jpg',
  '멘베이': 'https://www.fukutaro-shop.com/Contents/Feature/menbei_top001.jpg',
  '이치란 라멘 밀키트': 'https://cdn.tsplus.asahi.co.jp/wp-content/uploads/2025/12/%E4%B8%80%E8%98%AD.jpg',
  '하카타 라멘 세트': 'https://shop.r10s.jp/f402061-tagawashi/cabinet/product/t024/af013_03.jpg',
  '유자 코스쇼': 'https://image.minne.com/minne/mobile_app_product/600x600cq85/951e665abd08876dd5b29ca4d240e2ac22fdd463.jpeg/productimages/98166485/w1600xh1600/d457194a0ff7477303fe23eb9566f628dcb50884.jpeg?1597566103',
  '아마오우 딸기 과자': 'https://cdn.macaro-ni.jp/image/summary/137/137704/v39U2t3g0FDawFJsoA1DTcmGAbjGYuPnaWmQlFem.jpg',
  '돈키호테 간식 모음': 'https://www.japankuru.com/gld-kanri/data/uploads/2026/01/Tokyo_Yeasu_CC33-800x533.jpg',
  '멘타이 마요네즈': 'https://img.alicdn.com/i3/2218789468139/O1CN01HZaiHK29zijeIpoRD_!!2218789468139.jpg',
};

export const SOUVENIR_SPOTS: [string, number, number][] = [
  ['하카타역 기념품 거리', 33.590, 130.420],
  ['후쿠오카공항 면세점', 33.586, 130.451],
  ['돈키호테 텐진', 33.590, 130.397],
  ['하카타 전통공예관', 33.592, 130.411],
  ['캐널시티 하카타', 33.589, 130.410],
];


// ---- 지하철 시간표 (후쿠오카시 교통국 오픈데이터 Excel, CC BY 4.0, 2026-12-30 취득) ----
// 출처: https://subway.city.fukuoka.lg.jp/subway/about/material.php 를 가공해 주요 역만 수록
// times 인코딩: "첫차분(자정기준):이후 간격(분)+35 문자..." 24시 이후는 1440 초과 값
export interface SubwayDir { label: string; weekday: string; friday: string; saturday: string; holiday: string }
export interface SubwayStation { name: string; line: string; dirs: SubwayDir[] }
export const SUBWAY_TIMETABLE: SubwayStation[] = [
  { name: "후쿠오카공항", line: "공항선", dirs: [{ label: "메이노하마·텐진 방면", weekday: "343:5-.2+-)),+&((''(&'&&)&&''&&&'&&&&('&'('&&))(')'*())&)+-+'**+),*+*+**+*+*+**+*++*++**++***+*+*++**,),**+*()(('(('((('&(&()&'''((('&&)'((((((')(((')*******)+++*,*+++**),+--*/.,*/", friday: "343:5-.2+-)),+&((''(&'&&)&&''&&&'&&&&('&'('&&))(')'*())&)+-+'**+),*+*+**+*+*+**+*++*++**++***+*+*++**,),**+*()(('(('((('&(&()&'''((('&&)'((((((')(((')*******)+++*,*+++**),+--*/.,*/G", saturday: "343:3/*113,-.)*,,**+*),+))'-+-+(+()-.))++,+*)*+*+*+*+(-*+*++**++*+*,,+*(**+*+***',+***)*+)+*,*)**)+)&),+,(*)+*,)-,*)+++)*)*-),,*,--,,.,/1..,*/", holiday: "343:3/*113,-.)*,,**+*),+))'-+-+(+()-.))++,+*)*+*+*+*+(-*+*++**++*+*,,+*(**+*+***',+***)*+)+*,*)**)+)&),+,(*)+*,)-,*)+++)*)*-),,*,--,,.,/1..,*/" }] },
  { name: "하카타", line: "공항선", dirs: [{ label: "메이노하마·텐진 방면", weekday: "330:56-.1,-)),*'((''(&&'&(&'''&&&(%&&&('&&)'&&))('(())(*&(+-,'****,),)++**+*+*+*+*+*+*+*+*+*+),*+*+*+*,)+*++*()(('(('((('&(&()&'''((('&&)'')((((')(((')*)+****)+++*,**,+**),+--*/.,*/", friday: "330:56-.1,-)),*'((''(&&'&(&'''&&&(%&&&('&&)'&&))('(())(*&(+-,'****,),)++**+*+*+*+*+*+*+*+*+*+),*+*+*+*,)+*++*()(('(('((('&(&()&'''((('&&)'')((((')(((')*)+****)+++*,**,+**),+--*/.,*/46", saturday: "330:54/*112--.)*,++*+*),**)'-+-+(+()--)*++,+)**+*+*+*+(-*+*+*+**+++*+-+*'+*+*+**)'-*+*)****+*++(+)*+)&)+,,(*)+*,)-,*)+*,)))+-),,*,--,,.+01..,*/", holiday: "330:54/*112--.)*,++*+*),**)'-+-+(+()--)*++,+)**+*+*+*+(-*+*+*+**+++*+-+*'+*+*+**)'-*+*)****+*++(+)*+)&)+,,(*)+*,)-,*)+*,)))+-),,*,--,,.+01..,*/" }, { label: "후쿠오카공항 방면", weekday: "350:,-/--+,,*&)&(&'*&&&)&&&(&&&&'&&&&&('&*&&)&()')'(*'(),+*+*+**+***++*,***+*+*++**+*++*+**+**+*,)+*+*++*+(()'(()')'((('&)'&('&'(&(((''(''(((('()')'+*+)**+)*++*+,)*++(+,,*,,-./,*04-", friday: "350:,-/--+,,*&)&(&'*&&&)&&&(&&&&'&&&&&('&*&&)&()')'(*'(),+*+*+**+***++*,***+*+*++**+*++*+**+**+*,)+*+*++*+(()'(()')'((('&)'&('&'(&(((''(''(((('()')'+*+)**+)*++*+,)*++(+,,*,,-./,*04-+4", saturday: "350:/*0010-.*(,+++++(,))(*,-,+)))).-))+++,*(+*+*+*+*),+*+*+*+*,)+*-,+*(),)++*)*'-*+(+*)+)++++)*)*+(')4***(*-+)-,*',,)+*))+,+(+.,-----.//-,.04-", holiday: "350:/*0010-.*(,+++++(,))(*,-,+)))).-))+++,*(+*+*+*+*),+*+*+*+*,)+*-,+*(),)++*)*'-*+(+*)+)++++)*)*+(')4***(*-+)-,*',,)+*))+,+(+.,-----.//-,.04-" }] },
  { name: "텐진", line: "공항선", dirs: [{ label: "메이노하마 방면", weekday: "336:)/.*'*.)+,)'()'()%&)%&&)'&'&&&%&&&&&&&&%&&&%&&&&&&&&'&&&&&&''&&()&&('&''''-&)''&)(&*('))&)(&*(&*(&*''*(&*''*(&*''*(&*(&*)%*'')(&+''*(%+'&**&)(&*(&(&)))(%&'&%('&&'('&&&%(&&&(&'&&'&&&&&&&''&&((&&''&''((')&')+%(*'&*)&(+&)),'&++'&+*)&)&(((-*()&,'(*))", friday: "336:)/.*'*.)+,)'()'()%&)%&&)'&'&&&%&&&&&&&&%&&&%&&&&&&&&'&&&&&&''&&()&&('&''''-&)''&)(&*('))&)(&*(&*(&*''*(&*''*(&*''*(&*(&*)%*'')(&+''*(%+'&**&)(&*(&(&)))(%&'&%('&&'('&&&%(&&&(&'&&'&&&&&&&''&&((&&''&''((')&')+%(*'&*)&(+&)),'&++'&+*)&)&(((-*()&,'(*))45", saturday: "336:)//(/'&1(+3&*,*()*'',''**&()''&()&&'&+(&-%()''()&*)')'&+'','')&'))&)('*''*''()'*''*''*''*'&+''*''+((*&('''*'')('*&')'((*&(*&&)''*'&(&)('+('&*)('(&)&),+&&)*+&'+)&+&)*&&+*&(*))&(*%*%))')-&*&)-&(())&/1'*'+''+))", holiday: "336:)//(/'&1(+3&*,*()*'',''**&()''&()&&'&+(&-%()''()&*)')'&+'','')&'))&)('*''*''()'*''*''*''*'&+''*''+((*&('''*'')('*&')'((*&(*&&)''*'&(&)('+('&*)('(&)&),+&&)*+&'+)&+&)*&&+*&(*))&(*%*%))')-&*&)-&(())&/1'*'+''+))" }, { label: "하카타·후쿠오카공항 방면", weekday: "344:'(((+')'-+'()&'&&&&&(&&'&&&&&&&'%&%&&&&%&&&&%&'%&&''&&&&&(&&'&&'(&''(&&,&(*&(*&(*'&+'&+&&,&'+&(*&&,&&,&'+&&,&&,&&,%(+&&,&&,&'+&&,&&,%',&&,&&,&'*''((%'''&&)'%''(%&('&&&'&&%'&'%&'&)%&&'&&''(%&'&&'(&&')'&(*+)'&*(&)*''+*+'()*++('',*%*,&)*&.&,&)*(+.).", friday: "344:'(((+')'-+'()&'&&&&&(&&'&&&&&&&'%&%&&&&%&&&&%&'%&&''&&&&&(&&'&&'(&''(&&,&(*&(*&(*'&+'&+&&,&'+&(*&&,&&,&'+&&,&&,&&,%(+&&,&&,&'+&&,&&,%',&&,&&,&'*''((%'''&&)'%''(%&('&&&'&&%'&'%&'&)%&&'&&''(%&'&&'(&&')'&(*+)'&*(&)*''+*+'()*++('',*%*,&)*&.&,&)*(+.).+3", saturday: "344:,&*,'0'-(+')()*('(+&(+(&+(&))&&((%('((*&'&))'&)')*&))&(+&()&*('')'(*&()'(*&&,&(*&(*''*&(*&(*&(*&*)&*(&()&(*&(+&')&''*&*(&((&*)&()'&,+''&&*)*&(('&&1&)+))**&+)-'(*'*%,))%*))(&&)+(&(*'('*&--&*-'**(+'-''/(+.).", holiday: "344:,&*,'0'-(+')()*('(+&(+(&+(&))&&((%('((*&'&))'&)')*&))&(+&()&*('')'(*&()'(*&&,&(*&(*''*&(*&(*&(*&*)&*(&()&(*&(+&')&''*&*(&((&*)&()'&,+''&&*)*&(('&&1&)+))**&+)-'(*'*%,))%*))(&&)+(&(*'('*&--&*-'**(+'-''/(+.)." }] },
  { name: "나카스카와바타", line: "공항·하코자키선", dirs: [{ label: "메이노하마·텐진 방면", weekday: "334:)/.*'*.)+,)'()'()%&(&&&((&&'&&%&&&%'&&&%&%&&&&%'&&%'&'&&%'&''&&()&&('&&(''-&('(&)(&*('))&)(&*(&*(&*'&+(&*''*(&*''*(&*(&*)%*'')(&+'&+(%+'&**&)(&*(&(&))()%&'%&'(&%((&'&%&(%&''''%&(&%'&&&%('&&((%&('&&(((')&')+%(*'&*)&(+&(*+(&*,'&+*)&)&(((-*()&+(()*)", friday: "334:)/.*'*.)+,)'()'()%&(&&&((&&'&&%&&&%'&&&%&%&&&&%'&&%'&'&&%'&''&&()&&('&&(''-&('(&)(&*('))&)(&*(&*(&*'&+(&*''*(&*''*(&*(&*)%*'')(&+'&+(%+'&**&)(&*(&(&))()%&'%&'(&%((&'&%&(%&''''%&(&%'&&&%('&&((%&('&&(((')&')+%(*'&*)&(+&(*+(&*,'&+*)&)&(((-*()&+(()*)45", saturday: "334:)//'/(%2(+3&*,*()*'','')+&()''&()&&'&*)&-%()'&))&*(()&'+''+(')&'))&)(&+'&+'&))&+'&+'&+'&+'&+'&+'&,((*&(''&+'&*('*&')'((*&(*&&)''*'&(&)('+('&*)('(&)&),+&&)*+&'+)&+&))'&+*&(*))&()&*%))&*-&)')-&(())&/1&+&,''**)", holiday: "334:)//'/(%2(+3&*,*()*'','')+&()''&()&&'&*)&-%()'&))&*(()&'+''+(')&'))&)(&+'&+'&))&+'&+'&+'&+'&+'&+'&,((*&(''&+'&*('*&')'((*&(*&&)''*'&(&)('+('&*)('(&)&),+&&)*+&'+)&+&))'&+*&(*))&()&*%))&*-&)')-&(())&/1&+&,''**)" }, { label: "하카타·공항 / 가이즈카 방면", weekday: "339:*'(((+&*',$+&)%'&'&&&&&'$&&'&&%$&&&&&$%&%&%$&&%&&&%$%&&&&%$'&'$$'&&%&&&'&&'%&&''$'&&%*%)'&&(&'&(%('&'''&'&'&''''&''(%(&&'''&(&''&''&'(&&'''&''&(&(&&('&&''''&''&'''&'(%''''&(&'&''''&''''$(%''$&&&'%'%'&$'&&(%$'&&&$&&%'%$'%&&%%)%&&'&&'$&(%&&%&%&$(&&'&&'&')%*%('&'&(&)%('')%*%)'()%(+%)(''(')&*'(&)*&-&-&)*(+-*.", friday: "339:*'(((+&*',$+&)%'&'&&&&&'$&&'&&%$&&&&&$%&%&%$&&%&&&%$%&&&&%$'&'$$'&&%&&&'&&'%&&''$'&&%*%)'&&(&'&(%('&'''&'&'&''''&''(%(&&'''&(&''&''&'(&&'''&''&(&(&&('&&''''&''&'''&'(%''''&(&'&''''&''''$(%''$&&&'%'%'&$'&&(%$'&&&$&&%'%$'%&&%%)%&&'&&'$&(%&&%&%&$(&&'&&'&')%*%('&'&(&)%('')%*%)'()%(+%)(''(')&*'(&)*&-&-&)*(+-*.**-", saturday: "339:*,&*,'0'-',')'*'&(&('(&(''(&)%(&($)&&&%(%('(($(&(&(%('%($()$)&)$(&(&(&(%'&*$'&('%'(%(&(%''(%(&&'''(%(&(%(''%(&(%(&(%(&(%(&*$(&)$(&($(&(%(&(%)&'%'&''%(&'&'&($(&*$(&(&&&''(&(''&&*&&*&(&%'&&1&)&(%''%)$)'+)')'(*%%*%,$()%*'%)(&&)''(&(*''(*&-%+&*)''*))*(,('/(+-*.", holiday: "339:*,&*,'0'-',')'*'&(&('(&(''(&)%(&($)&&&%(%('(($(&(&(%('%($()$)&)$(&(&(&(%'&*$'&('%'(%(&(%''(%(&&'''(%(&(%(''%(&(%(&(%(&(%(&*$(&)$(&($(&(%(&(%)&'%'&''%(&'&'&($(&*$(&(&&&''(&(''&&*&&*&(&%'&&1&)&(%''%)$)'+)')'(*%%*%,$()%*'%)(&&)''(&(*''(*&-%+&*)''*))*(,('/(+-*." }] },
  { name: "오호리공원", line: "공항선", dirs: [{ label: "메이노하마 방면", weekday: "340:)/.*').*++)(()'()%&(&&&((&'&&&%&&&%&&&'%&&&%&&&&&&&&'&&&%'&''&&'*&&('&''''-&)'&')(&))&*(&*(&*(&*(&*'&+(&)('))&*''*(&*(&*(&*'')(&*(&*)%+'&*)')(&*(&(%*))(%&'&%((%&'('&&&&'&&&(&'&&'&&&&&&%('&&((&&''&''((')&')+%(*&'*)&(+&))+(&++'&+*)&(')'(-*()&,'(*))", friday: "340:)/.*').*++)(()'()%&(&&&((&'&&&%&&&%&&&'%&&&%&&&&&&&&'&&&%'&''&&'*&&('&''''-&)'&')(&))&*(&*(&*(&*(&*'&+(&)('))&*''*(&*(&*(&*'')(&*(&*)%+'&*)')(&*(&(%*))(%&'&%((%&'('&&&&'&&&(&'&&'&&&&&&%('&&((&&''&''((')&')+%(*&'*)&(+&))+(&++'&+*)&(')'(-*()&,'(*))36", saturday: "340:)//'/(%1)+3&)-*'*)(',''**&()''&()&&'&*)&,&()'&()'*(()&'+'&,'()&'))&)(&+&'+'&))&*(&+'&+'&+&'+'&+'&,((*&(''&+'&*('*&')'')*&'*&')''*'&(&)('*)&'*)(&)&)&)+,&%*)+&(+)&*'))&&,*&(*))&'*&*%))&*,&*')-%)())&/1&+&,''+))", holiday: "340:)//'/(%1)+3&)-*'*)(',''**&()''&()&&'&*)&,&()'&()'*(()&'+'&,'()&'))&)(&+&'+'&))&*(&+'&+'&+&'+'&+'&,((*&(''&+'&*('*&')'')*&'*&')''*'&(&)('*)&'*)(&)&)&)+,&%*)+&(+)&*'))&&,*&(*))&'*&*%))&*,&*')-%)())&/1&+&,''+))" }, { label: "텐진·하카타 방면", weekday: "340:'((',&*'-*'))&'&&&&&'&'&'&&&&&&&%&&&%&&&%&&&&&&&&&&'&&&&&('%(&&'(%'((&&+&(+&'+&(*&'*(&*'&+'&+'()'&+&'+'&+'&+'&+'&+&',%'+'&+'&+'&+'&+&'+&'+'&+'&+&(((%'''&%*'%'''&&(&'&%(&%&'&&&&&'(&&&&&'&('&&'&&&)&&&)(&'+**'&))&)*&',*+'()*+*)'&-)&*+&**&-&-&)*(*/).", friday: "340:'((',&*'-*'))&'&&&&&'&'&'&&&&&&&%&&&%&&&%&&&&&&&&&&'&&&&&('%(&&'(%'((&&+&(+&'+&(*&'*(&*'&+'&+'()'&+&'+'&+'&+'&+'&+&',%'+'&+'&+'&+'&+&'+&'+'&+'&+&(((%'''&%*'%'''&&(&'&%(&%&'&&&&&'(&&&&&'&('&&'&&&)&&&)(&'+**'&))&)*&',*+'()*+*)'&-)&*+&**&-&-&)*(*/).*4", saturday: "340:,&*,'0'-',')'*))&(,%)+(&*('))&&('&('('*&(&(*&&)((*'))&(*&))&*(&'*''+&'*''+&%,&)*&'+''*&'+&(*&'+&))'*(&'*&(*&'+'&*&''*&*'&)(&*)&')''+,''&&*)*&(('&&1&)+))*)&,)-'(*'*%,))%*))(&&)+(&(*''(*&--&*-'*))*(,''0(*/).", holiday: "340:,&*,'0'-',')'*))&(,%)+(&*('))&&('&('('*&(&(*&&)((*'))&(*&))&*(&'*''+&'*''+&%,&)*&'+''*&'+&(*&'+&))'*(&'*&(*&'+'&*&''*&*'&)(&*)&')''+,''&&*)*&(('&&1&)+))*)&,)-'(*'*%,))%*))(&&)+(&(*''(*&--&*-'*))*(,''0(*/)." }] },
  { name: "니시진", line: "공항선", dirs: [{ label: "메이노하마 방면", weekday: "344:)./*&*.*++)(()&)(&&(&&&((&'&&&%&&&%&&&&&&&&%&&&&&&&&'&&&%'&''&&'*&&(''&'''-%*'&')'')('*(&*''*''*''*'&+'')(')('*''*''*''*(&*'')(&*(&*(&+'&*)&*(&*(&(%*))(%&'&%((%&(''&&&&'&&&(&'&&'&&&&&&%('&&((&&''&''((')&')+%(*&'*)&(+&))+(&++&'+*('(')'(-*()&+((*))", friday: "344:)./*&*.*++)(()&)(&&(&&&((&'&&&%&&&%&&&&&&&&%&&&&&&&&'&&&%'&''&&'*&&(''&'''-%*'&')'')('*(&*''*''*''*'&+'')(')('*''*''*''*(&*'')(&*(&*(&+'&*)&*(&*(&(%*))(%&'&%((%&(''&&&&'&&&(&'&&'&&&&&&%('&&((&&''&''((')&')+%(*&'*)&(+&))+(&++&'+*('(')'(-*()&+((*))36", saturday: "344:).0'/'&1)+3&)-*'*)(','&+*&()&(&()&&'&*)&,&()&'()'*(()&'+&','()&')(')''+&'+&')('*''+&'+&'+&'+&'+&',')*&('&'+&'*'(*&')'')*&'*&')''*'&(&)('*)&'*)(&)&)&)+,&%*)+&(+)&*'))&&,*&(*))&'*&)&))&*,&*'),&)())&/1&+&,''+))", holiday: "344:).0'/'&1)+3&)-*'*)(','&+*&()&(&()&&'&*)&,&()&'()'*(()&'+&','()&')(')''+&'+&')('*''+&'+&'+&'+&'+&',')*&('&'+&'*'(*&')'')*&'*&')''*'&(&)('*)&'*)(&)&)&)+,&%*)+&(+)&*'))&&,*&(*))&'*&)&))&*,&*'),&)())&/1&+&,''+))" }, { label: "텐진·하카타 방면", weekday: "336:(')',&)'.*'()&(%'%&''&&'&&&&&&&&%&&&%&&&%&&&&&&&&&&'&&'&&(&&'&&'(&''('&+%(+''*&(*'&+'&+'%,'&+&(*&'+&'+&'+'&+'&+'&+%(+&'+&'+&'+&'+'&+%(+&'+&'+&'*''((&'&(%&)'%(&'&&)&&&&'&&%'&'%&'&(&&&&'&'(&&'&&&'(&&'((&(*+*&&))&*)'',**(')+*+)&',*&),&)*&.&,&**'+.).", friday: "336:(')',&)'.*'()&(%'%&''&&'&&&&&&&&%&&&%&&&%&&&&&&&&&&'&&'&&(&&'&&'(&''('&+%(+''*&(*'&+'&+'%,'&+&(*&'+&'+&'+'&+'&+'&+%(+&'+&'+&'+&'+'&+%(+&'+&'+&'*''((&'&(%&)'%(&'&&)&&&&'&&%'&'%&'&(&&&&'&'(&&'&&&'(&&'((&(*+*&&))&*)'',**(')+*+)&',*&),&)*&.&,&**'+.).+4", saturday: "336:,'*+'0'-(,&)()*)&(+&(+(&+(&))&&((%)&((*&(%)*&&)')*&))&(+&()')('')'(*&(*&(*&&,&(*&(*''*&(*&))&(*'))&+(%()&(*&(+&')&''*&*(&()&))&()'&,+''&&*)*&(('&&2%*+))*)&+)-'))()&+))&))))&&)*(&))'((*&--%+-')*(+'-''/(+.).", holiday: "336:,'*+'0'-(,&)()*)&(+&(+(&+(&))&&((%)&((*&(%)*&&)')*&))&(+&()')('')'(*&(*&(*&&,&(*&(*''*&(*&))&(*'))&+(%()&(*&(+&')&''*&*(&()&))&()'&,+''&&*)*&(('&&2%*+))*)&+)-'))()&+))&))))&&)*(&))'((*&--%+-')*(+'-''/(+.)." }] },
  { name: "메이노하마", line: "공항선", dirs: [{ label: "텐진·하카타·공항 방면", weekday: "330:(')',&)'.*'()&'&'%&''&&&'&&&&&&&%&&&%&&&%&&&&&&&&&&'&&&&'(&%(&&'(&''('&+%(+''*&(*'&+*+),*++**+*+*+*+*+*+*+*+*+*+*+*+*+*+*+**''((&'&(%&)'%(&'&&)&&&&'&&%'&'%&'&(&&&&'&&)&%(&&&'(&&&)(&(**+&&(*&*)''++*(')+*+)&',*&),&)*&.&,&)*(+.).", friday: "330:(')',&)'.*'()&'&'%&''&&&'&&&&&&&%&&&%&&&%&&&&&&&&&&'&&&&'(&%(&&'(&''('&+%(+''*&(*'&+*+),*++**+*+*+*+*+*+*+*+*+*+*+*+*+*+*+**''((&'&(%&)'%(&'&&)&&&&'&&%'&'%&'&(&&&&'&&)&%(&&&'(&&&)(&(**+&&(*&*)''++*(')+*+)&',*&),&)*&.&,&)*(+.).+4", saturday: "330:,'*+'0'-(,&)()*)&(+&(+(&+(&))&&((%)&((*&(%)*&&)')*&))&(+&()')(+),*+*&(*),+*+*+*+*,)+*-,+*()+*++&')*'-*+()&))&()&',+''&&*)*&(('&&2%*+))*)&+)-'))()&+))&))))&&)*(&))'((*&--%+-')*(+'-'&0(+.).", holiday: "330:,'*+'0'-(,&)()*)&(+&(+(&+(&))&&((%)&((*&(%)*&&)')*&))&(+&()')(+),*+*&(*),+*+*+*+*,)+*-,+*()+*++&')*'-*+()&))&()&',+''&&*)*&(('&&2%*+))*)&+)-'))()&+))&))))&&)*(&))'((*&--%+-')*(+'-'&0(+.)." }] },
  { name: "하카타 (나나쿠마선)", line: "나나쿠마선", dirs: [{ label: "텐진미나미·하시모토 방면", weekday: "330:70/--++)*)))))(''''&)(&&&&&&&%&&&&&&&&&'''&''&''&((())(*******+++**+**+*+*+*+*+*+*+*+**++*+*+*+*++**+*+**))((((((((((((((('('''''''''''''('('('()()()))***********+*,--------///0", friday: "330:70/--++)*)))))(''''&)(&&&&&&&%&&&&&&&&&'''&''&''&((())(*******+++**+**+*+*+*+*+*+*+*+**++*+*+*+*++**+*+**))((((((((((((((('('''''''''''''('('('()()()))***********+*,--------///0", saturday: "330:72----------+**((((((((((((************************************************************************)))))))))))))))))))+*+*+**+*****------------///0.0", holiday: "330:72----------+**((((((((((((************************************************************************)))))))))))))))))))+*+*+**+*****------------///0.0" }] },
  { name: "텐진미나미", line: "나나쿠마선", dirs: [{ label: "하시모토 방면", weekday: "334:70/--++(+)))))(''''&()&&&&&&&%&&&&&&&&&''&''&'''&((())(*******+++**+**+*+*+*+*+*+*+*+**++*+*+*+*++**+*+**))((((((((((((((('('''''''''''''('('((')()()))***********+*,--------///0", friday: "334:70/--++(+)))))(''''&()&&&&&&&%&&&&&&&&&''&''&'''&((())(*******+++**+**+*+*+*+*+*+*+*+**++*+*+*+*++**+*+**))((((((((((((((('('''''''''''''('('((')()()))***********+*,--------///0", saturday: "334:72----------+**((((((((((((************************************************************************)))))))))))))))))))+*+*+**+*****------------///0.0", holiday: "334:72----------+**((((((((((((************************************************************************)))))))))))))))))))+*+*+**+*****------------///0.0" }, { label: "하카타 방면", weekday: "340:2----+***)((('('('((&'&&&&&&&&&%&&&&&&''&''&''''&'')))))*+****++*+**+**++*+*+*+*+*+*+**++*+*+*+*+*+*+*+*)))(((((((((((((((('''''''''''''('('('((((())))))****+*+*+*+,,-------////2", friday: "340:2----+***)((('('('((&'&&&&&&&&&%&&&&&&''&''&''''&'')))))*+****++*+**+**++*+*+*+*+*+*+**++*+*+*+*+*+*+*+*)))(((((((((((((((('''''''''''''('('('((((())))))****+*+*+*+,,-------////2", saturday: "340:2---------+*+**((((((((((((************************************************************************)))))))))))))))))))****+*****+++------------////2", holiday: "340:2---------+*+**((((((((((((************************************************************************)))))))))))))))))))****+*****+++------------////2" }] },
  { name: "야쿠인", line: "나나쿠마선", dirs: [{ label: "하시모토 방면", weekday: "338:60/--++)+)))))(&(''&(('&&&&&%&&&&&&&&&&''&'&'''&''(()))*******++*+**+*+*+*+*+*+*+*+*+**++*+*+*+)+++**+*+)))(()(((((((((((('('''''''''''''('('(('())())))*********+*+,,-------///0", friday: "338:60/--++)+)))))(&(''&(('&&&&&%&&&&&&&&&&''&'&'''&''(()))*******++*+**+*+*+*+*+*+*+*+*+**++*+*+*+)+++**+*+)))(()(((((((((((('('''''''''''''('('(('())())))*********+*+,,-------///0", saturday: "338:62----------+**((((((((((((************************************************************************)))))))))))))))))))+*+*+**+*****------------///0.1", holiday: "338:62----------+**((((((((((((************************************************************************)))))))))))))))))))+*+*+**+*****------------///0.1" }, { label: "하카타 방면", weekday: "337:2----+)+)))('('(''((&'&&&&&&&&%&&&&&&&''&(&'&'''&'((*)))***+***++*+***+*++**+*+*+*+*+**++*+*+*+*+*+*+*+*)*()((((((((((((((''(''''''''''''('('((')(())))))*****+*+*+*,--------////2", friday: "337:2----+)+)))('('(''((&'&&&&&&&&%&&&&&&&''&(&'&'''&'((*)))***+***++*+***+*++**+*+*+*+*+**++*+*+*+*+*+*+*+*)*()((((((((((((((''(''''''''''''('('((')(())))))*****+*+*+*,--------////2", saturday: "337:2---------+*+**((((((((((((************************************************************************)))))))))))))))))))****+*****+++------------////2", holiday: "337:2---------+*+**((((((((((((************************************************************************)))))))))))))))))))****+*****+++------------////2" }] },
];
export const JP_HOLIDAYS = new Set("2026-01-01 2026-01-12 2026-02-11 2026-02-23 2026-03-20 2026-04-29 2026-05-03 2026-05-04 2026-05-05 2026-05-06 2026-07-20 2026-08-11 2026-09-21 2026-09-22 2026-09-23 2026-10-12 2026-11-03 2026-11-23 2027-01-01 2027-01-11 2027-02-11 2027-02-23 2027-03-21 2027-03-22 2027-04-29 2027-05-03 2027-05-04 2027-05-05 2027-07-19 2027-08-11 2027-09-20 2027-09-23 2027-10-11 2027-11-03 2027-11-23".split(" "));

// ---- 호텔 탭 (대표 호텔, 가격·평점 수치는 넣지 않음) ----
export interface Hotel {
  id: string; name: string; area: string; tier: string; type: string; desc: string;
  query: string; lat: number; lng: number; image?: string;
}
export const HOTEL_AREAS = ['전체', '하카타', '텐진', '나카스', '기타'];
export const HOTEL_TYPES = ['전체 유형', '호텔', '레지던스', '캡슐'];
export const HOTELS: Hotel[] = [
  { id: 'blossom-hakata', name: 'JR큐슈 호텔 블라썸 하카타 센트럴', area: '하카타', tier: '중급', type: '호텔', desc: '하카타역 하카타구치에서 가까운 JR계열 호텔. 역 이동이 편해요.', query: 'JR九州ホテル ブラッサム博多中央', lat: 33.591, lng: 130.418, image: 'https://www.jrhotel-m.jp/hotel/fn03vd00000008ym-img/fn03vd00000008yz.png' },
  { id: 'nikko-fukuoka', name: '호텔 닛코 후쿠오카', area: '하카타', tier: '프리미엄', type: '호텔', desc: '하카타역 앞 대형 호텔. 레스토랑과 연회 시설이 갖춰져 있어요.', query: 'ホテル日航福岡', lat: 33.589, lng: 130.419, image: 'https://www.crossroadfukuoka.jp/storage/tourism_attractions/10523/responsive_images/tGkAFxT1v4J0wfUIBSFDyybIqxdbHbMpiz2M96GJ__1673_1116.jpg' },
  { id: 'miyako-hakata', name: '미야코 호텔 하카타', area: '하카타', tier: '프리미엄', type: '호텔', desc: '하카타역 치쿠시구치 바로 앞. 옥상 스파와 수영장이 특징이에요.', query: '都ホテル 博多', lat: 33.590, lng: 130.424, image: 'https://www.city.fukuoka.lg.jp/jutaku-toshi/kaihatsu/toshi/images/miyako_hotel_hakata1.jpg' },
  { id: 'forza-hakata', name: '호텔 포르자 하카타역 치쿠시구치', area: '하카타', tier: '가성비', type: '호텔', desc: '하카타역 동쪽 출구 근처 비즈니스 호텔. 가성비로 자주 꼽혀요.', query: 'ホテルフォルツァ博多駅筑紫口', lat: 33.589, lng: 130.423, image: 'https://mypage.atpress.ne.jp/attachments/iIEc0m57L8D0APcJhGuX.jpg?w=940&h=940&a=1' },
  { id: 'century-art', name: '호텔 센추리 아트', area: '하카타', tier: '가성비', type: '호텔', desc: '하카타역 치쿠시구치에서 도보권. 트윈룸 선택지가 있어요.', query: 'ホテル センチュリーアート 福岡', lat: 33.590, lng: 130.425, image: 'https://dom.jtb.co.jp/yado/photo2/XL/8/8115062/81150621000164631.jpg' },
  { id: 'sutton-hakata', name: '서튼 호텔 하카타 시티', area: '하카타', tier: '중급', type: '호텔', desc: '하카타역과 캐널시티 사이. 대욕장이 있는 호텔이에요.', query: 'Sutton Hotel Hakata City', lat: 33.588, lng: 130.417, image: 'https://cheapstayhotels.com/photo-data/photos/1080x700w//16898/1689843/1689843855.JPEG' },
  { id: 'dormy-gion', name: '도미인 하카타 기온', area: '하카타', tier: '중급', type: '호텔', desc: '기온역 근처, 천연온천 대욕장과 야식 라멘으로 유명해요.', query: 'ドーミーイン博多祇園', lat: 33.592, lng: 130.413, image: 'https://www.jmf-reit.com/portfolio/l7duob00000009iw-img/l7duob00000009j3.jpg' },
  { id: 'solaria-tenjin', name: '솔라리아 니시테츠 호텔 후쿠오카', area: '텐진', tier: '프리미엄', type: '호텔', desc: '텐진 솔라리아 플라자 위층. 쇼핑·맛집 동선이 좋아요.', query: 'ソラリア西鉄ホテル福岡', lat: 33.590, lng: 130.398, image: 'https://dom.jtb.co.jp/yado/photo2/XL/8/8115034/81150341300000029.jpg' },
  { id: 'resol-tenjin', name: '호텔 리솔 텐진', area: '텐진', tier: '가성비', type: '호텔', desc: '텐진역에서 가까운 비즈니스 호텔. 다이묘 거리도 도보권이에요.', query: 'ホテルリソル天神', lat: 33.589, lng: 130.398, image: 'https://nuitee-hotels.b-cdn.net/hotels/26640579.jpg?width=1200&height=800&quality=85&sharpen=true' },
  { id: 'jal-city-tenjin', name: '호텔 JAL 시티 후쿠오카 텐진', area: '텐진', tier: '중급', type: '호텔', desc: '텐진 중심부, 대욕장이 있는 호텔이에요.', query: 'ホテルJALシティ福岡 天神', lat: 33.588, lng: 130.397, image: 'https://s3-ap-northeast-1.amazonaws.com/l-ey-images/1500/150075/882760_20210608172628644.jpg' },
  { id: 'monterey-fukuoka', name: '호텔 몬토레 라 스루 후쿠오카', area: '텐진', tier: '중급', type: '호텔', desc: '텐진미나미역 근처, 유럽풍 인테리어와 대욕장이 특징이에요.', query: 'ホテルモントレ ラ・スール福岡', lat: 33.587, lng: 130.401, image: 'https://www.hotelmonterey.co.jp/img/hotelinfo/img_lsf.jpg' },
  { id: 'ritz-fukuoka', name: '리츠칼튼 후쿠오카', area: '텐진', tier: '럭셔리', type: '호텔', desc: '다이묘 가든시티 고층의 럭셔리 호텔. 텐진 전망이 좋아요.', query: 'ザ・リッツ・カールトン福岡', lat: 33.589, lng: 130.394, image: 'https://precious.ismcdn.jp/mwimgs/c/0/720mw/img_c04a1106bb9cb17d28c1747d2ee1dd8e472700.jpg' },
  { id: 'grand-hyatt', name: '그랜드 하얏트 후쿠오카', area: '나카스', tier: '프리미엄', type: '호텔', desc: '캐널시티 안에 있어 쇼핑과 야타이 동선이 편해요.', query: 'グランド ハイアット 福岡', lat: 33.590, lng: 130.411, image: 'https://www.rlx.jp/img/hotelpictures/RP24341_1042.jpg' },
  { id: 'okura-fukuoka', name: '호텔 오쿠라 후쿠오카', area: '나카스', tier: '프리미엄', type: '호텔', desc: '나카스카와바타역 직결. 강변 산책과 야타이가 가까워요.', query: 'ホテルオークラ福岡', lat: 33.594, lng: 130.405, image: 'https://rlx.jp/img/hotelpictures/RP24646_1001.jpg' },
  { id: 'resol-trinity', name: '호텔 리솔 트리니티 하카타', area: '나카스', tier: '중급', type: '호텔', desc: '나카스카와바타역 근처, 대욕장이 있는 호텔이에요.', query: 'ホテルリソルトリニティ博多', lat: 33.593, lng: 130.408, image: 'https://www.nta.co.jp/gallery/images/9140-710/0101222_l.jpg' },
  { id: 'millennials', name: '더 밀레니얼스 후쿠오카', area: '나카스', tier: '가성비', type: '캡슐', desc: '나카스의 캡슐형 스마트 스테이. 혼자 여행에 가성비가 좋아요.', query: 'The Millennials Fukuoka', lat: 33.595, lng: 130.405, image: 'https://ak-d.tripcdn.com/images/1mc7112000cz2163gCFA8_R_960_660_R5_D.jpg' },
  { id: 'with-style', name: '위드 더 스타일 후쿠오카', area: '기타', tier: '프리미엄', type: '호텔', desc: '하카타역 남쪽의 부티크 호텔. 조용한 분위기가 특징이에요.', query: 'WITH THE STYLE FUKUOKA', lat: 33.584, lng: 130.421, image: 'https://www.therealjapan.com/wp-content/uploads/2025/02/with-the-style-fukuoka-1.webp' },
  { id: 'hilton-seahawk', name: '힐튼 후쿠오카 시호크', area: '기타', tier: '프리미엄', type: '호텔', desc: '모모치 해변의 대형 리조트 호텔. 후쿠오카 타워와 가까워요.', query: 'ヒルトン福岡シーホーク', lat: 33.595, lng: 130.362, image: 'https://images.www.kateigaho.com/media/article/183499/images/editor/66801d4d124b63d3f3f841fdff4621b132b30ccd.jpg?d=820x547' },
  { id: 'tokyu-stay-tenjin', name: '도큐 스테이 후쿠오카 텐진', area: '텐진', tier: '중급', type: '레지던스', desc: '객실에 세탁기와 미니 주방이 있는 레지던스형 호텔. 장기 숙박에 편해요.', query: '東急ステイ福岡天神', lat: 33.586, lng: 130.397 },
  { id: 'mimaru-tenjin-south', name: '미마루 후쿠오카 텐진 사우스', area: '텐진', tier: '중급', type: '레지던스', desc: '주방과 거실이 있는 아파트먼트 호텔. 가족·그룹 숙박에 좋아요.', query: 'MIMARU福岡天神SOUTH', lat: 33.585, lng: 130.402 },
  { id: 'hotel-monte-hermana', name: '호텔 몬테 에르마나 후쿠오카', area: '하카타', tier: '가성비', type: '호텔', desc: '하카타역 근처 비즈니스 호텔. 대욕장이 있어요.', query: 'ホテルモンテエルマーナ福岡', lat: 33.589, lng: 130.421 },
];

// ---- 후쿠오카시 지하철 3개 노선 실제 선로·전 역 좌표 (공항선·하코자키선·나나쿠마선) ----
export interface SubwayGeoStation {
  code: string;
  name: string;
  jp: string;
  lat: number;
  lng: number;
}
export interface SubwayLineGeo {
  name: '공항선' | '하코자키선' | '나나쿠마선';
  color: string;
  stations: SubwayGeoStation[];
  /** 실제 지하 선로(도로·철도 축)를 따른 곡선 경로 좌표 */
  path: [number, number][];
}

export const SUBWAY_LINES_GEO: SubwayLineGeo[] = [
  {
    name: '공항선',
    color: '#f68b1e',
    stations: [
      { code: 'K01', name: '메이노하마', jp: '姪浜', lat: 33.5835, lng: 130.3250 },
      { code: 'K02', name: '무로미', jp: '室見', lat: 33.5844, lng: 130.3407 },
      { code: 'K03', name: '후지사키', jp: '藤崎', lat: 33.5837, lng: 130.3490 },
      { code: 'K04', name: '니시진', jp: '西新', lat: 33.5834, lng: 130.3596 },
      { code: 'K05', name: '도진마치', jp: '唐人町', lat: 33.5898, lng: 130.3712 },
      { code: 'K06', name: '오호리공원', jp: '大濠公園', lat: 33.5906, lng: 130.3792 },
      { code: 'K07', name: '아카사카', jp: '赤坂', lat: 33.5891, lng: 130.3897 },
      { code: 'K08', name: '텐진', jp: '天神', lat: 33.5913, lng: 130.3990 },
      { code: 'K09', name: '나카스카와바타', jp: '中洲川端', lat: 33.5947, lng: 130.4063 },
      { code: 'K10', name: '기온', jp: '祇園', lat: 33.5943, lng: 130.4139 },
      { code: 'K11', name: '하카타', jp: '博多', lat: 33.5902, lng: 130.4207 },
      { code: 'K12', name: '히가시히에', jp: '東比恵', lat: 33.5901, lng: 130.4337 },
      { code: 'K13', name: '후쿠오카공항', jp: '福岡空港', lat: 33.5973, lng: 130.4482 },
    ],
    path: [
      [33.5835, 130.3250], [33.5841, 130.3328], [33.5844, 130.3407],
      [33.5841, 130.3448], [33.5837, 130.3490], [33.5835, 130.3543],
      [33.5834, 130.3596], [33.5846, 130.3645], [33.5876, 130.3680],
      [33.5898, 130.3712], [33.5906, 130.3752], [33.5906, 130.3792],
      [33.5898, 130.3845], [33.5891, 130.3897], [33.5901, 130.3944],
      [33.5913, 130.3990], [33.5931, 130.4027], [33.5947, 130.4063],
      [33.5949, 130.4102], [33.5943, 130.4139], [33.5924, 130.4176],
      [33.5902, 130.4207], [33.5894, 130.4272], [33.5901, 130.4337],
      [33.5920, 130.4408], [33.5946, 130.4458], [33.5973, 130.4482],
    ],
  },
  {
    name: '하코자키선',
    color: '#0075c2',
    stations: [
      { code: 'H01', name: '나카스카와바타', jp: '中洲川端', lat: 33.5947, lng: 130.4063 },
      { code: 'H02', name: '고후쿠마치', jp: '呉服町', lat: 33.5973, lng: 130.4106 },
      { code: 'H03', name: '치요켄초구치', jp: '千代県庁口', lat: 33.6025, lng: 130.4137 },
      { code: 'H04', name: '마이다시큐다이뵤인마에', jp: '馬出九大病院前', lat: 33.6095, lng: 130.4176 },
      { code: 'H05', name: '하코자키미야마에', jp: '箱崎宮前', lat: 33.6164, lng: 130.4216 },
      { code: 'H06', name: '하코자키큐다이마에', jp: '箱崎九大前', lat: 33.6238, lng: 130.4241 },
      { code: 'H07', name: '가이즈카', jp: '貝塚', lat: 33.6322, lng: 130.4256 },
    ],
    path: [
      [33.5947, 130.4063], [33.5959, 130.4086], [33.5973, 130.4106],
      [33.5998, 130.4123], [33.6025, 130.4137], [33.6060, 130.4157],
      [33.6095, 130.4176], [33.6130, 130.4197], [33.6164, 130.4216],
      [33.6201, 130.4231], [33.6238, 130.4241], [33.6281, 130.4251],
      [33.6322, 130.4256],
    ],
  },
  {
    name: '나나쿠마선',
    color: '#009944',
    stations: [
      { code: 'N01', name: '하시모토', jp: '橋本', lat: 33.5553, lng: 130.3211 },
      { code: 'N02', name: '지로마루', jp: '次郎丸', lat: 33.5579, lng: 130.3316 },
      { code: 'N03', name: '가모', jp: '賀茂', lat: 33.5575, lng: 130.3408 },
      { code: 'N04', name: '노케', jp: '野芥', lat: 33.5552, lng: 130.3511 },
      { code: 'N05', name: '우메바야시', jp: '梅林', lat: 33.5529, lng: 130.3586 },
      { code: 'N06', name: '후쿠다이마에', jp: '福大前', lat: 33.5521, lng: 130.3662 },
      { code: 'N07', name: '나나쿠마', jp: '七隈', lat: 33.5567, lng: 130.3698 },
      { code: 'N08', name: '가나야마', jp: '金山', lat: 33.5625, lng: 130.3714 },
      { code: 'N09', name: '자야마', jp: '茶山', lat: 33.5698, lng: 130.3708 },
      { code: 'N10', name: '베후', jp: '別府', lat: 33.5754, lng: 130.3728 },
      { code: 'N11', name: '롯폰마츠', jp: '六本松', lat: 33.5778, lng: 130.3792 },
      { code: 'N12', name: '사쿠라자카', jp: '桜坂', lat: 33.5784, lng: 130.3886 },
      { code: 'N13', name: '야쿠인오도리', jp: '薬院大通', lat: 33.5801, lng: 130.3958 },
      { code: 'N14', name: '야쿠인', jp: '薬院', lat: 33.5818, lng: 130.4017 },
      { code: 'N15', name: '와타나베도리', jp: '渡辺通', lat: 33.5852, lng: 130.4034 },
      { code: 'N16', name: '텐진미나미', jp: '天神南', lat: 33.5889, lng: 130.4027 },
      { code: 'N17', name: '쿠시다진자마에', jp: '櫛田神社前', lat: 33.5913, lng: 130.4114 },
      { code: 'N18', name: '하카타', jp: '博多', lat: 33.5898, lng: 130.4201 },
    ],
    path: [
      [33.5553, 130.3211], [33.5570, 130.3264], [33.5579, 130.3316],
      [33.5580, 130.3362], [33.5575, 130.3408], [33.5564, 130.3460],
      [33.5552, 130.3511], [33.5540, 130.3549], [33.5529, 130.3586],
      [33.5520, 130.3624], [33.5521, 130.3662], [33.5536, 130.3688],
      [33.5567, 130.3698], [33.5596, 130.3710], [33.5625, 130.3714],
      [33.5662, 130.3711], [33.5698, 130.3708], [33.5730, 130.3714],
      [33.5754, 130.3728], [33.5769, 130.3758], [33.5778, 130.3792],
      [33.5782, 130.3840], [33.5784, 130.3886], [33.5792, 130.3923],
      [33.5801, 130.3958], [33.5809, 130.3988], [33.5818, 130.4017],
      [33.5835, 130.4029], [33.5852, 130.4034], [33.5872, 130.4031],
      [33.5889, 130.4027], [33.5907, 130.4068], [33.5913, 130.4114],
      [33.5908, 130.4158], [33.5898, 130.4201],
    ],
  },
];

// ---- JR·신칸센·니시테츠 실제 철도 축 선로 ----
export interface RailLineGeo {
  key: 'shinkansen' | 'jr' | 'nishitetsu';
  name: string;
  color: string;
  stops: string[];
  path: [number, number][];
}

export const RAIL_LINES_GEO: RailLineGeo[] = [
  {
    key: 'shinkansen',
    name: '산요 신칸센',
    color: '#0b3d91',
    stops: ['하카타', '고쿠라', '신시모노세키'],
    path: [
      [33.5902, 130.4207], [33.612, 130.442], [33.648, 130.478],
      [33.695, 130.535], [33.745, 130.610], [33.790, 130.695],
      [33.835, 130.785], [33.868, 130.845], [33.887, 130.883],
      [33.918, 130.916], [33.952, 130.942], [34.002, 130.949],
    ],
  },
  {
    key: 'jr',
    name: '가고시마 본선',
    color: '#e60012',
    stops: ['하카타', '요시즈카', '가시이', '아카마', '오리오', '구로사키', '고쿠라', '모지', '모지코'],
    path: [
      [33.5902, 130.4207], [33.606, 130.435], [33.633, 130.441],
      [33.659, 130.443], [33.702, 130.448], [33.748, 130.486],
      [33.782, 130.525], [33.805, 130.571], [33.828, 130.625],
      [33.850, 130.672], [33.865, 130.706], [33.865, 130.766],
      [33.876, 130.822], [33.887, 130.883], [33.904, 130.928],
      [33.920, 130.959], [33.934, 130.964], [33.944, 130.963],
    ],
  },
  {
    key: 'nishitetsu',
    name: '니시테츠 텐진오무타·다자이후선',
    color: '#0ea5e9',
    stops: ['니시테츠후쿠오카(텐진)', '야쿠인', '오하시', '니시테츠후쓰카이치', '다자이후'],
    path: [
      [33.5892, 130.3991], [33.5818, 130.4017], [33.5735, 130.4062],
      [33.5594, 130.4266], [33.5415, 130.4485], [33.5240, 130.4740],
      [33.5085, 130.4970], [33.4970, 130.5150], [33.5070, 130.5250],
      [33.5180, 130.5340],
    ],
  },
];

// ---- 추천 일정 프리셋 (1클릭 불러오기) ----
export interface PlanPreset {
  id: string;
  label: string;
  desc: string;
  plan: string[][];
}

export const PLAN_PRESETS: PlanPreset[] = [
  {
    id: 'classic-3d',
    label: '첫 방문 2박 3일',
    desc: '하카타·텐진·오호리·타워·다자이후 정석 코스',
    plan: [
      ['hakata-station', 'kushida', 'canal-city', 'food:신신 라멘 하카타역점', 'food:나카스 야타이'],
      ['dazaifu', 'tenjin-underground', 'daimyo', 'food:효탄스시', 'food:모츠나베 오오야마'],
      ['ohori', 'fukuoka-tower', 'food:REC 커피'],
    ],
  },
  {
    id: 'food-shop-3d',
    label: '맛집·쇼핑 2박 3일',
    desc: '텐진·다이묘·하카타 미식과 쇼핑 중심',
    plan: [
      ['hakata-station', 'canal-city', 'food:하카타 잇소우', 'food:야키니쿠 바쿠로 하카타점'],
      ['tenjin-underground', 'daimyo', 'kego-park', 'food:극미야', 'food:카페 델 솔', 'food:스시 사카바 사시스'],
      ['dessert', 'food:멘타이쥬', 'food:후글렌 후쿠오카'],
    ],
  },
  {
    id: 'suburb-4d',
    label: '근교 포함 3박 4일',
    desc: '시내 + 다자이후 + 유후인 온천 + 모지코',
    plan: [
      ['hakata-station', 'kushida', 'canal-city', 'food:모츠나베 오오야마'],
      ['dazaifu', 'tenjin-underground', 'food:텐푸라 히라오'],
      ['yufuin'],
      ['ohori', 'fukuoka-tower', 'food:이치란 본점'],
    ],
  },
  {
    id: 'mojiko-1d',
    label: '모지코·시모노세키 당일',
    desc: '아카마 신궁 · 칸몬 해저터널 · 모지코 레트로',
    plan: [
      ['akama', 'kanmon-tunnel', 'mojiko'],
    ],
  },
];



