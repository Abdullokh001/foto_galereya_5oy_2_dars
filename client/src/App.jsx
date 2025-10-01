import React, { useState, useEffect } from 'react'
import FileUpload from './components/FileUpload'
import Gallery from './components/Gallery'
import './App.css'

function App() {
	const [currentView, setCurrentView] = useState('gallery')
	const [categories, setCategories] = useState([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState('')

	useEffect(() => {
		fetchCategories()
	}, [])

	const fetchCategories = async () => {
		try {
			setLoading(true)
			const response = await fetch('/api/categories/get_categories')

			if (!response.ok) {
				throw new Error("Kategoriyalarni yuklab bo'lmadi")
			}

			const data = await response.json()
			setCategories(data.categories || [])
			setError('')
		} catch (error) {
			console.error('Kategoriyalarni yuklashda xatolik:', error)
			setError(
				"Backend bilan bog'lanishda xatolik. Server ishlamayotgan bo'lishi mumkin."
			)
		} finally {
			setLoading(false)
		}
	}

	if (loading) {
		return (
			<div className='loading'>
				<i className='fas fa-spinner fa-spin'></i>
				<p>Yuklanmoqda...</p>
			</div>
		)
	}

	if (error) {
		return (
			<div className='error'>
				<i className='fas fa-exclamation-triangle'></i>
				<h2>Xatolik yuz berdi</h2>
				<p>{error}</p>
				<button
					onClick={fetchCategories}
					className='retry-btn'
					style={{
						marginTop: '20px',
						padding: '10px 20px',
						background: '#667eea',
						color: 'white',
						border: 'none',
						borderRadius: '8px',
						cursor: 'pointer',
					}}
				>
					Qayta urinish
				</button>
			</div>
		)
	}

	return (
		<div className='App'>
			<nav className='app-nav'>
				<div className='nav-brand'>
					<i className='fas fa-camera'></i>
					<span>Foto Galereya</span>
				</div>
				<div className='nav-links'>
					<button
						className={`nav-link ${
							currentView === 'gallery' ? 'active' : ''
						}`}
						onClick={() => setCurrentView('gallery')}
					>
						<i className='fas fa-images'></i>
						Galereya
					</button>
					<button
						className={`nav-link ${
							currentView === 'upload' ? 'active' : ''
						}`}
						onClick={() => setCurrentView('upload')}
					>
						<i className='fas fa-cloud-upload-alt'></i>
						Yuklash
					</button>
				</div>
			</nav>

			<main className='app-main'>
				{currentView === 'gallery' ? (
					<Gallery categories={categories} />
				) : (
					<FileUpload
						categories={categories}
						onUploadSuccess={() => setCurrentView('gallery')}
					/>
				)}
			</main>
		</div>
	)
}

export default App
