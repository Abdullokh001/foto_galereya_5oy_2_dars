const express = require('express')
const cors = require('cors')
const categories_router = require('./routes/categories')
const photos_router = require('./routes/photos')
require('dotenv').config()
const path = require('path')
const PORT = process.env.PORT || 4001

const app = express()
app.use(cors())
app.use(express.json())

app.use('/images', express.static(path.join(__dirname, 'upload/images')))

app.use('/api/categories', categories_router)
app.use('/api/photos', photos_router)

app.get('/', (req, res) => {
	res.json({
		message: 'Foto Galereya API ishlamoqda',
		endpoints: {
			categories: {
				get_all: 'GET /api/categories/get_categories',
				get_one: 'GET /api/categories/get_one_category/:id',
				add: 'POST /api/categories/add_category',
				update: 'PUT /api/categories/update_category/:id',
				delete: 'DELETE /api/categories/delete_category/:id',
			},
			photos: {
				get_all: 'GET /api/photos/get_photos',
				get_one: 'GET /api/photos/get_one_photo/:id',
				get_by_category:
					'GET /api/photos/get_photos_by_category/:categoryId',
				upload: 'POST /api/photos/upload_photo',
				delete: 'DELETE /api/photos/delete_photo/:id',
			},
		},
	})
})

app.listen(PORT, () => {
	console.log('Server is running at:' + PORT)
	console.log('API Documentation: http://localhost:' + PORT)
})
