export interface User {
  id: number
  name: string
  email: string
  role: string
}

export const USERS: User[] = Array.from({ length: 57 }, (_, i) => ({
  id: i + 1,
  name: `User ${i + 1}`,
  email: `user${i + 1}@mail.com`,
  role: i % 2 === 0 ? "Student" : "Instructor",
}))
