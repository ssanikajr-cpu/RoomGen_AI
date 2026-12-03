import { useEffect, useRef, useState } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_ROOMGEN_API_URL?.trim() || 'http://localhost:5000/api/design'
const GALLERY_KEY = 'roomgen-saved-designs'
const MAX_UPLOAD_SIZE = 10 * 1024 * 1024

const rooms = ['Bedroom', 'Living room', 'Kitchen', 'Office']
const styles = ['Modern', 'Minimalist', 'Luxury', 'Traditional', 'Scandinavian', 'Industrial']
const palettes = [
  { name: 'Warm sand', color: '#d8b99a' },
  { name: 'Sage green', color: '#9da991' },
  { name: 'Soft blush', color: '#d9aaa0' },
  { name: 'Cloud white', color: '#eeeae2' },
  { name: 'Deep olive', color: '#686f52' },
  { name: 'Midnight blue', color: '#35465b' },
]
const themes = ['Calm & cozy', 'Light & airy', 'Bold & expressive', 'Natural & earthy']
const demoRooms = [
  {
    name: 'Airy living room',
    room: 'Living room',
    style: 'Scandinavian',
    color: 'Warm sand',
    theme: 'Light & airy',
    input: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85',
    design: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85',
  },
  {
    name: 'Calm bedroom',
    room: 'Bedroom',
    style: 'Minimalist',
    color: 'Cloud white',
    theme: 'Calm & cozy',
    input: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85',
    design: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=85',
  },
  {
    name: 'Warm home office',
    room: 'Office',
    style: 'Modern',
    color: 'Sage green',
    theme: 'Natural & earthy',
    input: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1000&q=85',
    design: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1000&q=85',
  },
]
const inspirations = [
  {
    name: 'The quiet retreat',
    category: 'Bedroom · Scandinavian',
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85',
  },
  {
    name: 'A softer living room',
    category: 'Living room · Modern',
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85',
  },
  {
    name: 'Warm, made for slow mornings',
    category: 'Dining · Natural',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85',
  },
]

function Icon({ name, size = 18 }) {
  const paths = {
    arrow: <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>,
    sparkle: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 14 1.1 2.9L23 18l-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1L19 14Z" /></>,
    upload: <><path d="M12 16V4" /><path d="m7 9 5-5 5 5" /><path d="M20 16.5v3A1.5 1.5 0 0 1 18.5 21h-13A1.5 1.5 0 0 1 4 19.5v-3" /></>,
    close: <><path d="m18 6-12 12" /><path d="m6 6 12 12" /></>,
    trash: <><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="m19 6-1 14H6L5 6" /><path d="M10 11v5M14 11v5" /></>,
    image: <><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    heart: <path d="M20.8 8.7c0 4.2-8.8 10-8.8 10s-8.8-5.8-8.8-10a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z" />,
  }
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  )
}

