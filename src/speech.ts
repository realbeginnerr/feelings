import { type Language } from "./language";

// 브라우저 읽어주기. 지원하지 않거나 실패하면 화면 글자만으로 진행한다.
// 읽기를 시작하면 true. onEnd는 다 읽었거나 중간에 끊겼을 때 불린다.
export function speak(text: string, language: Language, onEnd?: () => void) {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return false;
    const lang = language === "en" ? "en-US" : "ko-KR";
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.9;
    const voice = synth
      .getVoices()
      .find((v) => v.lang.replace("_", "-") === lang);
    if (voice) utterance.voice = voice;
    if (onEnd) utterance.onend = utterance.onerror = () => onEnd();
    synth.cancel();
    synth.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
export function stopSpeaking() {
  try {
    window.speechSynthesis?.cancel();
  } catch {}
}
