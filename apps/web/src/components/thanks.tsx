const thanks = [
  { lang: "en", text: "Thank you" },
  { lang: "ja", text: "ありがとう" },
  { lang: "zh-Hant", text: "謝謝" },
  { lang: "ko", text: "감사합니다" },
  { lang: "fr", text: "Merci" },
  { lang: "es", text: "Gracias" },
  { lang: "de", text: "Danke" },
  { lang: "it", text: "Grazie" },
] as const;

const dots = 3;

const HOLD_S = 2.4;

function delay(index: number, count: number) {
  return { animationDelay: `${(index - count) * HOLD_S}s` };
}

export function Thanks() {
  return (
    <footer className="mx-2.5 flex items-center justify-between gap-6 px-6 py-16 text-ink wide:mx-auto wide:w-frame wide:px-12 wide:py-20">
      <span aria-hidden="true" className="flex items-center">
        {Array.from({ length: dots }, (_, index) => (
          <span
            key={index}
            style={delay(index, dots)}
            className="relative -ml-1.5 size-5 animate-thanks-dot rounded-full border-2 border-stage bg-ink-dim bg-clip-padding first:z-1 first:ml-0 first:bg-ink motion-reduce:animate-none"
          />
        ))}
      </span>

      <p className="grid justify-items-end text-heading font-medium">
        {thanks.map((word, index) => (
          <span
            key={word.lang}
            lang={word.lang}
            aria-hidden="true"
            style={delay(index, thanks.length)}
            className="col-start-1 row-start-1 animate-thanks-word opacity-0 first-of-type:opacity-100 motion-reduce:animate-none"
          >
            {word.text}
          </span>
        ))}
        <span className="sr-only">Thank you</span>
      </p>
    </footer>
  );
}
