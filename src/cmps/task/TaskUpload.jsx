import { useEffect, useRef, useState } from 'react'
import { uploadService } from '../../services/upload.service.js'
import { usePopoverPosition } from '../../customHooks/usePopoverPosition.js'


export function TaskUpload({ onUpload, onAttachLink, onClose, triggerRef }) {
    const [isUploading, setIsUploading] = useState(false)
    const [linkUrl, setLinkUrl] = useState('')
    const [displayText, setDisplayText] = useState('')
    const [error, setError] = useState('')
    const menuRef = useRef(null)
    const position = usePopoverPosition(true, triggerRef, menuRef)

    useEffect(() => {
        function onPointerDown(ev) {
            if (!menuRef.current?.contains(ev.target)) onClose()
        }

        function onKeyDown(ev) {
            if (ev.key === 'Escape') {
                ev.stopPropagation()
                onClose()
            }
        }

        document.addEventListener('pointerdown', onPointerDown)
        document.addEventListener('keydown', onKeyDown, true)
        return () => {
            document.removeEventListener('pointerdown', onPointerDown)
            document.removeEventListener('keydown', onKeyDown, true)
        }
    }, [onClose])

    async function handleFileChange(ev) {
        const file = ev.target.files[0]
        if (!file) return

        try {
            setError('')
            setIsUploading(true)
            const fileData = await uploadService.uploadFile(file)
            const wasSaved = await onUpload(fileData)
            if (!wasSaved) setError('Unable to attach this file. Please try again.')
        } catch (err) {
            console.error('Failed to upload file', err)
            setError('Unable to upload this file. Please try again.')
        } finally {
            setIsUploading(false)
            ev.target.value = ''
        }
    }

    async function handleInsert(ev) {
        ev.preventDefault()
        if (!linkUrl.trim()) return

        let normalizedUrl
        try {
            const value = linkUrl.trim()
            normalizedUrl = new URL(
                /^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`
            )
        } catch {
            setError('Enter a valid link.')
            return
        }

        if (!['http:', 'https:'].includes(normalizedUrl.protocol)) {
            setError('Enter a valid http or https link.')
            return
        }

        setError('')
        const wasSaved = await onAttachLink({
            url: normalizedUrl.toString(),
            originalName: displayText.trim() || normalizedUrl.hostname,
            resourceType: 'link',
        })
        if (wasSaved) onClose()
        else setError('Unable to attach this link. Please try again.')
    }

    return (
        <section
            className="task-upload-popup"
            ref={menuRef}
            style={position}
            role="dialog"
            aria-label="Attach to card"
        >
            <header className="task-upload-header">
                <h2>Attachment</h2>
                <button type="button" aria-label="Close attachment menu" onClick={onClose}>×</button>
            </header>

            <div className="task-upload-content">
                <section className="task-upload-file-section">
                    <h3>Attach a file from your computer</h3>
                    <p>Upload a file from your device.</p>
                    <label className="task-upload-file-button">
                        {isUploading ? 'Uploading...' : 'Choose a file'}
                        <input
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp,.pdf"
                            onChange={handleFileChange}
                            disabled={isUploading}
                        />
                    </label>
                </section>

                <form className="task-upload-link-form" onSubmit={handleInsert}>
                    <label htmlFor="task-attachment-link">Search or paste a link<span aria-hidden="true">*</span></label>
                    <input
                        id="task-attachment-link"
                        type="text"
                        inputMode="url"
                        value={linkUrl}
                        onChange={ev => setLinkUrl(ev.target.value)}
                        placeholder="Find recent links or paste a new link"
                    />
                    <label htmlFor="task-attachment-display-text">Display text <span>(optional)</span></label>
                    <input
                        id="task-attachment-display-text"
                        type="text"
                        value={displayText}
                        onChange={ev => setDisplayText(ev.target.value)}
                        placeholder="Text to display"
                    />
                    <small>Give this link a title or description</small>

                    {error && <p className="task-upload-error" role="alert">{error}</p>}

                    <footer className="task-upload-footer">
                        <button type="button" onClick={onClose}>Cancel</button>
                        <button type="submit" disabled={!linkUrl.trim()}>Insert</button>
                    </footer>
                </form>
            </div>
        </section>
    )
}
