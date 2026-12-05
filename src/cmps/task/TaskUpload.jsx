import { uploadService } from "../../services/upload.service.js";

export function TaskUpload({ onUpload }) {

    const handleFileChange = async (ev) => {
        const file = ev.target.files[0]
        if (!file) return

        try {
            const fileData = await uploadService.uploadImg(ev)
            onUpload(fileData)
        } catch (err) {
            console.error('Failed to upload image', err)
        }
    }

    return (
        <div className="task-upload">
            <input type="file" accept="image/*" onChange={handleFileChange} />
        </div>
    )
}