import { type Language } from "./language";

// 브라우저 읽어주기. 지원하지 않거나 실패하면 화면 글자만으로 진행한다.
export function speak(text: string, language: Language) {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const lang = language === "en" ? "en-US" : "ko-KR";
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.9;
    const voice = synth
      .getVoices()
      .find((v) => v.lang.replace("_", "-") === lang);
    if (voice) utterance.voice = voice;
    synth.cancel();
    synth.speak(utterance);
  } catch {}
}
export function stopSpeaking() {
  try {
    window.speechSynthesis?.cancel();
  } catch {}
}
