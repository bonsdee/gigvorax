import { FaGoogle, FaFacebook } from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import '../css/SocialButtons.css'

export default function SocialButtons() {
  const { loginWithProvider } = useAuth()

  return (
    <div className="social-buttons">
      <button
        onClick={() => loginWithProvider('google')}
        className="social-buttons-btn"
      >
        <FaGoogle size={16} /> Google
      </button>
      <button
        onClick={() => loginWithProvider('facebook')}
        className="social-buttons-btn"
      >
        <FaFacebook size={16} /> Facebook
      </button>
    </div>
  )
}
