import { useState } from "react";
import giranDrawing from "./assets/giran.svg";
import { CLASS_GAME, ITEM_GAME } from "./catalogs";
import { EnchantPage } from "./components/EnchantPage";
import { LoginPage } from "./components/LoginPage";
import { MainGame } from "./components/MainGame";
import { MenuMusic } from "./components/MenuMusic";
import { MusicGame } from "./components/MusicGame";
import { PracticeGame } from "./components/PracticeGame";
import { Scoreboard } from "./components/Scoreboard";
import { ServerSelect } from "./components/ServerSelect";
import { SkillGame } from "./components/SkillGame";
import { SmartImage } from "./components/SmartImage";
import { isWin } from "./game/catalog";
import { MODES, type Mode } from "./game/modes";
import { nextUnsolvedMode, startCurrentPuzzle } from "./game/nextMode";
import { recordScore, type ScoreMode } from "./game/scores";
import { loadUsername, saveUsername } from "./game/storage";
import { useGame } from "./game/useGame";

/** Your screenshot is on top. If the file is missing, the browser shows the drawing. */
const SCENE = `url("${import.meta.env.BASE_URL}images/giran.webp"), url("${giranDrawing}")`;

export function App() {
  const [username, setUsername] = useState(loadUsername);
  const [mode, setMode] = useState<Mode>("classes");
  const [playing, setPlaying] = useState(false);
  const [enchanting, setEnchanting] = useState(false);

  function changeUser(name: string | null) {
    saveUsername(name);
    setUsername(name);
  }

  function logout() {
    setPlaying(false);
    setEnchanting(false);
    changeUser(null);
  }

  if (username !== null && enchanting) {
    return (
      <EnchantPage
        username={username}
        scene={SCENE}
        onBack={() => setEnchanting(false)}
      />
    );
  }
  if (username === null || !playing) {
    return (
      <>
        {username === null ? (
          <LoginPage onLogin={changeUser} />
        ) : (
          <ServerSelect
            initialMode={mode}
            onSelect={(selected) => {
              setMode(selected);
              setPlaying(true);
            }}
            onEnchant={() => setEnchanting(true)}
            onCancel={logout}
          />
        )}
        {/* One element for both pages, so the music does not start again after the login. */}
        <MenuMusic />
      </>
    );
  }
  return (
    <GamePage
      // Each mode starts with a clean state. Without the key, a win would also count in the next mode.
      key={mode}
      mode={mode}
      username={username}
      onChangeMode={() => setPlaying(false)}
      onEnchant={() => setEnchanting(true)}
      onNextMode={(next) => {
        startCurrentPuzzle(next);
        setMode(next);
        window.scrollTo?.({ top: 0 });
      }}
      onLogout={logout}
    />
  );
}

interface GamePageProps {
  mode: Mode;
  username: string;
  onChangeMode: () => void;
  onEnchant: () => void;
  onNextMode: (mode: ScoreMode) => void;
  onLogout: () => void;
}

function GamePage({
  mode,
  username,
  onChangeMode,
  onEnchant,
  onNextMode,
  onLogout,
}: GamePageProps) {
  const [classGame, setClassGame] = useGame(CLASS_GAME, (guess, answer) =>
    isWin(CLASS_GAME, guess, answer),
  );
  const [itemGame, setItemGame] = useGame(ITEM_GAME, (guess, answer) =>
    isWin(ITEM_GAME, guess, answer),
  );
  const [win, setWin] = useState<{ guesses: number } | null>(null);

  function onWin(guesses: number) {
    if (mode === "practice") return;
    recordScore(mode, username, guesses);
    setWin({ guesses });
  }

  const nextMode = mode === "practice" ? null : nextUnsolvedMode(mode);
  const nextModeButton = nextMode && (
    <div>
      <button
        type="button"
        className="button"
        onClick={() => onNextMode(nextMode)}
      >
        Ďalší mód: {MODES.find(({ id }) => id === nextMode)?.label}
      </button>
    </div>
  );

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
          onClick={onChangeMode}
          className="underline underline-offset-2 hover:text-gold"
        >
          Výber módu
        </button>
        <button
          type="button"
          onClick={onEnchant}
          className="underline underline-offset-2 hover:text-gold"
        >
          Enchant
        </button>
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
      {/* The blur of each window makes a stacking context, so lift this one: its list must cover the scoreboard. */}
      <main className="window relative z-10">
        <p className="window-title">
          {mode === "practice" && "Tréning"}
          {mode === "music" && "Hudba miest"}
          {mode === "skills" && "Skill a classa"}
          {mode === "classes" && `Hádanka #${classGame.puzzle}`}
          {mode === "items" && `Hádanka #${itemGame.puzzle}`}
        </p>
        <div className="p-2 sm:p-4">
          <p className="mx-auto max-w-xl px-2 py-5 text-center text-balance">
            {mode === "classes" && CLASS_GAME.text.intro}
            {mode === "items" && ITEM_GAME.text.intro}
            {mode === "music" &&
              "Vypočuj si hudbu a uhádni, v ktorom meste hrá."}
            {mode === "skills" &&
              "Uhádni, ktorá classa má tento aktívny skill."}
            {mode === "practice" &&
              "Uhádni náhodnú 2nd class z Lineage 2. Tréning nemení tvoje štatistiky."}
            {mode !== "practice" && (
              <span className="mt-1.5 block text-sm text-label">
                Všetci hráči hádajú to isté. Nová hádanka začína každý deň o
                polnoci UTC.
              </span>
            )}
          </p>
          {mode === "classes" && (
            <MainGame
              key={`classes-${classGame.puzzle}`}
              catalog={CLASS_GAME}
              game={classGame}
              onChange={setClassGame}
              onWin={onWin}
            >
              {nextModeButton}
            </MainGame>
          )}
          {mode === "items" && (
            <MainGame
              key={`items-${itemGame.puzzle}`}
              catalog={ITEM_GAME}
              game={itemGame}
              onChange={setItemGame}
              onWin={onWin}
            >
              {nextModeButton}
            </MainGame>
          )}
          {mode === "music" && (
            <MusicGame onWin={onWin}>{nextModeButton}</MusicGame>
          )}
          {mode === "skills" && (
            <SkillGame onWin={onWin}>{nextModeButton}</SkillGame>
          )}
          {mode === "practice" && <PracticeGame catalog={CLASS_GAME} />}
        </div>
      </main>
      {mode !== "practice" && (
        <Scoreboard mode={mode} username={username} win={win} />
      )}
      <footer className="mt-auto pt-10 text-center text-sm [text-shadow:0_1px_2px_#000,0_0_4px_#000]">
        Fanúšikovský projekt hráča mdfk, nie je spojený s NCSoft.
      </footer>
    </div>
  );
}
