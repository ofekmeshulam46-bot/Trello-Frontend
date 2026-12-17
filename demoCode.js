//backend
try {
  const updatedBoard = await boardService.update(board)
  socketService.broadcast({
    type: "board-updated",
    data: updatedBoard,
    userId: loggedinUser._id,
  })
  res.json(updatedBoard)
} catch (err) {
  logger.error("Failed to update board", err)
  res.status(400).send({ err: "Failed to update board" })
}

//frontend
const { boardId } = useParams()

socketService.on(SOCKET_EVENT_BOARD_UPDATED, (board) => {
  if (board._id !== boardId) return
  console.log("GOT from socket update", board)
  dispatch(getCmdSetBoard(board))
})
