import { useEffect, useState } from "react";
import giranDrawing from "./assets/giran.svg";
import { DailyGame } from "./components/DailyGame";
import { PracticeGame } from "./components/PracticeGame";
import { SmartImage } from "./components/SmartImage";
import { puzzleNumber, utcDay } from "./game/daily";

/** Your screenshot is on top. If the file is missing, the browser shows the drawing. */
const SCENE = `url("${import.meta.env.BASE_URL}images/giran.webp"), url("${giranDrawing}")`;

type Mode = "daily" | "practice";

const MODES: { id: Mode; label: string }[] = [
  { id: "daily", label: "Denná hra" },
  { id: "practice", label: "Tréning" },
];

/** The current UTC day. Changes at midnight while the page is open. */
function useUtcDay(): number {
  const [day, setDay] = useState(() => utcDay());
  useEffect(() => {
    const timer = setInterval(() => setDay(utcDay()), 1000);
    return () => clearInterval(timer);
  }, []);
  return day;
}

export function App() {
  const [mode, setMode] = useState<Mode>("daily");
  const day = useUtcDay();

  return (
    <div className="mx-auto flex min-h-dvh max-w-4xl flex-col px-2 py-5 sm:px-4 sm:py-8">
      <div
        aria-hidden="true"
        className="scene"
        style={{ backgroundImage: SCENE }}
      />
      <h1
        aria-label="L2dle"
        className="mb-6 flex items-center justify-center gap-2.5 font-display text-[min(3rem,12.5vw)] leading-none text-[#f3ead2] drop-shadow-[0_2px_4px_rgb(0_0_0/0.8)] sm:gap-3.5 sm:text-6xl"
      >
        <SmartImage
          src={`${import.meta.env.BASE_URL}images/logo-l2.png`}
          alt=""
          className="-my-[0.3em] h-[1.6em] w-auto"
          // Without the file, the title is plain text.
          placeholder={<span className="flex h-full items-center">L2</span>}
        />
        <span aria-hidden="true">dle</span>
      </h1>
      <main className="window">
        <p className="window-title">
          {mode === "daily" ? `Denná hádanka #${puzzleNumber(day)}` : "Tréning"}
        </p>
        <div className="p-2 sm:p-4">
          <nav
            aria-label="Herný režim"
            className="flex gap-1 border-b border-bronze px-1"
          >
            {MODES.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={mode === id}
                onClick={() => setMode(id)}
                className="tab"
              >
                {label}
              </button>
            ))}
          </nav>
          <p className="mx-auto max-w-xl px-2 py-5 text-center text-balance">
            {mode === "daily"
              ? `Uhádni druhý prestup z Lineage 2, hádanka #${puzzleNumber(day)}. Dnes majú všetci rovnakú classu.`
              : "Uhádni náhodnú 2nd class z Lineage 2. Tréning nemení tvoju sériu."}
          </p>
          {mode === "daily" ? (
            <DailyGame key={day} day={day} />
          ) : (
            <PracticeGame />
          )}
        </div>
      </main>
      <footer className="mt-auto pt-10 text-center text-sm [text-shadow:0_1px_2px_#000,0_0_4px_#000]">
        Fanúšikovský projekt hráča mdfk, nie je spojený s NCSoft.
      </footer>
    </div>
  );
}
