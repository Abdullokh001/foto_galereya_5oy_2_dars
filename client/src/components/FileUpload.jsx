import React, { useState, useRef } from 'react'
import './FileUpload.css'

const FileUpload = ({ categories, onUploadSuccess }) => {
	const [selectedFile, setSelectedFile] = useState(null)
	const [isUploading, setIsUploading] = useState(false)
	const [uploadProgress, setUploadProgress] = useState(0)
	const [uploadedImage, setUploadedImage] = useState(null)
	const [message, setMessage] = useState('')
	const [formData, setFormData] = useState({
		title: '',
		categoryId: '',
	})

	const fileInputRef = useRef(null)

	const handleFileSelect = event => {
		const file = event.target.files[0]
		if (file) {
			// Faqat rasm fayllarini qabul qilish
			if (!file.type.startsWith('image/')) {
				setMessage('Faqat rasm fayllarini yuklash mumkin!')
				return
			}

			// Fayl hajmini tekshirish (10MB)
			if (file.size > 10 * 1024 * 1024) {
				setMessage("Fayl hajmi 10MB dan kichik bo'lishi kerak!")
				return
			}

			setSelectedFile(file)
			setMessage('')

			// Rasmni oldindan ko'rsatish
			const reader = new FileReader()
			reader.onload = e => {
				setUploadedImage(e.target.result)
			}
			reader.readAsDataURL(file)
		}
	}

	const handleInputChange = e => {
		setFormData({
			...formData,
			[e.target.name]: e.target.value,
		})
	}

	const handleUpload = async () => {
		if (!selectedFile) {
			setMessage('Iltimos, rasm tanlang!')
			return
		}

		if (!formData.title.trim()) {
			setMessage('Iltimos, rasm nomini kiriting!')
			return
		}

		if (!formData.categoryId) {
			setMessage('Iltimos, kategoriya tanlang!')
			return
		}

		setIsUploading(true)
		setUploadProgress(0)
		setMessage('')

		const data = new FormData()
		data.append('image', selectedFile)
		data.append('title', formData.title)
		data.append('categoryId', formData.categoryId)

		try {
			// Yuklash progressini simulyatsiya qilish
			const progressInterval = setInterval(() => {
				setUploadProgress(prev => {
					if (prev >= 90) {
						clearInterval(progressInterval)
						return 90
					}
					return prev + 10
				})
			}, 200)

			const response = await fetch('/api/photos/upload_photo', {
				method: 'POST',
				body: data,
			})

			clearInterval(progressInterval)
			setUploadProgress(100)

			if (response.ok) {
				const result = await response.json()
				setMessage('Rasm muvaffaqiyatli yuklandi! 🎉')

				// Formani tozalash
				setFormData({ title: '', categoryId: '' })
				setSelectedFile(null)
				setUploadedImage(null)

				// Ota komponentga xabar berish
				if (onUploadSuccess) {
					onUploadSuccess()
				}

				// 2 soniyadan so'ng progressni tozalash
				setTimeout(() => {
					setIsUploading(false)
					setUploadProgress(0)
				}, 2000)
			} else {
				const errorData = await response.json()
				throw new Error(
					errorData.message || 'Yuklashda xatolik yuz berdi'
				)
			}
		} catch (error) {
			console.error('Xatolik:', error)
			setMessage(error.message || "Server bilan bog'lanishda xatolik!")
			setIsUploading(false)
			setUploadProgress(0)
		}
	}

	const handleDragOver = e => {
		e.preventDefault()
		e.currentTarget.classList.add('drag-over')
	}

	const handleDragLeave = e => {
		e.preventDefault()
		e.currentTarget.classList.remove('drag-over')
	}

	const handleDrop = e => {
		e.preventDefault()
		e.currentTarget.classList.remove('drag-over')

		const files = e.dataTransfer.files
		if (files.length > 0) {
			const file = files[0]

			if (!file.type.startsWith('image/')) {
				setMessage('Faqat rasm fayllarini yuklash mumkin!')
				return
			}

			if (file.size > 10 * 1024 * 1024) {
				setMessage("Fayl hajmi 10MB dan kichik bo'lishi kerak!")
				return
			}

			setSelectedFile(file)

			const reader = new FileReader()
			reader.onload = e => {
				setUploadedImage(e.target.result)
			}
			reader.readAsDataURL(file)
		}
	}

	const handleAreaClick = () => {
		fileInputRef.current?.click()
	}

	const clearFile = e => {
		e.stopPropagation()
		setSelectedFile(null)
		setUploadedImage(null)
		setMessage('')
	}

	return (
		<div className='file-upload-container'>
			<div className='upload-card'>
				<div className='card-header'>
					<i className='fas fa-cloud-upload-alt'></i>
					<h2>Foto Yuklash</h2>
					<p>Rasmingizni yuklang va kategoriyaga joylang</p>
				</div>

				<div className='form-group'>
					<label className='form-label'>Rasm Nomi *</label>
					<input
						type='text'
						name='title'
						value={formData.title}
						onChange={handleInputChange}
						placeholder="Masalan: Tog'dagi quyosh botishi..."
						className='form-input'
						disabled={isUploading}
					/>
				</div>

				<div className='form-group'>
					<label className='form-label'>Kategoriya *</label>
					<select
						name='categoryId'
						value={formData.categoryId}
						onChange={handleInputChange}
						className='form-select'
						disabled={isUploading}
					>
						<option value=''>Kategoriya tanlang</option>
						{categories.map(category => (
							<option key={category.id} value={category.id}>
								{category.name}
							</option>
						))}
					</select>
				</div>

				<div
					className={`drop-area ${selectedFile ? 'has-file' : ''} ${
						isUploading ? 'disabled' : ''
					}`}
					onDragOver={handleDragOver}
					onDragLeave={handleDragLeave}
					onDrop={handleDrop}
					onClick={isUploading ? undefined : handleAreaClick}
				>
					<input
						type='file'
						ref={fileInputRef}
						onChange={handleFileSelect}
						accept='image/*'
						className='file-input'
						disabled={isUploading}
					/>

					{!selectedFile ? (
						<div className='drop-content'>
							<i className='fas fa-images'></i>
							<p>Rasmingizni bu yerga tortib qo'ying</p>
							<span>yoki</span>
							<button
								className='browse-btn'
								type='button'
								disabled={isUploading}
							>
								Rasm tanlash
							</button>
							<small>
								Qo'llab-quvvatlanadigan formatlar: JPG, PNG, GIF
							</small>
							<small>Maksimal hajm: 10MB</small>
						</div>
					) : (
						<div className='file-preview'>
							<div className='preview-image'>
								<img src={uploadedImage} alt='Preview' />
								<div className='file-info'>
									<h4>{selectedFile.name}</h4>
									<p>
										{(
											selectedFile.size /
											1024 /
											1024
										).toFixed(2)}{' '}
										MB
									</p>
									<span className='file-type'>
										{selectedFile.type}
									</span>
								</div>
							</div>
							{!isUploading && (
								<button
									className='change-btn'
									onClick={clearFile}
									type='button'
								>
									<i className='fas fa-times'></i>
								</button>
							)}
						</div>
					)}
				</div>

				{isUploading && (
					<div className='progress-container'>
						<div className='progress-bar'>
							<div
								className='progress-fill'
								style={{ width: `${uploadProgress}%` }}
							></div>
						</div>
						<span className='progress-text'>{uploadProgress}%</span>
					</div>
				)}

				{message && (
					<div
						className={`message ${
							message.includes('muvaffaqiyatli')
								? 'success'
								: 'error'
						}`}
					>
						<i
							className={`fas ${
								message.includes('muvaffaqiyatli')
									? 'fa-check-circle'
									: 'fa-exclamation-circle'
							}`}
						></i>
						{message}
					</div>
				)}

				<button
					className={`upload-btn ${isUploading ? 'uploading' : ''}`}
					onClick={handleUpload}
					disabled={
						!selectedFile ||
						isUploading ||
						!formData.title ||
						!formData.categoryId
					}
					type='button'
				>
					{isUploading ? (
						<>
							<i className='fas fa-spinner fa-spin'></i>
							Yuklanmoqda...
						</>
					) : (
						<>
							<i className='fas fa-upload'></i>
							Rasmni Yuklash
						</>
					)}
				</button>
			</div>
		</div>
	)
}

export default FileUpload
