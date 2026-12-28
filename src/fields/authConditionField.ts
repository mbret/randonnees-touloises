import { SelectField } from 'payload'

export const authConditionField: SelectField = {
  name: 'authCondition',
  label: 'Condition d’accès',
  type: 'select',
  options: [
    {
      label: 'Toujours',
      value: 'always',
    },
    {
      label: 'Connecté à l’administration seulement',
      value: 'loggedIn',
    },
    {
      label: 'Non connecté à l’administration seulement',
      value: 'loggedOut',
    },
  ],
}
