import React, { useState, useEffect } from 'react'
import './Gallery.css'

const Gallery = ({ categories }) => {
	const [photos, setPhotos] = useState([])
	const [selectedCategory, setSelectedCategory] = useState('all')
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')

	useEffect(() => {
		fetchPhotos()
	}, [])

	const fetchPhotos = async () => {
		try {
			setLoading(true)
			const response = await fetch('/api/photos/get_photos')

			if (!response.ok) {
				throw new Error("Rasmlarni yuklab bo'lmadi")
			}

			const data = await response.json()
			setPhotos(data.photos || [])
			setError('')
		} catch (error) {
			console.error('Rasmlarni yuklashda xatolik:', error)
			setError('Rasmlarni yuklashda xatolik yuz berdi')
		} finally {
			setLoading(false)
		}
	}

	const handleDeletePhoto = async photoId => {
		if (window.confirm("Haqiqatan ham bu rasmni o'chirmoqchimisiz?")) {
			try {
				const response = await fetch(
					`/api/photos/delete_photo/${photoId}`,
					{
						method: 'DELETE',
					}
				)

				if (response.ok) {
					setPhotos(photos.filter(photo => photo.id !== photoId))
				} else {
					const errorData = await response.json()
					throw new Error(errorData.message || "O'chirishda xatolik")
				}
			} catch (error) {
				console.error("O'chirishda xatolik:", error)
				alert("Rasmni o'chirishda xatolik: " + error.message)
			}
		}
	}

	const filteredPhotos =
		selectedCategory === 'all'
			? photos
			: photos.filter(photo => photo.categoryId === selectedCategory)

	if (loading) {
		return (
			<div className='loading'>
				<i className='fas fa-spinner fa-spin'></i>
				<p>Rasmlar yuklanmoqda...</p>
			</div>
		)
	}

	if (error) {
		return (
			<div className='error'>
				<i className='fas fa-exclamation-triangle'></i>
				<h2>Xatolik yuz berdi</h2>
				<p>{error}</p>
				<button onClick={fetchPhotos} className='retry-btn'>
					Qayta urinish
				</button>
			</div>
		)
	}

	return (
		<div className='gallery-container'>
			<div className='gallery-header'>
				<h1>Foto Galereya</h1>
				<p>
					Jami {photos.length} ta rasm • {filteredPhotos.length} ta
					ko'rsatilmoqda
				</p>
			</div>

			<div className='category-filter'>
				<button
					className={`filter-btn ${
						selectedCategory === 'all' ? 'active' : ''
					}`}
					onClick={() => setSelectedCategory('all')}
				>
					<i className='fas fa-layer-group'></i>
					Hammasi
				</button>
				{categories.map(category => (
					<button
						key={category.id}
						className={`filter-btn ${
							selectedCategory === category.id ? 'active' : ''
						}`}
						onClick={() => setSelectedCategory(category.id)}
					>
						<i className='fas fa-folder'></i>
						{category.name}
					</button>
				))}
			</div>

			{filteredPhotos.length > 0 ? (
				<div className='photos-grid'>
					{filteredPhotos.map(photo => (
						<div key={photo.id} className='photo-card'>
							<div className='photo-image'>
								<img
									src={photo.imageUrl}
									alt={photo.title}
									loading='lazy'
								/>
								<div className='photo-overlay'>
									<button
										className='delete-btn'
										onClick={() =>
											handleDeletePhoto(photo.id)
										}
										title="O'chirish"
									>
										<i className='fas fa-trash'></i>
									</button>
									<a
										href={photo.imageUrl}
										target='_blank'
										rel='noopener noreferrer'
										className='view-btn'
										title="To'liq ko'rish"
									>
										<i className='fas fa-expand'></i>
									</a>
								</div>
							</div>
							<div className='photo-info'>
								<h3 className='photo-title'>{photo.title}</h3>
								<div className='photo-meta'>
									<span className='category-badge'>
										{photo.categoryName}
									</span>
									<span className='upload-date'>
										{new Date(
											photo.uploadDate
										).toLocaleDateString('uz-UZ')}
									</span>
								</div>
								<div className='photo-size'>
									<i className='fas fa-hdd'></i>
									{(photo.size / 1024 / 1024).toFixed(2)} MB
								</div>
							</div>
						</div>
					))}
				</div>
			) : (
				<div className='empty-state'>
					<i className='fas fa-images'></i>
					<h3>Hozircha rasmlar yo'q</h3>
					<p>
						{selectedCategory === 'all'
							? "Birinchi bo'lib rasm yuklang!"
							: `"${
									categories.find(
										c => c.id === selectedCategory
									)?.name
							  }" kategoriyasida hozircha rasmlar yo'q`}
					</p>
				</div>
			)}
		</div>
	)
}

export default Gallery
