import { Banner } from '@payloadcms/ui/elements/Banner'
import React from 'react'

import './index.scss'

const baseClass = 'before-dashboard'

const BeforeDashboard: React.FC = () => {
  return (
    <div className={baseClass}>
      <Banner className={`${baseClass}__banner`} type="success">
        <h4>Welcome! 👋</h4>
      </Banner>
      <p>Use this dashboard to manage your website. Here’s the easiest way to start:</p>
      <ol className={`${baseClass}__instructions`}>
        <li>
          <strong>Site Settings</strong> — set your site name, logo, contact info, and social links.
        </li>
        <li>
          <strong>Media</strong> — upload your photos/videos first.
        </li>
        <li>
          <strong>Pages</strong> — edit the <strong>Home</strong> page to add your content (gallery, about, videos, etc.).
        </li>
        <li>
          <strong>Photos / Videos / Galleries</strong> — add your work so it appears on the site.
        </li>
      </ol>
      <p style={{ marginTop: '1rem' }}>
        Tip: after changing something, click <strong>Save</strong>. Your website will update automatically.
      </p>
    </div>
  )
}

export default BeforeDashboard
