const { v4 } = require('uuid')
const { readFile, writeFile } = require('../utils/file-manager')
const fs = require('fs')
const path = require('path')

const uploadPhoto = (req, res) => {
	try {
		const { title, categoryId } = req.body

		if (!title || !categoryId) {
			return res
				.status(400)
				.json({ message: 'Rasm nomi va kategoriyasi kerak' })
		}

		if (!req.file) {
			return res.status(400).json({ message: 'Rasm fayli kerak' })
		}

		const categoriesData = readFile('categories.json')
		const foundedCategory = categoriesData.find(
			category => category.id === categoryId
		)

		if (!foundedCategory) {
			return res.status(404).json({ message: 'Kategoriya topilmadi!' })
		}

		const photosData = readFile('photos.json')

		const newPhoto = {
			id: v4(),
			title,
			categoryId,
			filename: req.file.filename,
			originalName: req.file.originalname,
			size: req.file.size,
			uploadDate: new Date().toISOString(),
			imageUrl: `http://localhost:${process.env.PORT || 4001}/images/${
				req.file.filename
			}`,
		}

		photosData.push(newPhoto)
		writeFile('photos.json', photosData)

		res.status(201).json({
			message: 'Rasm muvaffaqiyatli yuklandi!',
			photo: newPhoto,
		})
	} catch (error) {
		console.log(error.message)
		res.status(500).json({ message: 'Server xatosi', error: error.message })
	}
}

const deletePhoto = (req, res) => {
	try {
		const { id } = req.params
		const photosData = readFile('photos.json')

		const foundedPhoto = photosData.find(photo => photo.id === id)
		if (!foundedPhoto) {
			return res.status(404).json({ message: 'Rasm topilmadi!' })
		}

		// Faylni fizik o'chirish
		const filePath = path.join(
			__dirname,
			'..',
			'upload',
			'images',
			foundedPhoto.filename
		)
		if (fs.existsSync(filePath)) {
			fs.unlinkSync(filePath)
		}

		photosData.forEach((item, idx) => {
			if (item.id === id) {
				photosData.splice(idx, 1)
			}
		})

		writeFile('photos.json', photosData)
		res.status(200).json({ message: "Rasm o'chirildi" })
	} catch (error) {
		console.log(error.message)
		res.status(500).json({ message: 'Server xatosi', error: error.message })
	}
}

const getOnePhoto = (req, res) => {
	try {
		const { id } = req.params
		const photosData = readFile('photos.json')
		const categoriesData = readFile('categories.json')

		const foundedPhoto = photosData.find(photo => photo.id === id)
		if (!foundedPhoto) {
			return res.status(404).json({ message: 'Rasm topilmadi' })
		}

		const category = categoriesData.find(
			cat => cat.id === foundedPhoto.categoryId
		)
		const photoWithCategory = {
			...foundedPhoto,
			categoryName: category ? category.name : "Noma'lum",
		}

		res.status(200).json({ message: 'success', photo: photoWithCategory })
	} catch (error) {
		console.log(error.message)
		res.status(500).json({ message: 'Server xatosi', error: error.message })
	}
}

const getPhotos = (req, res) => {
	try {
		const photosData = readFile('photos.json')
		const categoriesData = readFile('categories.json')

		const photosWithCategories = photosData.map(photo => {
			const category = categoriesData.find(
				cat => cat.id === photo.categoryId
			)
			return {
				...photo,
				categoryName: category ? category.name : "Noma'lum",
			}
		})

		res.status(200).json({
			message: 'success',
			photos: photosWithCategories,
		})
	} catch (error) {
		console.log(error.message)
		res.status(500).json({ message: 'Server xatosi', error: error.message })
	}
}

const getPhotosByCategory = (req, res) => {
	try {
		const { categoryId } = req.params
		const photosData = readFile('photos.json')
		const categoriesData = readFile('categories.json')

		const category = categoriesData.find(cat => cat.id === categoryId)
		if (!category) {
			return res.status(404).json({ message: 'Kategoriya topilmadi' })
		}

		const categoryPhotos = photosData
			.filter(photo => photo.categoryId === categoryId)
			.map(photo => ({
				...photo,
				categoryName: category.name,
			}))

		res.status(200).json({
			message: 'success',
			photos: categoryPhotos,
			category: category,
		})
	} catch (error) {
		console.log(error.message)
		res.status(500).json({ message: 'Server xatosi', error: error.message })
	}
}

module.exports = {
	uploadPhoto,
	deletePhoto,
	getOnePhoto,
	getPhotos,
	getPhotosByCategory,
}
