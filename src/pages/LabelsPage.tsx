import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'

export function LabelsPage() {
  return (
    <div className="page">
      <Link to="/" className="back"><Icon name="back" size={18} />All storage</Link>
      <div className="empty small">
        <h2>Label printing is on the way</h2>
        <p>You'll be able to print sheets for your bins, or blank labels to set up later.</p>
      </div>
    </div>
  )
}
