const { v4 } = require('uuid')
const { readFile, writeFile } = require('../utils/file-manager')

const addCategory = (req, res) => {
	try {
		const { name, description } = req.body
		const file_data = readFile('categories.json')

		if (file_data.length === 0) {
			const initialCategories = [
				{
					id: v4(),
					name: 'Landshaft',
					description: "Tog'lar, daryolar, o'rmonlar, sahrolar",
				},
				{
					id: v4(),
					name: "O'simliklar va Gul",
					description: "Gullar, daraxtlar, o'simliklar",
				},
				{
					id: v4(),
					name: 'Hayvonlar',
					description: 'Yovvoyi va uy hayvonlari',
				},
				{
					id: v4(),
					name: 'Osmon',
					description: 'Quyosh chiqishi, botishi, bulutlar',
				},
			]
			writeFile('categories.json', initialCategories)
			return res.status(201).json({
				message: 'Dastlabki kategoriyalar yaratildi',
				categories: initialCategories,
			})
		}

		const newCategory = {
			id: v4(),
			name,
			description: description || '',
			createdAt: new Date().toISOString(),
		}

		file_data.push(newCategory)
		writeFile('categories.json', file_data)

		res.status(201).json({
			message: "Yangi kategoriya qo'shildi",
			category: newCategory,
		})
	} catch (error) {
		console.log(error.message)
		res.status(500).json({ message: 'Server xatosi', error: error.message })
	}
}

const updateCategory = (req, res) => {
	try {
		const { id } = req.params
		const { name, description } = req.body
		const fileData = readFile('categories.json')

		const foundedCategory = fileData.find(category => category.id === id)
		if (!foundedCategory) {
			return res.status(404).json({ message: 'Kategoriya topilmadi!' })
		}

		fileData.map(item => {
			if (item.id === id) {
				item.name = name || item.name
				item.description = description || item.description
				item.updatedAt = new Date().toISOString()
			}
			return item
		})

		writeFile('categories.json', fileData)
		res.status(200).json({
			message: 'Kategoriya muvaffaqiyatli yangilandi',
		})
	} catch (error) {
		console.log(error.message)
		res.status(500).json({ message: 'Server xatosi', error: error.message })
	}
}

const deleteCategory = (req, res) => {
	try {
		const { id } = req.params
		const fileData = readFile('categories.json')
		const photosData = readFile('photos.json')

		const foundedCategory = fileData.find(category => category.id === id)
		if (!foundedCategory) {
			return res.status(404).json({ message: 'Kategoriya topilmadi!' })
		}

		const categoryPhotos = photosData.filter(
			photo => photo.categoryId === id
		)
		if (categoryPhotos.length > 0) {
			return res.status(400).json({
				message:
					"Bu kategoriyada rasmlar mavjud. Avval rasmlarni o'chiring.",
			})
		}

		fileData.forEach((item, idx) => {
			if (item.id === id) {
				fileData.splice(idx, 1)
			}
		})

		writeFile('categories.json', fileData)
		res.status(200).json({ message: "Kategoriya o'chirildi" })
	} catch (error) {
		console.log(error.message)
		res.status(500).json({ message: 'Server xatosi', error: error.message })
	}
}

const getOneCategory = (req, res) => {
	try {
		const { id } = req.params
		const fileData = readFile('categories.json')
		const foundedCategory = fileData.find(category => category.id === id)

		if (!foundedCategory) {
			return res.status(404).json({ message: 'Kategoriya topilmadi' })
		}

		res.status(200).json({ message: 'success', category: foundedCategory })
	} catch (error) {
		console.log(error.message)
		res.status(500).json({ message: 'Server xatosi', error: error.message })
	}
}

const getCategories = (req, res) => {
	try {
		const fileData = readFile('categories.json')

		if (fileData.length === 0) {
			const initialCategories = [
				{
					id: v4(),
					name: 'Landshaft',
					description: "Tog'lar, daryolar, o'rmonlar, sahrolar",
				},
				{
					id: v4(),
					name: "O'simliklar va Gul",
					description: "Gullar, daraxtlar, o'simliklar",
				},
				{
					id: v4(),
					name: 'Hayvonlar',
					description: 'Yovvoyi va uy hayvonlari',
				},
				{
					id: v4(),
					name: 'Osmon',
					description: 'Quyosh chiqishi, botishi, bulutlar',
				},
			]
			writeFile('categories.json', initialCategories)
			return res
				.status(200)
				.json({ message: 'success', categories: initialCategories })
		}

		res.status(200).json({ message: 'success', categories: fileData })
	} catch (error) {
		console.log(error.message)
		res.status(500).json({ message: 'Server xatosi', error: error.message })
	}
}

module.exports = {
	addCategory,
	getOneCategory,
	getCategories,
	updateCategory,
	deleteCategory,
}
