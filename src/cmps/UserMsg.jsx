import { eventBus, showSuccessMsg } from '../services/event-bus.service'
import { useState, useEffect, useRef } from 'react'
import { socketService, SOCKET_EVENT_REVIEW_ABOUT_YOU } from '../services/socket.service'
import '../../src/assets/styles/cmps/UserMsg.css'

const STATUS_META = {
	success: {
		defaultTitle: 'Success',
		accent: '#10b981',
	},
	error: {
		defaultTitle: 'Something went wrong',
		accent: '#ef4444',
	},
	default: {
		defaultTitle: 'Notification',
		accent: '#0ea5e9',
	},
}

function DefaultNotifIcon({ type }) {
	if (type === 'success') {
		return (
			<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
				<polyline points="20 6 9 17 4 12" />
			</svg>
		)
	}

	if (type === 'error') {
		return (
			<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
				<line x1="18" y1="6" x2="6" y2="18" />
				<line x1="6" y1="6" x2="18" y2="18" />
			</svg>
		)
	}

	return (
		<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
			<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
			<path d="M13.73 21a2 2 0 0 1-3.46 0" />
		</svg>
	)
}

export function UserMsg() {
	const [msg, setMsg] = useState(null)
	const timeoutIdRef = useRef(null)

	useEffect(() => {
		const unsubscribe = eventBus.on('show-msg', nextMsg => {
			setMsg(nextMsg)
			if (timeoutIdRef.current) {
				clearTimeout(timeoutIdRef.current)
			}
			timeoutIdRef.current = setTimeout(closeMsg, 3000)
		})

		socketService.on(SOCKET_EVENT_REVIEW_ABOUT_YOU, review => {
			showSuccessMsg(`New review about me ${review.txt}`)
		})

		return () => {
			unsubscribe()
			socketService.off(SOCKET_EVENT_REVIEW_ABOUT_YOU)
			if (timeoutIdRef.current) {
				clearTimeout(timeoutIdRef.current)
			}
		}
	}, [])

	function closeMsg() {
		setMsg(null)
	}

	const typeKey = msg?.type && STATUS_META[msg.type] ? msg.type : 'default'
	const meta = STATUS_META[typeKey]
	const title = msg?.title || meta.defaultTitle
	const timeAgo = msg?.timeAgo || 'Just now'

	return (
		<section
			className={`user-msg ${typeKey} ${msg ? 'visible' : ''}`}
			style={{ '--notif-accent': msg?.accentColor || meta.accent }}
			role="status"
			aria-live="polite"
		>
			<div className="user-msg__icon" aria-hidden="true">
				{msg?.icon || <DefaultNotifIcon type={typeKey} />}
			</div>

			<div className="user-msg__body">
				<div className="user-msg__header">
					<h3 className="user-msg__title">{title}</h3>
					<span className="user-msg__time">{timeAgo}</span>
				</div>
				<p className="user-msg__txt">{msg?.txt}</p>
			</div>

			<button
				type="button"
				className="user-msg__close"
				onClick={closeMsg}
				aria-label="Dismiss notification"
			>
				×
			</button>
		</section>
	)
}