//backend
	try {
		const updatedBoard = await boardService.update(board)
        socketService.broadcast({ type: 'board-updated', data: updatedBoard, userId:  loggedinUser._id })
		res.json(updatedBoard)
	} catch (err) {
		logger.error('Failed to update board', err)
		res.status(400).send({ err: 'Failed to update board' })
	}


//frontend
  const { boardId } = useParams()

    socketService.on(SOCKET_EVENT_BOARD_UPDATED, (board) => {
      if (board._id !== boardId) return
      console.log("GOT from socket update", board)
      dispatch(getCmdSetBoard(board))
    })




// ‏הסבר לפרזנטציה — סנכרון הלוח בזמן אמת (WebSockets)
// ‏====================================================

// ‏משפט פתיחה לפרזנטציה:
// ‏----------------------
// ‏הקוד הזה אחראי על סנכרון בזמן אמת (Real-time) של הלוח בין משתמשים – כשאחד משנה משהו בלוח, השרת מעדכן את המסד ושולח הודעה לשאר המשתמשים המחוברים כדי שהמסך שלהם יתעדכן מיד בלי לרענן את הדף.


// ‏איך זה עובד צעד אחרי צעד:
// ‏-------------------------

// ‏1. בבקאנד (Backend):
// ‏   - boardService.update(board) — שומר את השינויים של הלוח במסד הנתונים ומחזיר את הלוח המעודכן.
// ‏   - socketService.broadcast(...) — שולח אירוע 'board-updated' למשתמשים אחרים (מלבד המשתמש שביצע את הפעולה, לפי loggedinUser._id) יחד עם הנתונים המעודכנים.
// ‏   - res.json(updatedBoard) — מחזיר תשובה תקינה ללקוח ששלח את הבקשה, ואם יש שגיאה ה-catch מתעד אותה ומחזיר שגיאת 400.

// ‏2. בפרונטאנד (Frontend):
// ‏   - useParams() — לוקח את ה-boardId של הלוח שהמשתמש צופה בו כרגע.
// ‏   - socketService.on(...) — מאזין לאירוע העדכון מהשרת.
// ‏   - if (board._id !== boardId) return — בודק שהעדכון שייך ללוח הפתוח כרגע ולא ללוח אחר.
// ‏   - dispatch(getCmdSetBoard(board)) — מעדכן את ה-Store (ה-State) בלוח החדש, כך שהממשק מתעדכן אוטומטית.


// ‏נקודה חשובה לשאלות מהקהל:
// ‏--------------------------
// ‏בפרונטאנד ה-useEffect והניקוי (socketService.off) כרגע מוערים (//) – בפרזנטציה אפשר לציין שזה המקום שבו מחברים את המאזין למחזור החיים של הקומפוננטה ומנקים אותו ביציאה כדי למנוע רישום כפול של מאזינים.


