const MIN_PASSWORD_LENGTH = 12

/** Payload alone accepts a password of 3 characters. It refuses an empty one itself. */
export const validatePasswordLength = (value?: null | string) =>
  !value ||
  value.length >= MIN_PASSWORD_LENGTH ||
  `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`
