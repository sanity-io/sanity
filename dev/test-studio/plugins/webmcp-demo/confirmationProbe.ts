import {defineCapability, defineField, requiredField} from 'sanity'

/** Changes nothing. `e2e/webmcp` uses it to check the confirmation dialog. */
export const confirmationProbe = defineCapability({
  name: 'demo_confirm',
  title: 'Try the confirmation',
  description: 'Asks the user to confirm, then returns the input. Changes nothing.',
  target: 'studio',
  effect: 'consequential',
  input: [
    requiredField(defineField({name: 'message', type: 'string'})),
    defineField({name: 'sendAt', type: 'datetime'}),
  ],
  run: ({input}) => input,
})
