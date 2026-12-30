export const currentUser = {
  id: 'studio-user-1',
  name: 'Studio Editor',
  email: 'editor@example.test',
  roles: [{name: 'editor', title: 'Editor'}],
}

export function getStudioCurrentUser() {
  return currentUser
}
