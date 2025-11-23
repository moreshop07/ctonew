import React, { useState, useRef, useCallback, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from './Button'
import styles from './VoiceInputUI.module.css'

interface UploadedImage {
  file: File
  preview: string
  metadata: {
    name: string
    size: number
    type: string
  }
}

interface BackendResponse {
  parsedCommand: string
  costEstimate?: {
    tokens: number
    estimatedCost: string
  }
  suggestions?: string[]
}

export const VoiceInputUI: React.FC = () => {
  const { t } = useTranslation()
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [manualText, setManualText] = useState('')
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [backendResponse, setBackendResponse] = useState<BackendResponse | null>(null)
  const [validationErrors, setValidationErrors] = useState<string[]>([])
  
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognitionAPI = (window as Window & { SpeechRecognition?: SpeechRecognitionStatic; webkitSpeechRecognition?: SpeechRecognitionStatic }).SpeechRecognition || (window as Window & { SpeechRecognition?: SpeechRecognitionStatic; webkitSpeechRecognition?: SpeechRecognitionStatic }).webkitSpeechRecognition
      
      if (SpeechRecognitionAPI) {
        recognitionRef.current = new SpeechRecognitionAPI()
      }
      
      if (recognitionRef.current) {
        recognitionRef.current.continuous = true
        recognitionRef.current.interimResults = true
        recognitionRef.current.lang = 'zh-CN'

        recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
          let finalTranscript = ''

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcriptPiece = event.results[i][0].transcript
            if (event.results[i].isFinal) {
              finalTranscript += transcriptPiece + ' '
            }
          }

          setTranscript((prev) => {
            const newTranscript = prev + finalTranscript
            return newTranscript
          })
        }

        recognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
          console.error('Speech recognition error:', event.error)
          setError(t('voiceInput.errors.speechError', { error: event.error }))
          setIsListening(false)
        }

        recognitionRef.current.onend = () => {
          setIsListening(false)
        }
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [t])

  const toggleListening = useCallback(() => {
    if (!recognitionRef.current) {
      setError(t('voiceInput.errors.notSupported'))
      return
    }

    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      setError(null)
      recognitionRef.current.start()
      setIsListening(true)
    }
  }, [isListening, t])

  const handleImageUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const maxSize = 5 * 1024 * 1024 // 5MB
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']

    const errors: string[] = []

    if (!allowedTypes.includes(file.type)) {
      errors.push(t('voiceInput.errors.invalidFileType'))
    }

    if (file.size > maxSize) {
      errors.push(t('voiceInput.errors.fileTooLarge'))
    }

    if (errors.length > 0) {
      setValidationErrors(errors)
      return
    }

    setValidationErrors([])
    const preview = URL.createObjectURL(file)
    
    setUploadedImage({
      file,
      preview,
      metadata: {
        name: file.name,
        size: file.size,
        type: file.type,
      },
    })
  }, [t])

  const removeImage = useCallback(() => {
    if (uploadedImage) {
      URL.revokeObjectURL(uploadedImage.preview)
      setUploadedImage(null)
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }, [uploadedImage])

  const handleSubmit = useCallback(async () => {
    const finalText = transcript || manualText
    
    const errors: string[] = []
    if (!finalText.trim()) {
      errors.push(t('voiceInput.errors.noText'))
    }

    if (errors.length > 0) {
      setValidationErrors(errors)
      return
    }

    setValidationErrors([])
    setIsSubmitting(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('instruction', finalText)
      
      if (uploadedImage) {
        formData.append('image', uploadedImage.file)
        formData.append('imageMetadata', JSON.stringify(uploadedImage.metadata))
      }

      const response = await fetch('/api/voice-command', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error(t('voiceInput.errors.submitFailed'))
      }

      const data = await response.json()
      setBackendResponse(data)
      
      setTranscript('')
      setManualText('')
      removeImage()
    } catch (err) {
      setError(err instanceof Error ? err.message : t('voiceInput.errors.unknown'))
    } finally {
      setIsSubmitting(false)
    }
  }, [transcript, manualText, uploadedImage, t, removeImage])

  const handleTranscriptChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTranscript(e.target.value)
  }, [])

  const handleManualTextChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setManualText(e.target.value)
  }, [])

  const finalText = transcript || manualText

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h1 className={styles.title}>{t('voiceInput.title')}</h1>
          <p className={styles.description}>{t('voiceInput.description')}</p>
        </div>

        <div className={styles.formSection}>
          <div className={styles.inputGroup}>
            <label className={styles.label}>
              {t('voiceInput.speechInput')}
            </label>
            <div className={styles.speechControls}>
              <Button
                variant={isListening ? 'secondary' : 'primary'}
                size="md"
                onClick={toggleListening}
                disabled={isSubmitting}
              >
                {isListening ? '⏹️ ' + t('voiceInput.stopRecording') : '🎤 ' + t('voiceInput.startRecording')}
              </Button>
              {isListening && (
                <span className={styles.listeningIndicator}>
                  {t('voiceInput.listening')}
                </span>
              )}
            </div>
            {transcript && (
              <div className={styles.transcriptSection}>
                <label className={styles.label}>
                  {t('voiceInput.transcriptLabel')}
                </label>
                <textarea
                  className={styles.textarea}
                  value={transcript}
                  onChange={handleTranscriptChange}
                  placeholder={t('voiceInput.transcriptPlaceholder')}
                  rows={4}
                  disabled={isSubmitting}
                />
              </div>
            )}
          </div>

          <div className={styles.divider}>
            <span>{t('voiceInput.or')}</span>
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>
              {t('voiceInput.manualInput')}
            </label>
            <textarea
              className={styles.textarea}
              value={manualText}
              onChange={handleManualTextChange}
              placeholder={t('voiceInput.manualPlaceholder')}
              rows={4}
              disabled={isSubmitting || !!transcript}
            />
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>
              {t('voiceInput.imageUpload')}
            </label>
            <div className={styles.uploadArea}>
              {!uploadedImage ? (
                <div className={styles.uploadPlaceholder}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/jpg,image/webp"
                    onChange={handleImageUpload}
                    className={styles.fileInput}
                    id="image-upload"
                    disabled={isSubmitting}
                  />
                  <label htmlFor="image-upload" className={styles.uploadLabel}>
                    <span className={styles.uploadIcon}>📷</span>
                    <span>{t('voiceInput.uploadPrompt')}</span>
                    <span className={styles.uploadHint}>
                      {t('voiceInput.uploadHint')}
                    </span>
                  </label>
                </div>
              ) : (
                <div className={styles.imagePreview}>
                  <img
                    src={uploadedImage.preview}
                    alt={uploadedImage.metadata.name}
                    className={styles.previewImage}
                  />
                  <div className={styles.imageMetadata}>
                    <p className={styles.imageName}>{uploadedImage.metadata.name}</p>
                    <p className={styles.imageSize}>
                      {(uploadedImage.metadata.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={removeImage}
                    disabled={isSubmitting}
                  >
                    {t('voiceInput.removeImage')}
                  </Button>
                </div>
              )}
            </div>
          </div>

          {validationErrors.length > 0 && (
            <div className={styles.errorBox}>
              {validationErrors.map((err, idx) => (
                <p key={idx} className={styles.errorText}>
                  ⚠️ {err}
                </p>
              ))}
            </div>
          )}

          {error && (
            <div className={styles.errorBox}>
              <p className={styles.errorText}>❌ {error}</p>
            </div>
          )}

          <div className={styles.submitSection}>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={handleSubmit}
              disabled={!finalText.trim() || isSubmitting}
            >
              {isSubmitting ? t('voiceInput.submitting') : t('voiceInput.submit')}
            </Button>
          </div>
        </div>

        {backendResponse && (
          <div className={styles.responseSection}>
            <h2 className={styles.responseTitle}>{t('voiceInput.response.title')}</h2>
            
            <div className={styles.responseCard}>
              <div className={styles.responseItem}>
                <h3 className={styles.responseLabel}>
                  {t('voiceInput.response.parsedCommand')}
                </h3>
                <p className={styles.responseValue}>{backendResponse.parsedCommand}</p>
              </div>

              {backendResponse.costEstimate && (
                <div className={styles.responseItem}>
                  <h3 className={styles.responseLabel}>
                    {t('voiceInput.response.costEstimate')}
                  </h3>
                  <p className={styles.responseValue}>
                    {t('voiceInput.response.tokens', { count: backendResponse.costEstimate.tokens })} | 
                    {' ' + backendResponse.costEstimate.estimatedCost}
                  </p>
                </div>
              )}

              {backendResponse.suggestions && backendResponse.suggestions.length > 0 && (
                <div className={styles.responseItem}>
                  <h3 className={styles.responseLabel}>
                    {t('voiceInput.response.suggestions')}
                  </h3>
                  <ul className={styles.suggestionsList}>
                    {backendResponse.suggestions.map((suggestion, idx) => (
                      <li key={idx} className={styles.suggestionItem}>
                        {suggestion}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
