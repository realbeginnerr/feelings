import type { Quote, Tag } from "./domain";

type Category = {
  id: string;
  nameKo: string;
  nameEn: string;
  keywords: string[];
  // 키워드와 상관없이 이 묶음에만 보여 줄 문장 id.
  quotes?: string[];
};
// 방문자 화면에서 내린 문장. 저장된 데이터는 지우지 않는다.
const hidden = new Set([
  "af2f15d2-2c54-4f9c-96df-89aecd255745", // 직업은 사라진다
  "b8438645-a9f6-4abe-8bf7-aadafe7fbad7", // 욕망은 계약이다
]);
// 방문자에게는 세부 감정 키워드 대신 아래 묶음을 보여 준다.
// 저장된 데이터는 그대로 두고 화면에서만 바꾼다. 한 키워드가 여러 묶음에 속할 수 있다.
export const categories: Category[] = [
  {
    id: "category-anxiety",
    nameKo: "불안, 두려움",
    nameEn: "Anxiety, fear",
    keywords: [
      "걱정",
      "불안",
      "두려움",
      "공포",
      "당황스러움",
      "압박감",
      "스트레스",
      "조급함",
      "완벽주의",
    ],
  },
  {
    id: "category-sadness",
    nameKo: "슬픔, 상실, 우울",
    nameEn: "Sadness, loss, depression",
    keywords: ["우울", "외로움", "고립", "절망", "상처", "결핍", "무기력", "무덤덤"],
  },
  {
    id: "category-anger",
    nameKo: "분노, 짜증",
    nameEn: "Anger, irritation",
    keywords: ["미움", "스트레스", "상처"],
  },
  {
    id: "category-shame",
    nameKo: "수치심, 자기비난",
    nameEn: "Shame, self-blame",
    keywords: ["수치심", "망신", "자책", "열등감", "완벽주의", "자부심"],
  },
  {
    id: "category-guilt",
    nameKo: "죄책감, 후회",
    nameEn: "Guilt, regret",
    keywords: ["죄책감", "자책"],
  },
  {
    id: "category-disappointment",
    nameKo: "실망, 좌절",
    nameEn: "Disappointment, frustration",
    keywords: ["실망", "좌절감", "절망", "무기력"],
  },
  {
    id: "category-envy",
    nameKo: "질투, 소외감",
    nameEn: "Envy, feeling left out",
    keywords: [
      "시기",
      "비교",
      "열등감",
      "결핍",
      "욕구욕망",
      "외로움",
      "고립",
      "거절",
      "인간관계",
    ],
  },
  {
    id: "category-aversion",
    nameKo: "혐오, 거부감",
    nameEn: "Aversion, rejection",
    keywords: ["미움", "거절", "인간관계"],
  },
  {
    id: "category-cheer",
    nameKo: "화이팅",
    nameEn: "Cheer up",
    keywords: [],
    quotes: [
      "97e6f8c3-dbb3-4655-87c3-2cafa6e22e47", // 매일 거절 당하기
      "4848a114-bb43-4651-bec7-20168d3e3a0b", // 무릎이 덜덜 떨려도
      "f74935c6-5f81-4ffa-8bf4-50702260b986", // 압도적인 볼륨
      "e68487a2-1ddf-4b69-920a-04a0f1988e80", // 고수는 운동한다
      "ab7d6126-d5b0-442e-9899-5dadb062e5c6", // 일단 해보는 사람
      "ea09b025-728f-4347-bd90-e3591701b01d", // 성공의 첫번째 단계
      "cd50bcf2-cafa-4a9c-8f79-b2a780c75ed9", // 뇌의 에너지
      "8514416b-6879-46ba-83ca-f5c6e62dc2de", // 착한데 기센 사람
      "d4b79a51-a398-4844-8aa6-118eeadae1e9", // 하나를 오래하면
      "d269db39-9cf5-4233-b0e8-1d1990c610ab", // 망한다는 공포 대신
    ],
  },
  {
    id: "category-comfort",
    nameKo: "위로, 공감",
    nameEn: "Comfort, empathy",
    keywords: [],
    quotes: [
      "a8bd21d0-795c-4be5-9539-dbc09266b853", // 부모의 기분을 살피며
      "dd1d7b7e-4765-4022-8b28-db489d417930", // 너의 무례함을
      "50e5ff71-2950-4813-92b0-338134a4e414", // 결혼은 선택이다
      "2a782c3b-976b-4b90-9dbf-afdfce97f705", // 꿈 이루는 방법
    ],
  },
  {
    id: "category-etc",
    nameKo: "기타",
    nameEn: "Others",
    keywords: [],
    quotes: [
      "ee6080b5-f9ff-4f09-abc4-95cf0038e5d2", // 내성적보다 내향적
      "9600777e-e72d-4ed3-a316-b06c8ea57c16", // 퍼스널 브랜딩
    ],
  },
];

export function categorize({
  quotes,
  tags,
}: {
  quotes: Quote[];
  tags: Tag[];
}): { quotes: Quote[]; tags: Tag[] } {
  const active = tags.filter((tag) => tag.isActive),
    // 키워드 id마다 속한 묶음 id. 표에 없는 새 키워드는 그대로 남겨 사라지지 않게 한다.
    moved = new Map(
      active.map((tag) => {
        const ids = categories
          .filter((c) => c.keywords.includes(tag.nameKo))
          .map((c) => c.id);
        return [tag.id, ids.length ? ids : [tag.id]] as const;
      }),
    ),
    placed = new Map(
      categories.flatMap((c) => (c.quotes ?? []).map((id) => [id, c.id])),
    ),
    mapped = quotes
      .filter((quote) => !hidden.has(quote.id))
      .map((quote) => ({
        ...quote,
        emotionTagIds: placed.has(quote.id)
          ? [placed.get(quote.id)!]
          : [
              ...new Set(
                quote.emotionTagIds.flatMap((id) => moved.get(id) ?? []),
              ),
            ],
      })),
    count = (id: string) =>
      mapped.filter((q) => q.emotionTagIds.includes(id)).length;
  const grouped = categories.flatMap((category, i) => {
    const members = active.filter((tag) =>
      category.keywords.includes(tag.nameKo),
    );
    if (!members.length && !count(category.id)) return [];
    return [
      {
        id: category.id,
        nameKo: category.nameKo,
        nameEn: category.nameEn,
        big3Ids: [...new Set(members.flatMap((tag) => tag.big3Ids))],
        isActive: true,
        quoteCount: count(category.id),
        // 정한 번호 순서대로 보여 준다.
        popularityRank: i,
      },
    ];
  });
  const rest = active.filter((tag) => moved.get(tag.id)?.[0] === tag.id);
  return { quotes: mapped, tags: [...grouped, ...rest] };
}
