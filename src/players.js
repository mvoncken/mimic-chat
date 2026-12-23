import OBR from '@owlbear-rodeo/sdk'

// Player { name, color } by connectionId (the client that sent a broadcast) and by player id
// (for messages naming their player, see playerOf). Both are unique ids, so one map does.
const known = new Map()
const setPlayer = (p) => { known.set(p.connectionId, p); known.set(p.id, p) }

export async function subscribePlayers() {
  const setParty = (players) => players.forEach(setPlayer)
  setPlayer({
    id: await OBR.player.getId(),
    connectionId: await OBR.player.getConnectionId(),
    color: await OBR.player.getColor(),
    name: await OBR.player.getName(),
  })
  setParty(await OBR.party.getPlayers())
  const unsubs = [OBR.player.onChange(setPlayer), OBR.party.onChange(setParty)]
  return () => unsubs.forEach(u => u())
}

// A given playerId wins over the sending client. Unknown player (or null): no color or name,
// rather than the sender's, which would be wrong.
export function playerOf(connectionId, playerId) {
  const p = known.get(playerId === undefined ? connectionId : playerId)
  return { color: p?.color ?? null, player: p?.name ?? null }
}
