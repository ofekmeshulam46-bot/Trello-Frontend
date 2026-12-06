import { uploadService } from "../../services/upload.service.js"
import { useState } from "react"


export function TaskUpload({ onUpload }) {
    const [isUploading, setIsUploading] = useState(false)

    const handleFileChange = async (ev) => {
        const file = ev.target.files[0]
        if (!file) return

        try {
            setIsUploading(true)
            const fileData = await uploadService.uploadFile(file)
            onUpload(fileData)
        } catch (err) {
            console.error('Failed to upload file', err)
        }
    }

    return (
        <div className="uploader-container">
            <label>
                <span>{isUploading ? 'Uploading...' : 'Upload File'}</span>

                <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    onChange={handleFileChange}
                    disabled={isUploading} />
            </label>
        </div>
    )
}