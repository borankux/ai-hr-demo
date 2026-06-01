import { create } from 'zustand'
import type { Role } from '@/types'

interface AuthState {
  role: Role | null
  isLoggedIn: boolean
  username: string
  login: (role: Role) => void
  logout: () => void
  setRole: (role: Role) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  role: null,
  isLoggedIn: false,
  username: '',

  login: (role: Role) => {
    const usernameMap: Record<Role, string> = {
      hr_admin: 'HR 管理员',
      interviewer: '面试官',
      department_head: '部门主管',
      employee: '普通员工',
    }
    set({
      role,
      isLoggedIn: true,
      username: usernameMap[role],
    })
  },

  logout: () => {
    set({
      role: null,
      isLoggedIn: false,
      username: '',
    })
  },

  setRole: (role: Role) => {
    set({ role })
  },
}))
