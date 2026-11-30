export const normalizeTelegramLink = (value?: string | null): string => {
  const rawValue = String(value || '').trim()
  if (!rawValue) return ''

  if (/^https?:\/\//i.test(rawValue)) {
    return rawValue
  }

  if (/^(t\.me|telegram\.me)\//i.test(rawValue)) {
    return `https://${rawValue.replace(/^\/+/, '')}`
  }

  return `https://t.me/${rawValue.replace(/^@+/, '')}`
}

export const formatTelegramDisplay = (value?: string | null): string => {
  const rawValue = String(value || '').trim()
  if (!rawValue) return ''

  if (/^(https?:\/\/)?(t\.me|telegram\.me)\//i.test(rawValue)) {
    return rawValue.replace(/^https?:\/\//i, '')
  }

  return `@${rawValue.replace(/^@+/, '')}`
}
