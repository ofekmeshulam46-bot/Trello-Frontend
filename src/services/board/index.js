
import { boardService as local } from './board.service.local.js'
import { boardService as remote } from './board.service.remote.js'

const service = import.meta.env.VITE_LOCAL === 'true'
    // ? local
    ? local
    : remote

export const boardService = {
    ...service,
    getEmptyBoard: local.getEmptyBoard,
    getEmptyGroup: local.getEmptyGroup,
    getDefaultFilter: local.getDefaultFilter
}
