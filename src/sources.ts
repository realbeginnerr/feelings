// 문장 안에 섞여 있는 출처(작가, 방송, 책 등)를 화면에서만 떼어 낸다. 저장된 문장은 바꾸지 않는다.
// 새 문장은 관리자 화면의 저자·출처 칸에 적는 것이 기준이다.

// '이름: 문장'처럼 앞에 붙거나 '문장. 이름'처럼 뒤에 붙는 출처. 콜론이 있어도 제목인 문장이 있어 이름을 정해 둔다.
const names = [
  "주언규 PD",
  "미스터 비스트",
  "윈스턴 처칠",
  "알렉스 호르모지",
  "인스타그램에서 본 어느 큰 부자가 한 말",
  "인스타그램에서 어느 1950년대생 아빠가 한 말",
  "어느 정신과 의사쌤의 말",
  "유퀴즈",
  "최인아",
];

const escape = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const any = names.map(escape).join("|");
const leadingUrl = /^\s*(https?:\/\/[\x21-\x7e]+)\s*/;
const leadingName = new RegExp(`^\\s*(${any})\\s*:\\s*`);
const trailingName = new RegExp(`(?<=[.!?])\\s+(${any})\\s*$`);
// 끝에 ' - 이름'으로 적은 출처는 이름을 정해 두지 않아도 알아본다.
const trailingDash = /\s+[-–—]\s*([^-–—.!?\n]{2,20}?)\s*$/;

// 문장 끝에 마침표가 빠졌으면 화면에서만 붙인다. '…다.)'처럼 따옴표·괄호 안에서 끝난 문장은 그대로 둔다.
export function withPeriod(value: string) {
  // \uFFFC는 다른 앱에서 붙여 넣을 때 따라오는 보이지 않는 글자다.
  const text = value.replace(/[\s\uFFFC]+$/, "");
  return !text || /[.!?…。]["'”’)\]」』]*$/.test(text) ? text : `${text}.`;
}

export function splitSource(original: string) {
  let text = original,
    url = "",
    source = "";
  const link = text.match(leadingUrl);
  if (link) {
    url = link[1];
    text = text.slice(link[0].length);
  }
  const lead = text.match(leadingName);
  if (lead) {
    source = lead[1];
    text = text.slice(lead[0].length);
  } else {
    const tail = text.match(trailingDash) || text.match(trailingName);
    if (tail) {
      source = tail[1];
      text = text.slice(0, tail.index);
    }
  }
  // 떼어 낸 뒤 남는 문장이 없으면 원래대로 보여 준다.
  if (!text.trim()) return { text: original, source: "", url: "" };
  return { text: text.trim(), source, url };
}
