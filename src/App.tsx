import { useEffect, useState } from "react";
import giranDrawing from "./assets/giran.svg";
import { CLASS_GAME, ITEM_GAME } from "./catalogs";
import { LoginPage } from "./components/LoginPage";
import { MainGame } from "./components/MainGame";
import { PracticeGame } from "./components/PracticeGame";
import { SmartImage } from "./components/SmartImage";
import type { Catalog, Entry } from "./game/catalog";
import {
  loadGame,
  loadUsername,
  saveGame,
  saveUsername,
} from "./game/storage";

/** Your screenshot is on top. If the file is missing, the browser shows the drawing. */
const SCENE = `url("${import.meta.env.BASE_URL}images/giran.webp"), url("${giranDrawing}")`;

type Mode = "classes" | "items" | "practice";

const MODES: { id: Mode; label: string }[] = [
  { id: "classes", label: "Classy" },
  { id: "items", label: "Itemy" },
  { id: "practice", label: "Tréning" },
];

function useGame<T extends Entry>(catalog: Catalog<T>) {
  const [game, setGame] = useState(() => loadGame(catalog));
  useEffect(() => saveGame(catalog, game), [catalog, game]);
  return [game, setGame] as const;
}

export function App() {
  const [username, setUsername] = useState(loadUsername);

  function changeUser(name: string | null) {
    saveUsername(name);
    setUsername(name);
  }

  return username === null ? (
    <LoginPage onLogin={changeUser} />
  ) : (
    <GamePage username={username} onLogout={() => changeUser(null)} />
  );
}

interface GamePageProps {
  username: string;
  onLogout: () => void;
}

function GamePage({ username, onLogout }: GamePageProps) {
  const [mode, setMode] = useState<Mode>("classes");
  const [classGame, setClassGame] = useGame(CLASS_GAME);
  const [itemGame, setItemGame] = useGame(ITEM_GAME);

  return (
    <div className="mx-auto flex min-h-dvh max-w-4xl flex-col px-2 py-5 sm:px-4 sm:py-8">
      <div
        aria-hidden="true"
        className="scene"
        style={{ backgroundImage: SCENE }}
      />
      <p className="mb-4 flex items-center justify-end gap-3 text-sm [text-shadow:0_1px_2px_#000,0_0_4px_#000]">
        <span className="font-bold text-gold">{username}</span>
        <button
          type="button"
          onClick={onLogout}
          className="underline underline-offset-2 hover:text-gold"
        >
          Odhlásiť sa
        </button>
      </p>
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
          {mode === "practice" && "Tréning"}
          {mode === "classes" && `Hádanka #${classGame.puzzle}`}
          {mode === "items" && `Hádanka #${itemGame.puzzle}`}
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
            {mode === "classes" && CLASS_GAME.text.intro}
            {mode === "items" && ITEM_GAME.text.intro}
            {mode === "practice" &&
              "Uhádni náhodnú 2nd class z Lineage 2. Tréning nemení tvoje štatistiky."}
          </p>
          {mode === "classes" && (
            <MainGame
              key={`classes-${classGame.puzzle}`}
              catalog={CLASS_GAME}
              game={classGame}
              onChange={setClassGame}
            />
          )}
          {mode === "items" && (
            <MainGame
              key={`items-${itemGame.puzzle}`}
              catalog={ITEM_GAME}
              game={itemGame}
              onChange={setItemGame}
            />
          )}
          {mode === "practice" && <PracticeGame catalog={CLASS_GAME} />}
        </div>
      </main>
      <footer className="mt-auto pt-10 text-center text-sm [text-shadow:0_1px_2px_#000,0_0_4px_#000]">
        Fanúšikovský projekt hráča mdfk, nie je spojený s NCSoft.
      </footer>
    </div>
  );
}
