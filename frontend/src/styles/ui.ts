export function cx(...parts: Array<string | null | undefined | false>) {
  return parts.filter(Boolean).join(' ')
}

export const button = {
  primary: 'btn btn-primary',
  secondary: 'btn btn-secondary',
  danger: 'btn btn-danger',
}

export const input = 'input'
export const select = 'select'
export const label = 'label'

