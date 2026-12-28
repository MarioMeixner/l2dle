import { useEffect, useRef, useState, type ReactNode } from 'react'
import { CLASSES, findClass, getClass } from '../data/classes'
import { findSkill, type Skill } from '../data/skills'
import { puzzleNumber, puzzleRound } from '../game/puzzle'
import { isSkillClass, SKILL_SOURCE } from '../game/skills'
import { newGame, type MainGame } from '../game/storage'
import { useGame } from '../game/useGame'
import { ChoiceGrid } from './ChoiceGrid'
import { ClassIcon } from './ClassIcon'
import { NextPuzzle } from './NextPuzzle'
import { SkillIcon } from './SkillIcon'
import { VictoryCard } from './VictoryCard'

const CHOICES = CLASSES.toSorted((a, b) => a.name.localeCompare(b.name)).map((entry) => ({
  slug: entry.slug,
  name: entry.name,
  icon: <ClassIcon entry={entry} className="slot size-9 shrink-0" />,
}))

interface RoundProps {
  skill: Skill
  game: MainGame
  onGuess: (slug: string) => void
  onNext: () => void
  children?: ReactNode
}

function Round({ skill, game, onGuess, onNext, children }: RoundProps) {
  const { guesses } = game
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [last, setLast] = useState<string | null>(null)
  const solved = guesses.includes(skill.classSlug)
  const lastClass = last ? findClass(last) : undefined

  // The class buttons are disabled after a win, so move the focus to the result.
  useEffect(() => {
    if (solved && last) headingRef.current?.focus()
  }, [solved, last])

  return (
    <div className="flex flex-col gap-5">
      <div className="well mx-auto flex w-full max-w-md flex-col items-center gap-3 p-4 text-center">
        <SkillIcon skill={skill} className="slot size-16" />
        <p className="font-display text-2xl text-balance text-gold">{skill.name}</p>
      </div>
      {solved && (
        <VictoryCard
          icon={<ClassIcon entry={getClass(skill.classSlug)} className="h-full w-full" />}
          title={getClass(skill.classSlug).name}
          guesses={guesses.length}
          headingRef={headingRef}
        >
          <NextPuzzle day={game.day} label="Hrať ďalší skill" onNext={onNext} />
          {children}
        </VictoryCard>
      )}
      <p role="status" className="min-h-6 text-center">
        {lastClass && !solved && `${lastClass.name}: nesprávna classa. Skús to znova.`}
      </p>
      <ChoiceGrid
        label="Classy"
        choices={CHOICES}
        guesses={guesses}
        solution={solved ? skill.classSlug : null}
        onPick={(slug) => {
          setLast(slug)
          onGuess(slug)
        }}
      />
    </div>
  )
}

interface Props {
  onWin?: (guesses: number) => void
  /** Content at the end of the victory card. */
  children?: ReactNode
}

/** The player sees only a skill and guesses its class. There are no hints. */
export function SkillGame({ onWin, children }: Props) {
  const [game, setGame] = useGame(SKILL_SOURCE, isSkillClass)

  return (
    <Round
      key={game.puzzle}
      // The storage accepts only the slugs of known skills.
      skill={findSkill(game.answer)!}
      game={game}
      onGuess={(slug) => {
        // The day changed immediately before this guess, so the guess is too late.
        if (game.puzzle !== puzzleNumber()) return setGame(newGame(SKILL_SOURCE))
        const guesses = [...game.guesses, slug]
        setGame({ ...game, guesses, day: puzzleRound() })
        if (isSkillClass(slug, game.answer)) onWin?.(guesses.length)
      }}
      onNext={() => setGame(newGame(SKILL_SOURCE))}
    >
      {children}
    </Round>
  )
}
