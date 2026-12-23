import { useContext } from "react";
import { LanguageContext, type Language } from "./language";
const en: Record<string, string> = {
  "동일한 문장이 이미 있어요.": "This quote already exists.",
  "문장을 저장했어요.": "Quote saved.",
  "5MB 이하의 CSV 파일을 선택해 주세요.":
    "Choose a CSV file smaller than 5 MB.",
  "문장 관리": "Manage quotes",
  문장: "Quotes ",
  "개 · 공개": " · Published ",
  개: "",
  "관리 메뉴": "Administration",
  "감정 태그": "Emotion tags",
  "CSV 가져오기": "Import CSV",
  "문장 검색": "Search quotes",
  "문장 또는 감정 검색": "Search by text or emotion",
  "공개 상태": "Visibility",
  "전체 상태": "All statuses",
  공개: "Public",
  비공개: "Private",
  감정: "Emotion",
  "전체 감정": "All emotions",
  "문장 등록 +": "Add quote +",
  "삭제된 감정": "Deleted emotion",
  수정: "Edit",
  "이 문장을 삭제할까요? 삭제 후 복구할 수 없어요.":
    "Delete this quote? This cannot be undone.",
  삭제: "Delete",
  "표시할 문장이 없어요.": "No quotes to display.",
  "Big 3는 나중에 지정할 수 있어요. 연결된 문장이 있으면 감정을 먼저 재지정해 주세요.":
    "You can assign Big 3 later. Reassign linked quotes before deleting an emotion.",
  "감정 추가 +": "Add emotion +",
  "Big 3 미지정": "Big 3 unassigned",
  "· 문장": " · Quotes ",
  "개 ·": " · ",
  활성: "Active",
  비활성: "Inactive",
  "연결된 문장의 감정을 먼저 재지정해 주세요.":
    "Reassign the emotions of linked quotes first.",
  "‘{0}’ 감정을 삭제할까요?": "Delete the emotion “{0}”?",
  "CSV에서 문장 가져오기": "Import quotes from CSV",
  "문장과 감정 키워드를 그대로 가져와요. 감정이 있으면 바로 공개하고, 감정이 없으면 비공개 초안으로 저장해요.":
    "Original text and emotion keywords are preserved. Quotes with emotions are published; untagged quotes become private drafts.",
  "CSV 파일 선택": "Choose CSV file",
  "UTF-8 CSV · 최대 5MB · XLSX 지원은 다음 단계에서 추가해요.":
    "UTF-8 CSV · Up to 5 MB · XLSX support is planned for the next phase.",
  총: "Total ",
  "개 · 오류": " · Errors ",
  "개 · 경고": " · Warnings ",
  "매핑: 문장 → 원문 / 해소 대상 감정 → 감정 태그":
    "Mapping: 문장 → Original text / 해소 대상 감정 → Emotion tags",
  "새 감정의 Big 3와 영어 이름은 미지정으로 두어요. 원문 언어는 아래에서 확인해 주세요.":
    "New emotions have no Big 3 mapping or English name. Confirm each quote’s language below.",
  행: " row",
  "감정 없음": "No emotions",
  "원본 Big 3:": "Imported Big 3: ",
  정상: "Valid",
  "원문 언어": "Original language",
  미확인: "Unreviewed",
  한국어: "Korean",
  영어: "English",
  기타: "Other",
  선택한: "Selected ",
  "개 문장을 등록해요. 언어 미확인 문장은 원문 그대로 표시해요.":
    " quotes will be imported. Quotes with unconfirmed languages retain their original text.",
  "{0}개의 문장을 등록했어요.": "Imported {0} quotes.",
  "등록 중…": "Importing…",
  "확인 후 등록": "Confirm import",
  등록: "Add",
  원문: "Original text",
  "한국어 번역": "Korean translation",
  "영어 번역": "English translation",
  "저자 / 발언자": "Author / speaker",
  출처명: "Source title",
  "출처 URL": "Source URL",
  출처: "Source",
  "사람·책·방송 이름은 원문 대신 여기에":
    "Put names of people, books or shows here, not in the text",
  "본문은 ‘문장’ 열, 출처는 ‘출처’ 열에 따로 적어 주세요. (선택: ‘출처 URL’ 열)":
    "Put the text in the 문장 column and its source in the 출처 column. (Optional: 출처 URL)",
  " (비활성)": " (inactive)",
  없음: "None",
  "공개 허용": "Publication approved",
  "공개 제한": "Restricted",
  취소: "Cancel",
  "저장 중…": "Saving…",
  저장: "Save",
  "감정 이름을 입력해 주세요.": "Enter an emotion name.",
  "이미 등록된 감정 이름이에요.": "This emotion name already exists.",
  "감정을 저장했어요.": "Emotion saved.",
  "감정 태그 편집": "Edit emotion tag",
  "한국어 이름": "Korean name",
  "영어 이름": "English name",
  "Big 3 연결": "Big 3 mapping",
  "활성 · 사용자에게 표시": "Active · visible to visitors",
  "연결된 문장": "Linked quotes ",
  "빈 문장": "Empty quote",
  "중복 문장": "Duplicate quote",
  "20,000자 초과": "Over 20,000 characters",
  "알 수 없는 Big 3": "Unknown Big 3 value",
  "감정 없음 · 비공개 초안": "No emotions · private draft",
  "신규 감정 · Big 3 미지정": "New emotion · Big 3 unassigned",
  "원본 Big 3와 태그 분류 불일치": "Imported Big 3 differs from tag mappings",
  "문장 원문을 입력해 주세요.": "Enter the original quote.",
  "문장은 20,000자 이내로 입력해 주세요.":
    "Quotes must be at most 20,000 characters.",
  "공개하려면 감정을 하나 이상 지정해 주세요.":
    "Assign at least one emotion before publishing.",
  "공개하려면 공개 허용 상태를 확인해 주세요.":
    "Approve publication before making this quote public.",
  "올바른 출처 URL을 입력해 주세요.": "Enter a valid source URL.",
  "출처는 HTTP 또는 HTTPS 링크만 사용할 수 있어요.":
    "Source links must use HTTP or HTTPS.",
  "Firebase 연결 설정이 필요해요.":
    "Firebase connection settings are required.",
  "지정된 관리자 계정만 로그인할 수 있어요.":
    "Only the designated administrator can sign in.",
  "Firebase 설정 후 관리자 기능을 사용할 수 있어요.":
    "Connect Firebase to use administrator features.",
  "삭제된 감정이 있어요. 새로고침 후 다시 시도해 주세요.":
    "An emotion has been removed. Refresh and try again.",
  "등록할 새 문장이 없어요.": "There are no new quotes to import.",
  "이미 등록된 문장이에요. 중복 등록하지 않았어요.":
    "These quotes are already registered. No duplicates were added.",
  "문자 인코딩을 확인해 주세요. UTF-8 CSV로 저장한 뒤 다시 시도해 주세요.":
    "Save the CSV using UTF-8 encoding and try again.",
  "필수 열이 없어요. ‘문장 / 해소 대상 감정’ 또는 ‘문장 내용 / 구체적 키워드’를 사용해 주세요.":
    "Required columns are missing. Use “문장 / 해소 대상 감정” or “문장 내용 / 구체적 키워드”.",
};
export function adminText(
  key: string,
  language: Language,
  params: unknown[] = [],
) {
  let text = language === "en" ? (en[key] ?? key) : key;
  params.forEach((value, i) => {
    text = text.replaceAll("{" + i + "}", String(value));
  });
  return text;
}
export function useAdminText() {
  const language = useContext(LanguageContext);
  return (key: string, params?: unknown[]) => adminText(key, language, params);
}
export function localizeError(message: string, language: Language) {
  if (language === "ko") return message;
  return (
    en[message] ||
    (/[가-힣]/.test(message)
      ? "Unable to complete this action. Check the input and try again."
      : message)
  );
}
