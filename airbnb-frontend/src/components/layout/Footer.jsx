import { Link } from 'react-router-dom'

const footerLinks = {
  Explore: [
    { label: 'All Properties', to: '/properties' },
    { label: 'Beach Houses', to: '/properties?propertyType=house&city=beach' },
    { label: 'City Apartments', to: '/properties?propertyType=apartment' },
    { label: 'Villas', to: '/properties?propertyType=villa' },
  ],
  Company: [
    { label: 'About Us', to: '#' },
    { label: 'Careers', to: '#' },
    { label: 'Press', to: '#' },
    { label: 'Blog', to: '#' },
  ],
  Support: [
    { label: 'Help Center', to: '#' },
    { label: 'Safety Info', to: '#' },
    { label: 'Cancellation Policy', to: '#' },
    { label: 'Contact Us', to: '#' },
  ],
}

export default function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-100 mt-20">
      <div className="section-pad py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-rouge-500 rounded-xl flex items-center justify-center shadow-rouge">
                <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
              </div>
              <span className="font-display font-bold text-xl text-gray-900">
                Stay<span className="text-rouge-500">Nest</span>
              </span>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed max-w-[220px]">
              Find your perfect stay — unique homes and experiences around the world.
            </p>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h4 className="font-semibold text-gray-900 text-sm mb-4">{heading}</h4>
              <ul className="space-y-2.5">
                {links.map(({ label, to }) => (
                  <li key={label}>
                    <Link to={to} className="text-sm text-gray-500 hover:text-rouge-500 transition-colors">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="divider mt-10" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <p>© {new Date().getFullYear()} StayNest, Inc. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="#" className="hover:text-gray-600 transition-colors">Privacy</Link>
            <Link to="#" className="hover:text-gray-600 transition-colors">Terms</Link>
            <Link to="#" className="hover:text-gray-600 transition-colors">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
