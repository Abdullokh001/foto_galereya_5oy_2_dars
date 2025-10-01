const { Router } = require('express')
const {
	uploadPhoto,
	deletePhoto,
	getPhotos,
	getOnePhoto,
	getPhotosByCategory,
} = require('../controllers/photo.ctr')
const multer = require('multer')
const path = require('path')

const storage = multer.diskStorage({
	destination: './upload/images',
	filename: (req, file, cb) => {
		return cb(
			null,
			`${file.fieldname}_${Date.now()}${path.extname(file.originalname)}`
		)
	},
})

const upload = multer({
	storage,
	fileFilter: (req, file, cb) => {
		if (file.mimetype.startsWith('image/')) {
			cb(null, true)
		} else {
			cb(new Error('Faqat rasm fayllari qabul qilinadi!'), false)
		}
	},
	limits: { fileSize: 10 * 1024 * 1024 },
})

const photos_router = Router()

photos_router.post('/upload_photo', upload.single('image'), uploadPhoto)
photos_router.delete('/delete_photo/:id', deletePhoto)
photos_router.get('/get_photos', getPhotos)
photos_router.get('/get_one_photo/:id', getOnePhoto)
photos_router.get('/get_photos_by_category/:categoryId', getPhotosByCategory)

module.exports = photos_router
