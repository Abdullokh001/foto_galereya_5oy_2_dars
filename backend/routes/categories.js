const { Router } = require('express')
const {
	addCategory,
	updateCategory,
	deleteCategory,
	getCategories,
	getOneCategory,
} = require('../controllers/category.ctr')

const categories_router = Router()

categories_router.post('/add_category', addCategory)
categories_router.put('/update_category/:id', updateCategory)
categories_router.delete('/delete_category/:id', deleteCategory)
categories_router.get('/get_categories', getCategories)
categories_router.get('/get_one_category/:id', getOneCategory)

module.exports = categories_router
