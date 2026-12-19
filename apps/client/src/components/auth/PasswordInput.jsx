import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import TextInput from './TextInput'

function PasswordInput({ className, toggleText = false, ...props }) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <TextInput
        type={visible ? 'text' : 'password'}
        className={cn(toggleText ? 'pr-28' : 'pr-12', className)}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? 'Sembunyikan password' : 'Tampilkan password'}
        aria-pressed={visible}
        className={cn(
          'absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-xl text-muted-foreground transition-colors hover:text-foreground cursor-pointer',
          toggleText && 'w-auto min-w-12 px-3 text-sm font-semibold text-primary whitespace-nowrap',
        )}
      >
        {toggleText ? (
          visible ? 'Sembunyikan' : 'Tampilkan'
        ) : visible ? (
          <EyeOff className="h-5 w-5" />
        ) : (
          <Eye className="h-5 w-5" />
        )}
      </button>
    </div>
  )
}

export default PasswordInput
