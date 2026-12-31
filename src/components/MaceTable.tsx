import type { RankedMace } from '../game/maces'
import { isSamePlayer } from '../game/scores'
import { MaceIcon } from './MaceIcon'

/** The weapons of all players, the highest enchant first. */
export const MaceTable = ({ maces, username }: { maces: readonly RankedMace[]; username: string }) => (
  <table className="score-table">
    <thead>
      <tr>
        <th scope="col">Zbraň</th>
        <th scope="col">Hráč</th>
        <th scope="col">Enchant</th>
      </tr>
    </thead>
    <tbody>
      {maces.map(({ name, level }) => (
        <tr key={name.toLowerCase()} aria-current={isSamePlayer(name, username) || undefined}>
          <td>
            <MaceIcon level={level} className="mace-small" />
          </td>
          <td>{name}</td>
          <td>+{level}</td>
        </tr>
      ))}
    </tbody>
  </table>
)
