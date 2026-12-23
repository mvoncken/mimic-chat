import { describe, it, expect, vi } from 'vitest'

const listeners = {}
vi.mock('@owlbear-rodeo/sdk', () => ({ default: {
  player: {
    getId: async () => 'bob',
    getConnectionId: async () => 'bob-conn',
    getColor: async () => 'blue',
    getName: async () => 'Bob',
    onChange: (cb) => { listeners.player = cb; return () => {} },
  },
  party: {
    getPlayers: async () => [{ id: 'alice', connectionId: 'alice-conn', name: 'Alice', color: 'red' }],
    onChange: (cb) => { listeners.party = cb; return () => {} },
  },
} }))

import { subscribePlayers, playerOf } from './players.js'
const colorOf = (...ids) => playerOf(...ids).color

describe('playerOf', () => {
  it('colors by sending client, unless the message names a player', async () => {
    await subscribePlayers()
    expect(colorOf('alice-conn')).toBe('red')
    expect(colorOf('bob-conn')).toBe('blue')
    expect(colorOf('bob-conn', 'alice')).toBe('red')
    expect(colorOf('alice-conn', 'bob')).toBe('blue')
  })

  it('gives the player name along', () => {
    expect(playerOf('bob-conn')).toEqual({ color: 'blue', player: 'Bob' })
    expect(playerOf('bob-conn', 'alice')).toEqual({ color: 'red', player: 'Alice' })
    expect(playerOf('bob-conn', 'stranger')).toEqual({ color: null, player: null })
  })

  it('named player not in the room, or null: no color', () => {
    expect(colorOf('bob-conn', 'stranger')).toBe(null)
    expect(colorOf('bob-conn', null)).toBe(null)
  })

  it('follows color changes', () => {
    listeners.party([{ id: 'alice', connectionId: 'alice-conn', name: 'Alice', color: 'green' }])
    listeners.player({ id: 'bob', connectionId: 'bob-conn', color: 'pink' })
    expect(colorOf('bob-conn', 'alice')).toBe('green')
    expect(colorOf('alice-conn', 'bob')).toBe('pink')
  })
})
