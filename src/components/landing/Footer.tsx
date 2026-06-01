import { Sparkles } from 'lucide-react'

export default function Footer() {
  return (
    <footer id="contact" className="relative border-t border-white/5 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
              <Sparkles size={16} className="text-white" />
            </div>
            <span className="text-lg font-bold text-white">黑潮科技</span>
          </div>

          {/* Center text */}
          <p className="text-sm text-gray-500">
            AI HR 解决方案 Demo
          </p>

          {/* Contact */}
          <div className="flex flex-col items-center md:items-end gap-1 text-sm text-gray-500">
            <span>联系邮箱：contact@heichao.ai</span>
            <span>商务合作：bd@heichao.ai</span>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-6 border-t border-white/5 text-center">
          <p className="text-xs text-gray-600">
            &copy; 2026 黑潮科技. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
