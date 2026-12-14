# Footer preservation

Evidence: `dist/pages.css` and `dist/contact-editorial.css` align Home footer sheet and Contact at 820px, `max-width:calc(100% - 80px)`; ≤760px retains 24px side insets. Footer grid independently reflows at 16/32/54rem. Footer/navigation sources still match v48.

Preserve: Keep `#contact`, its `.reading` wrapper, and these rail values. Scope every replacement selector beneath `#contact`; leave shared `.reading`, `.section`, `.button`, `.social-row`, heading rules, `page-chrome.js`, and `page-navigation.js` unchanged. Verify non-contact source/rendered sections against `ed8411a`, permitting only the contact runtime branch and accurate Privacy sentence.
