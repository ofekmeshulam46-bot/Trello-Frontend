export const uploadService = {
	uploadFile,
}

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

const maxFileSize = 5 * 1024 * 1024 // 5MB
const allowedFileTypes = [
	'image/jpeg',
	'image/png',
	'image/webp',
	'application/pdf',]

async function uploadFile(file) {
	//ev.target.files[0]
	if (!file) throw new Error('No file provided')
	if (!allowedFileTypes.includes(file.type)) throw new Error('File type not allowed')
	if (file.size > maxFileSize) throw new Error('File size exceeds limit')

		
	const UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`
	const formData = new FormData()

	// Building the request body
	formData.append('file', file)
	formData.append('upload_preset', UPLOAD_PRESET)

	// Sending a post method request to Cloudinary API
	try {
		const res = await fetch(UPLOAD_URL, { method: 'POST', body: formData })
		const fileData = await res.json()
		return fileData
	} catch (err) {
		console.error(err)
		throw err
	}
}