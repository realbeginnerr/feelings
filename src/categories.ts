import type { Quote, Tag } from "./domain";
import { withoutDuplicates } from "./duplicates";

// 방문자에게는 세부 감정 키워드 대신 8개 묶음을 보여 준다.
// 저장된 데이터는 그대로 두고 화면에서만 바꾼다. 한 키워드가 여러 묶음에 속할 수 있다.
export const categories = [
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
    mapped = withoutDuplicates(quotes).map((quote) => ({
      ...quote,
      emotionTagIds: [
        ...new Set(quote.emotionTagIds.flatMap((id) => moved.get(id) ?? [])),
      ],
    })),
    count = (id: string) =>
      mapped.filter((q) => q.emotionTagIds.includes(id)).length;
  const grouped = categories.flatMap((category, i) => {
    const members = active.filter((tag) =>
      category.keywords.includes(tag.nameKo),
    );
    if (!members.length) return [];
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
