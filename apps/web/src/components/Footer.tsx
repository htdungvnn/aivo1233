import { Link } from './Button'

const PRODUCT_LINKS = [
  { label: 'Features', href: '/#features' },
  { label: 'AI Coach', href: '/#ai-coach' },
  { label: 'Nutrition', href: '/#nutrition' },
  { label: 'How It Works', href: '/#how-it-works' },
]

const RESOURCE_LINKS = [
  { label: 'FAQ', href: '/#faq' },
  { label: 'Support', href: '/#cta' },
]

const LEGAL_LINKS = [
  { label: 'Privacy Policy', href: '/#faq' },
  { label: 'Terms of Service', href: '/#faq' },
]

export function Footer() {
  return (
    <footer className="w-full bg-[#0c0e11] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10">
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center">
              <img src="/logo.svg" alt="AIVO" className="h-8 w-auto" />
            </Link>
            <p className="font-body-sm text-body-sm text-[#9ca3af]">
              Your AI-powered fitness and nutrition companion.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-label-lg text-label-lg text-white">Product</h4>
            <ul className="space-y-2 font-body-sm text-body-sm text-[#9ca3af]">
              {PRODUCT_LINKS.map((item) => (
                <li key={item.label}>
                  <Link to={item.href} className="hover:text-[#ff6b00] transition-colors duration-200">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-label-lg text-label-lg text-white">Resources</h4>
            <ul className="space-y-2 font-body-sm text-body-sm text-[#9ca3af]">
              {RESOURCE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link to={item.href} className="hover:text-[#ff6b00] transition-colors duration-200">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="font-label-lg text-label-lg text-white">Legal</h4>
            <ul className="space-y-2 font-body-sm text-body-sm text-[#9ca3af]">
              {LEGAL_LINKS.map((item) => (
                <li key={item.label}>
                  <Link to={item.href} className="hover:text-[#ff6b00] transition-colors duration-200">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="font-body-sm text-body-sm text-[#9ca3af]">© 2025 AIVO. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
