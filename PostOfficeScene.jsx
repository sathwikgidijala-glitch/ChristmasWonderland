import { useState } from 'react'
import { ArrowLeft, Copy, Share2, Check, Mail, MessageCircle, Smartphone, Instagram, Download } from 'lucide-react'
import { useStore } from '../state/useStore'
import SceneFrame from '../components/SceneFrame'
import './PostOfficeScene.css'

const designs = [
  { id: 'classic', name: 'Candlelight', background: 'linear-gradient(145deg, #4b302a 0%, #241916 100%)', exportStart: '#4b302a', exportEnd: '#241916', accent: '#ddc18c', text: '#f3e6cc', swatch: '#8d5a46' },
  { id: 'winter', name: 'Blue hour', background: 'linear-gradient(145deg, #233642 0%, #101f26 100%)', exportStart: '#233642', exportEnd: '#101f26', accent: '#c9d3cf', text: '#edf0e6', swatch: '#55717a' },
  { id: 'evergreen', name: 'Evergreen', background: 'linear-gradient(145deg, #294236 0%, #14251f 100%)', exportStart: '#294236', exportEnd: '#14251f', accent: '#d7c58f', text: '#f0ead7', swatch: '#476c4e' },
]

export default function PostOfficeScene() {
  const setScene = useStore((state) => state.setScene)
  const [recipient, setRecipient] = useState('')
  const [message, setMessage] = useState('')
  const [designId, setDesignId] = useState('classic')
  const [copied, setCopied] = useState(false)
  const [status, setStatus] = useState('')
  const [shareMenuOpen, setShareMenuOpen] = useState(false)
  const design = designs.find((item) => item.id === designId) || designs[0]

  const greeting = `Dear ${recipient || 'Friend'},\n\n${message || 'Wishing you a Christmas filled with joy, warmth and wonder.'}\n\nWith love from Christmas Wonderland`

  const handleSaveImage = () => {
    const canvas = document.createElement('canvas')
    canvas.width = 1200
    canvas.height = 760
    const context = canvas.getContext('2d')
    const padding = 76
    const cardMessage = message || 'Wishing you a Christmas filled with joy, warmth and wonder.'
    const background = context.createLinearGradient(0, 0, canvas.width, canvas.height)
    background.addColorStop(0, design.exportStart)
    background.addColorStop(1, design.exportEnd)
    context.fillStyle = background
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.strokeStyle = design.accent
    context.lineWidth = 2
    context.strokeRect(28, 28, canvas.width - 56, canvas.height - 56)
    context.globalAlpha = 0.48
    context.lineWidth = 1
    context.strokeRect(48, 48, canvas.width - 96, canvas.height - 96)
    context.globalAlpha = 1
    context.fillStyle = design.accent
    context.font = '500 76px Georgia, serif'
    context.fillText('Merry Christmas', padding, 150)
    context.fillRect(padding, 190, 690, 2)
    context.beginPath()
    context.arc(padding + 700, 191, 7, 0, Math.PI * 2)
    context.fill()
    context.font = 'italic 32px Georgia, serif'
    context.fillText(`Dear ${recipient || 'Friend'},`, padding, 300)
    context.fillStyle = design.text
    context.font = '34px Georgia, serif'
    const lines = []
    let line = ''
    cardMessage.split(/\s+/).forEach((word) => {
      const candidate = line ? `${line} ${word}` : word
      if (context.measureText(candidate).width > 780 && line) {
        lines.push(line)
        line = word
      } else line = candidate
    })
    if (line) lines.push(line)
    lines.slice(0, 5).forEach((item, index) => context.fillText(item, padding, 365 + index * 48))
    context.globalAlpha = 0.8
    context.font = '20px Arial, sans-serif'
    context.fillText('With love from Christmas Wonderland', padding, 625)
    context.globalAlpha = 0.58
    context.font = '15px Arial, sans-serif'
    context.fillText('A NOTE FROM THE VILLAGE, 25 DECEMBER', padding, 700)
    context.globalAlpha = 1
    const link = document.createElement('a')
    link.download = `christmas-greeting-${design.id}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
    setStatus('Your Christmas card image has been saved.')
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(greeting)
      setCopied(true)
      setStatus('Your greeting is ready to paste.')
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = greeting
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      setStatus('Your greeting is ready to paste.')
      window.setTimeout(() => setCopied(false), 2200)
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Christmas Greeting', text: greeting })
        setStatus('Your Christmas greeting has been shared.')
      } catch {
        // A cancelled native share sheet is not an error.
      }
    } else {
      handleCopy()
    }
  }

  const copyForExternalShare = async () => {
    await handleCopy()
  }

  const openExternalShare = async (service) => {
    const encodedGreeting = encodeURIComponent(greeting)
    const encodedSubject = encodeURIComponent('A Christmas greeting from Christmas Wonderland')
    const urls = {
      whatsapp: `https://wa.me/?text=${encodedGreeting}`,
      gmail: `https://mail.google.com/mail/?view=cm&fs=1&su=${encodedSubject}&body=${encodedGreeting}`,
      sms: `sms:?&body=${encodedGreeting}`,
    }

    if (service === 'instagram') {
      await copyForExternalShare()
      window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer')
      setStatus('Your greeting was copied. Paste it into Instagram and choose the recipient.')
    } else {
      window.open(urls[service], '_blank', 'noopener,noreferrer')
      setStatus(`${service === 'whatsapp' ? 'WhatsApp' : service === 'gmail' ? 'Gmail' : 'Messages'} opened with your greeting ready.`)
    }
    setShareMenuOpen(false)
  }

  return (
    <SceneFrame
      scene="postoffice"
      eyebrow="A note from the village"
      title="Send a little Christmas warmth."
      description="Make a card that feels like yours, then choose a service. Your greeting opens ready to review before you send it."
    >
      <div className="card-studio">
        <div className="studio-form">
          <label>
            To
            <input className="scene-input" type="text" placeholder="A friend’s name" value={recipient} onChange={(event) => setRecipient(event.target.value)} maxLength={40} />
          </label>
          <label>
            Your message
            <textarea className="scene-textarea" placeholder="Write something warm…" value={message} onChange={(event) => setMessage(event.target.value)} rows={4} maxLength={300} />
          </label>
          <div className="design-picker">
            <span className="design-picker__label">Choose a card mood</span>
            <div className="design-options" role="group" aria-label="Card design">
              {designs.map((item) => (
                <button
                  className={`design-opt${designId === item.id ? ' active' : ''}`}
                  key={item.id}
                  onClick={() => setDesignId(item.id)}
                  aria-pressed={designId === item.id}
                >
                  <span className="design-swatch" style={{ background: item.swatch }} />{item.name}
                </button>
              ))}
            </div>
          </div>
          <p className="postoffice-status" role="status">{status}</p>
          <div className="studio-actions">
            <button className="scene-action scene-action--primary" onClick={handleCopy}>
              {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy greeting'}
            </button>
            <button className="scene-action scene-action--quiet" onClick={handleShare}>
              <Share2 size={14} aria-hidden="true" /> Share
            </button>
            <button className="scene-action scene-action--quiet" onClick={handleSaveImage}>
              <Download size={14} aria-hidden="true" /> Save image
            </button>
            <button
              className="scene-action scene-action--quiet share-menu-toggle"
              onClick={() => setShareMenuOpen((open) => !open)}
              aria-expanded={shareMenuOpen}
              aria-controls="post-office-share-menu"
            >
              <Share2 size={14} aria-hidden="true" /> Choose how to share
            </button>
          </div>
          {shareMenuOpen && (
            <div className="share-menu" id="post-office-share-menu" role="group" aria-label="Sharing options">
              <button className="share-option" onClick={handleShare}><Share2 size={14} aria-hidden="true" /> Device share</button>
              <button className="share-option" onClick={() => openExternalShare('whatsapp')}><MessageCircle size={14} aria-hidden="true" /> WhatsApp</button>
              <button className="share-option" onClick={() => openExternalShare('gmail')}><Mail size={14} aria-hidden="true" /> Gmail</button>
              <button className="share-option" onClick={() => openExternalShare('sms')}><Smartphone size={14} aria-hidden="true" /> SMS</button>
              <button className="share-option" onClick={() => openExternalShare('instagram')}><Instagram size={14} aria-hidden="true" /> Instagram</button>
            </div>
          )}
        </div>

        <article
          className="card-preview"
          style={{ background: design.background, borderColor: design.accent, color: design.text, '--card-accent': design.accent }}
          aria-label="Christmas card preview"
        >
          <div className="card-inner">
            <div>
              <div className="card-header">Merry Christmas</div>
              <div className="card-divider" />
            </div>
            <div className="card-body">
              <p className="card-to">Dear {recipient || 'Friend'},</p>
              <p className="card-msg">{message || 'Wishing you a Christmas filled with joy, warmth and wonder.'}</p>
              <p className="card-from">With love from Christmas Wonderland</p>
              <p className="card-footer">A NOTE FROM THE VILLAGE, 25 DECEMBER</p>
            </div>
          </div>
        </article>
      </div>
      <div className="scene-actions">
        <button className="scene-action scene-action--quiet" onClick={() => setScene('village')}><ArrowLeft size={14} aria-hidden="true" /> Back to the village</button>
        <button className="scene-action scene-action--quiet" onClick={() => setScene('wishgarden')}>Leave a wish</button>
      </div>
    </SceneFrame>
  )
}