function readGallery() {
  try {
    const saved = JSON.parse(localStorage.getItem(GALLERY_KEY) || '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function App() {
  const [activeRoom, setActiveRoom] = useState('Living room')
  const [activeStyle, setActiveStyle] = useState('Modern')
  const [activePalette, setActivePalette] = useState(palettes[0])
  const [activeTheme, setActiveTheme] = useState(themes[0])
  const [photo, setPhoto] = useState('')
  const [photoFile, setPhotoFile] = useState(null)
  const [selectedDemo, setSelectedDemo] = useState(null)
  const [generated, setGenerated] = useState('')
  const [demoResult, setDemoResult] = useState(null)
  const [gallery, setGallery] = useState(readGallery)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const fileInput = useRef(null)
  const uploadUrl = useRef('')

  useEffect(() => () => {
    if (uploadUrl.current) URL.revokeObjectURL(uploadUrl.current)
  }, [])

  function choosePhoto(file) {
    setError('')
    setNotice('')
    if (!file) return
    const allowed = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowed.includes(file.type)) {
      setError('Please choose a JPG, PNG, or WebP image.')
      return
    }
    if (file.size > MAX_UPLOAD_SIZE) {
      setError('This image is larger than 10 MB. Please choose a smaller photo.')
      return
    }
    if (uploadUrl.current) URL.revokeObjectURL(uploadUrl.current)
    uploadUrl.current = URL.createObjectURL(file)
    setPhoto(uploadUrl.current)
    setPhotoFile(file)
    setSelectedDemo(null)
    setGenerated('')
    setDemoResult(null)
  }

  function chooseDemoRoom(sample) {
    if (uploadUrl.current) URL.revokeObjectURL(uploadUrl.current)
    uploadUrl.current = ''
    setPhoto(sample.input)
    setPhotoFile(null)
    setSelectedDemo(sample)
    setGenerated('')
    setDemoResult(null)
    setActiveRoom(sample.room)
    setActiveStyle(sample.style)
    setActivePalette(palettes.find((palette) => palette.name === sample.color) || palettes[0])
    setActiveTheme(sample.theme)
    setError('')
    setNotice('')
    if (fileInput.current) fileInput.current.value = ''
  }

  function removePhoto() {
    if (uploadUrl.current) URL.revokeObjectURL(uploadUrl.current)
    uploadUrl.current = ''
    setPhoto('')
    setPhotoFile(null)
    setSelectedDemo(null)
    setGenerated('')
    setDemoResult(null)
    setError('')
    if (fileInput.current) fileInput.current.value = ''
  }

  function showDemoResult(sample = selectedDemo) {
    const sampleDesign = sample
      || demoRooms.find((room) => room.room.toLowerCase() === activeRoom.toLowerCase())
      || demoRooms.find((room) => room.style === activeStyle)
      || demoRooms[0]

    setGenerated(sampleDesign.design)
    setDemoResult(sampleDesign)
    setError('')
    setNotice(`Demo Mode is active. Showing the curated "${sampleDesign.name}" sample; it was not generated from your photo by AI.`)
  }

  async function generateDesign() {
    setError('')
    setNotice('')
    if (!photoFile) {
      if (selectedDemo) {
        showDemoResult(selectedDemo)
      } else {
        setError('Add a room photo first so we can create your design.')
      }
      return
    }
    setBusy(true)
    try {
      const body = new FormData()
      body.append('image', photoFile)
      body.append('roomType', activeRoom)
      body.append('style', activeStyle)
      body.append('color', activePalette.name)
      body.append('colorHex', activePalette.color)
      body.append('theme', activeTheme)
      const response = await fetch(API_URL, { method: 'POST', body })
      let result
      try {
        result = await response.json()
      } catch {
        showDemoResult()
        return
      }
      if (!response.ok) {
        const responseError = typeof result.error === 'string' ? result.error : result.error?.message
        const fallbackError = /credit|balance|quota|billing|payment/i.test(responseError || '')
        if (fallbackError || [401, 402, 403, 404, 429].includes(response.status) || response.status >= 500) {
          showDemoResult()
          return
        }
        throw new Error(responseError || `The design service returned an error (${response.status}). Please try again.`)
      }
      const generatedImage = result.imageUrl || result.generatedImageUrl || result.image
      let image
      if (typeof generatedImage === 'string') {
        image = generatedImage
      } else if (generatedImage && typeof generatedImage.data === 'string') {
        const mimeType = generatedImage.mimeType || generatedImage.mime_type || 'image/png'
        image = `data:${mimeType};base64,${generatedImage.data}`
      } else if (generatedImage && typeof generatedImage.uri === 'string') {
        image = generatedImage.uri
      }
      if (!image?.trim()) {
        showDemoResult()
        return
      }
      setGenerated(image)
      setDemoResult(null)
      setNotice('Your AI room design is ready. Save it to keep it in your gallery.')
    } catch (requestError) {
      if (requestError instanceof TypeError) {
        showDemoResult()
      } else {
        setError(requestError instanceof Error
          ? requestError.message
          : 'Something went wrong while generating your design.')
      }
    } finally {
      setBusy(false)
    }
  }

  async function persistGallery(nextGallery) {
    try {
      localStorage.setItem(GALLERY_KEY, JSON.stringify(nextGallery))
      setGallery(nextGallery)
      return true
    } catch {
      setError('Your browser could not save this design. Try a smaller photo or free up browser storage.')
      return false
    }
  }

  async function saveDesign() {
    if (!generated) return
    setError('')
    try {
      let sourcePhoto = demoResult?.input || ''
      if (photoFile) {
        sourcePhoto = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result)
          reader.onerror = () => reject(new Error('Could not read the uploaded photo for saving.'))
          reader.readAsDataURL(photoFile)
        })
      }
      const design = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: demoResult?.name || `${activeStyle} ${activeRoom.toLowerCase()}`,
        room: demoResult?.room || activeRoom,
        style: demoResult?.style || activeStyle,
        color: demoResult?.color || activePalette.name,
        theme: demoResult?.theme || activeTheme,
        sourcePhoto,
        image: generated,
        isDemo: Boolean(demoResult),
        createdAt: new Date().toISOString(),
      }
      if (await persistGallery([design, ...gallery])) {
        setNotice('Saved to your gallery.')
      }
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save this design.')
    }
  }

  function deleteDesign(id) {
    setError('')
    persistGallery(gallery.filter((design) => design.id !== id))
  }

  function goToStudio() {
    document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#home" aria-label="RoomGen AI home">
          <span className="brand-mark"><span /><span /><span /></span>
          <span>roomgen<span className="brand-ai">.ai</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="nav-link active" href="#home">Home</a>
          <a className="nav-link" href="#studio">Studio</a>
          <a className="nav-link" href="#gallery">Gallery</a>
          <a className="nav-link" href="#about">About</a>
        </nav>
        <a className="header-cta" href="#studio">Design your room <Icon name="arrow" size={16} /></a>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR SPACE, REIMAGINED</div>
            <h1>Transform your<br />room with <em>AI.</em></h1>
            <p className="hero-description">A space that feels more like you is just a photo away. Explore thoughtful interiors, made around your room and your taste.</p>
            <div className="hero-actions">
              <button className="button button-dark" onClick={goToStudio}>Get started <Icon name="arrow" size={17} /></button>
              <a className="text-link" href="#inspiration">Explore the gallery <span>↓</span></a>
            </div>
            <div className="hero-proof">
              <div className="avatar-stack" aria-hidden="true"><span>J</span><span>M</span><span>A</span><span>+</span></div>
              <span><strong>Made for your kind of home</strong><br />Ideas for every room, every style.</span>
            </div>
          </div>
          <div className="hero-visual">
            <img className="hero-image" src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=90" alt="Warm contemporary living room with sculptural furniture" />
            <div className="image-caption"><span className="caption-sparkle"><Icon name="sparkle" size={17} /></span><span><strong>A fresh point of view</strong><small>Designed around your space</small></span></div>
            <div className="image-index">01 <span>/</span> 03</div>
          </div>
          <div className="hero-bottom-note"><span>01</span> DESIGN THAT FEELS LIKE HOME <span className="note-line" /></div>
        </section>

        <section className="intro-strip" id="about">
          <div className="intro-label"><span>01 / A NEW WAY TO IMAGINE HOME</span></div>
          <p>Great design isn’t about starting over.<br /><em>It’s about seeing what’s possible.</em></p>
          <span className="intro-note">A little inspiration goes a long way.</span>
        </section>

        <section className="studio-section section-wrap" id="studio">
          <div className="section-heading">
            <div><span className="eyebrow">YOUR PERSONAL DESIGN STUDIO</span><h2>Let’s make room<br />for <em>something new.</em></h2></div>
            <p>Bring a photo. Choose what feels like you.<br />We’ll help you picture what comes next.</p>
          </div>
          <div className="studio-grid">
            <div className="upload-column">
              <div className="card-kicker"><span className="step-number">01</span><span>START WITH YOUR SPACE</span></div>
              <div
                className={`upload-card ${photo ? 'has-photo' : ''}`}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault()
                  choosePhoto(event.dataTransfer.files?.[0])
                }}
              >
                {photo ? (
                  <>
                    <img src={photo} alt="Your uploaded room" className="uploaded-image" />
                    <div className="photo-overlay">
                      <span className="photo-label"><Icon name="check" size={15} /> {selectedDemo ? 'SAMPLE ROOM PHOTO' : 'YOUR ROOM PHOTO'}</span>
                      <div>
                        <button className="icon-button" aria-label="Change room photo" onClick={() => fileInput.current?.click()}><Icon name="image" /></button>
                        <button className="icon-button" aria-label="Remove room photo" onClick={removePhoto}><Icon name="trash" /></button>
                      </div>
                    </div>
                  </>
                ) : (
                  <button className="upload-prompt" onClick={() => fileInput.current?.click()}>
                    <span className="upload-icon"><Icon name="upload" size={22} /></span>
                    <strong>Drop your room photo here</strong>
                    <span>or <u>browse files</u> from your device</span>
                    <small>JPG, PNG or WebP · up to 10 MB</small>
                  </button>
                )}
                <input ref={fileInput} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { choosePhoto(event.target.files?.[0]); event.target.value = '' }} />
              </div>
              <p className="upload-footnote"><Icon name="clock" size={14} /> A clear photo in natural light works best.</p>
              <div className="demo-picker">
                <div className="demo-picker-heading">
                  <h3>Need a quick demo?</h3>
                  <p>Choose a sample room to preview a design direction.</p>
                </div>
                <div className="demo-options">
                  {demoRooms.map((sample) => (
                    <button
                      key={sample.name}
                      className={`demo-option ${selectedDemo?.name === sample.name ? 'selected' : ''}`}
                      onClick={() => chooseDemoRoom(sample)}
                      aria-pressed={selectedDemo?.name === sample.name}
                    >
                      <img src={sample.input} alt="" loading="lazy" />
                      <span>{sample.name}</span>
                    </button>
                  ))}
                </div>
                {selectedDemo && (
                  <div className="sample-showcase">
                    <div className="sample-showcase-heading">
                      <span><Icon name="image" size={15} /> SAMPLE DESIGN DIRECTION</span>
                      <span className="sample-tag">Curated example · not AI-generated</span>
                    </div>
                    <div className="sample-pair">
                      <figure>
                        <img src={selectedDemo.input} alt={`${selectedDemo.name} sample input`} />
                        <figcaption>ROOM PHOTO · SAMPLE</figcaption>
                      </figure>
                      <figure>
                        <img src={selectedDemo.design} alt={`${selectedDemo.name} design inspiration`} />
                        <figcaption>DESIGN INSPIRATION · SAMPLE</figcaption>
                      </figure>
                    </div>
                    <p>These are curated reference photos for your presentation, not an AI makeover of the input. Upload your own photo to connect a real design service.</p>
                  </div>
                )}
              </div>
              {generated && (
                <div className="result-card">
                  <div className="result-heading"><span><Icon name="sparkle" size={16} /> {demoResult ? 'DEMO MODE · SAMPLE DESIGN' : 'YOUR NEW PERSPECTIVE'}</span><button className="save-button" onClick={saveDesign}><Icon name="heart" size={15} /> {demoResult ? 'Save sample' : 'Save design'}</button></div>
                  <img src={generated} alt={demoResult ? `Curated ${demoResult.name} sample design; not AI-generated` : `AI-generated ${activeStyle.toLowerCase()} ${activeRoom.toLowerCase()} design`} />
                  <button className="button button-outline result-reset" onClick={() => { setGenerated(''); setDemoResult(null) }}>Try another design</button>
                </div>
              )}
            </div>

            <div className="preferences-card">
              <div className="card-kicker"><span className="step-number">02</span><span>MAKE IT YOURS</span></div>
              <fieldset className="choice-group">
                <legend>Your room</legend>
                <div className="choice-grid room-choices">
                  {rooms.map((room) => <button key={room} className={`choice-chip ${activeRoom === room ? 'selected' : ''}`} onClick={() => setActiveRoom(room)} aria-pressed={activeRoom === room}>{room}</button>)}
                </div>
              </fieldset>
              <fieldset className="choice-group">
                <legend>Your style</legend>
                <div className="choice-grid style-choices">
                  {styles.map((style) => <button key={style} className={`choice-chip ${activeStyle === style ? 'selected' : ''}`} onClick={() => setActiveStyle(style)} aria-pressed={activeStyle === style}>{style}</button>)}
                </div>
              </fieldset>
              <fieldset className="choice-group">
                <legend>Your colour story <span className="legend-choice">{activePalette.name}</span></legend>
                <div className="palette-row">
                  {palettes.map((palette) => <button key={palette.name} className={`color-swatch ${activePalette.name === palette.name ? 'selected' : ''}`} style={{ '--swatch': palette.color }} onClick={() => setActivePalette(palette)} aria-label={palette.name} aria-pressed={activePalette.name === palette.name} title={palette.name} />)}
                </div>
              </fieldset>
              <fieldset className="choice-group theme-group">
                <legend>The feeling</legend>
                <select value={activeTheme} onChange={(event) => setActiveTheme(event.target.value)} aria-label="Choose a design theme">
                  {themes.map((theme) => <option key={theme}>{theme}</option>)}
                </select>
              </fieldset>
              <button className="button button-dark generate-button" onClick={generateDesign} disabled={busy}>
                <Icon name="sparkle" size={18} /> {busy ? 'Creating your design…' : 'Generate design'} {!busy && <Icon name="arrow" size={17} />}
              </button>
              <p className="privacy-note">Your photo is only sent to the design service you configure.</p>
            </div>
          </div>
          {(error || notice) && <div className={`status-message ${error ? 'error-message' : 'notice-message'}`} role={error ? 'alert' : 'status'}>{error || notice}</div>}
        </section>

        <section className="inspiration-section" id="inspiration">
          <div className="section-wrap">
            <div className="inspiration-heading">
              <div><span className="eyebrow">A LITTLE INSPIRATION</span><h2>Good rooms start<br />with <em>good ideas.</em></h2></div>
              <a className="text-link" href="#studio">Make it your own <Icon name="arrow" size={16} /></a>
            </div>
            <div className="inspiration-grid">
              {inspirations.map((item, index) => (
                <article className={`inspiration-card inspiration-card-${index + 1}`} key={item.name}>
                  <div className="inspiration-image-wrap"><img src={item.image} alt={item.name} loading="lazy" /><span className="inspiration-index">0{index + 1}</span></div>
                  <div className="inspiration-meta"><span>{item.category}</span><h3>{item.name}</h3></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="gallery-section section-wrap" id="gallery">
          <div className="gallery-heading">
            <div><span className="eyebrow">YOUR PERSONAL COLLECTION</span><h2>Rooms worth <em>keeping.</em></h2></div>
            <span className="gallery-count">{gallery.length.toString().padStart(2, '0')} SAVED {gallery.length === 1 ? 'DESIGN' : 'DESIGNS'}</span>
          </div>
          {gallery.length ? (
            <div className="saved-grid">
              {gallery.map((design) => (
                <article className="saved-card" key={design.id}>
                  <div className="saved-image-wrap"><img src={design.image} alt={`${design.title} saved design`} loading="lazy" /><button className="icon-button delete-button" aria-label={`Delete ${design.title}`} onClick={() => deleteDesign(design.id)}><Icon name="trash" /></button></div>
                  <div className="saved-details"><span>{design.room} · {design.style}</span><h3>{design.title}</h3>{design.isDemo && <small>Demo sample; not AI-generated</small>}<small>{new Date(design.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</small></div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-gallery">
              <span className="empty-icon"><Icon name="image" size={25} /></span>
              <div><h3>Your next favourite room starts here.</h3><p>Generate a design you love and save it to build your personal collection.</p></div>
              <a className="button button-outline" href="#studio">Start designing <Icon name="arrow" size={16} /></a>
            </div>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#home"><span className="brand-mark"><span /><span /><span /></span><span>roomgen<span className="brand-ai">.ai</span></span></a>
        <span>Thoughtful spaces, imagined together.</span>
        <a href="#home" className="back-top">BACK TO TOP ↑</a>
      </footer>
    </div>
  )
}

export default App
