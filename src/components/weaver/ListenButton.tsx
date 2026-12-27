"use client";

import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { useI18n } from "@/lib/i18n/context";
import { speakRecommendation, isSpeechSynthesisAvailable, stopSpeaking } from "@/lib/tts";

export function ListenButton({ text }: { text: string }) {
  const { lang, t } = useI18n();
  const [heard, setHeard] = useState("");
  const [status, setStatus] = useState("");
  useEffect(() => () => stopSpeaking(), [text, lang]);
  async function play() {
    if (!isSpeechSynthesisAvailable()) {
      setStatus(t("voice.notSupported"));
      return;
    }
    setStatus(t("voice.speaking"));
    try {
      await speakRecommendation(text, { languageCode: lang });
      setHeard(text);
      setStatus("");
    } catch {
      setStatus(t("voice.speakFailed"));
    }
  }
  return <div>
    <button type="button" className="loom-listen" onClick={play}><Volume2 aria-hidden />{t(heard === text ? "home.hearAgain" : "simple.listen")}</button>
    <span role="status" className="block text-sm">{status}</span>
  </div>;
}
