import './LoadingScreen.css'

export default function LoadingScreen({ progress = 0 }) {
  return (
    <div className="loading-screen">
      <div className="loading-content">
        <h1 className="loading-title">Christmas Wonderland</h1>
        <p className="loading-subtitle">Entering the magic...</p>
        <div className="loading-bar">
          <div className="loading-fill" style={{ width: `${progress}%` }} />
        </div>
        <p className="loading-percent">{Math.round(progress)}%</p>
      </div>
    </div>
  )
}
