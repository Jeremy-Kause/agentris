import { Link } from 'react-router-dom'

function ChatManualLink({ onNavigate }) {
  return (
    <Link
      to="/catat"
      replace
      onClick={onNavigate}
      className="inline-flex h-11 items-center rounded-lg px-1 text-[14.5px] font-bold text-primary hover:underline"
    >
      Catat manual
    </Link>
  )
}

export default ChatManualLink
