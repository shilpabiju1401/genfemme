import { useState } from 'react'
import './App.css'
import Header from './components/Header'
import ImageUploader from './components/ImageUploader'
import UserPreferences from './components/UserPreferences'
import ResultsDisplay from './components/ResultsDisplay'
import LoadingSpinner from './components/LoadingSpinner'
import ErrorMessage from './components/ErrorMessage'
// Import mock API for development
import MockStyleAIAPI from './utils/mockApiService'

// Set to true to use mock API (development)
// Set to false to use real API (production)
const USE_MOCK_API = true

function App() {
  const [uploadedImage, setUploadedImage] = useState(null)
  const [gender, setGender] = useState('')
  const [dressCode, setDressCode] = useState('')
  const [analysisResults, setAnalysisResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [currentStep, setCurrentStep] = useState('upload') // 'upload', 'preferences', 'results'

  /**
   * Handle image upload
   */
  const handleImageUpload = (imageFile, previewUrl) => {
    setError(null)
    setUploadedImage({
      file: imageFile,
      preview: previewUrl
    })
    setCurrentStep('preferences')
  }

  /**
   * Handle preferences submission
   */
  const handlePreferencesSubmit = async () => {
    if (!gender || !dressCode) {
      setError('Please select both gender and dress code')
      return
    }

    setLoading(true)
    setError(null)

    try {
      let results

      if (USE_MOCK_API) {
        // Use mock API for development
        results = await MockStyleAIAPI.analyzeStyle(
          uploadedImage.file,
          gender,
          dressCode
        )
      } else {
        // Use real API
        const formData = new FormData()
        formData.append('image', uploadedImage.file)
        formData.append('gender', gender)
        formData.append('dressCode', dressCode)

        // Get API URL from environment variable
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000'

        const response = await fetch(`${apiUrl}/api/analyze-styling`, {
          method: 'POST',
          body: formData
        })

        if (!response.ok) {
          throw new Error(`API Error: ${response.status}`)
        }

        results = await response.json()
      }

      setAnalysisResults(results)
      setCurrentStep('results')
    } catch (err) {
      setError(err.message || 'Failed to analyze styling. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  /**
   * Reset entire flow
   */
  const handleReset = () => {
    setUploadedImage(null)
    setGender('')
    setDressCode('')
    setAnalysisResults(null)
    setError(null)
    setCurrentStep('upload')
  }

  return (
    <div className="app">
      <Header />
      
      <main className="app-main">
        {/* Step 1: Image Upload */}
        {currentStep === 'upload' && (
          <ImageUploader onImageUpload={handleImageUpload} />
        )}

        {/* Step 2: User Preferences */}
        {currentStep === 'preferences' && (
          <div className="preferences-container">
            <ImageUploader 
              onImageUpload={handleImageUpload} 
              preview={uploadedImage?.preview}
              compact={true}
            />
            <UserPreferences
              gender={gender}
              setGender={setGender}
              dressCode={dressCode}
              setDressCode={setDressCode}
              onSubmit={handlePreferencesSubmit}
              loading={loading}
            />
          </div>
        )}

        {/* Step 3: Results */}
        {currentStep === 'results' && (
          <ResultsDisplay
            results={analysisResults}
            imagePreview={uploadedImage?.preview}
            onReset={handleReset}
          />
        )}

        {/* Error Message */}
        {error && (
          <ErrorMessage 
            message={error} 
            onClose={() => setError(null)}
          />
        )}

        {/* Loading State */}
        {loading && <LoadingSpinner />}
      </main>
    </div>
  )
}

export default App
