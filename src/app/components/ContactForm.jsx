'use client'

import React, { useState } from "react";

const Field = ({ label, as: Tag = 'input', ...props }) => (
  <label className="block text-[15px] text-mut">
    {label}
    <Tag className={`field ${Tag === 'textarea' ? 'resize-y' : ''}`} {...props} />
  </label>
)

const ContactForm = ({ contact, endpoint }) => {
  const [status, setStatus] = useState('idle') // idle | sending | sent | failed
  const submitLabel = contact?.submit_label ?? 'Send'

  // Posts in place; without JavaScript the form still submits to Formspree natively.
  async function handleSubmit(e) {
    e.preventDefault()
    const form = e.currentTarget
    setStatus('sending')
    try {
      const res = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      if (!res.ok) throw new Error(res.statusText)
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <section aria-labelledby="contact" className="shell grid grid-cols-[repeat(auto-fit,minmax(min(440px,100%),1fr))] gap-x-24 gap-y-14 pb-32 pt-40">
      <div className="reveal">
        <h2 id="contact" className="display text-balance text-[clamp(80px,12.5vw,180px)] !leading-[.82]">{contact?.heading ?? 'Get in touch'}</h2>
        {contact?.blurb && <p className="mt-8 max-w-[440px] text-pretty text-[19px] text-mut">{contact.blurb}</p>}
      </div>

      {endpoint && (
        <form action={endpoint} method="POST" onSubmit={handleSubmit} className="reveal flex flex-col gap-7">
          {contact?.subheading && <p className="wide text-[26px]">{contact.subheading}</p>}
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-7">
            <Field label="First name" name="first_name" autoComplete="given-name" required />
            <Field label="Last name" name="last_name" autoComplete="family-name" />
          </div>
          <Field label="Email address" type="email" name="email" autoComplete="email" required />
          <Field label="Subject" name="subject" />
          <Field label="Message" as="textarea" name="message" rows={3} required />
          <div className="flex flex-wrap items-center gap-5">
            <button type="submit" disabled={status === 'sending'} className="pill min-w-[160px]">
              {status === 'sending' ? 'Sending' : status === 'sent' ? 'Sent' : submitLabel}
            </button>
            <span role="status" className={`text-[15px] ${status === 'failed' ? 'text-bad' : 'text-mut'}`}>
              {status === 'sent' && 'Thanks, your message is on its way.'}
              {status === 'failed' && 'That did not send. Please try again, or use the email address below.'}
            </span>
          </div>
        </form>
      )}
    </section>
  );
};

export default ContactForm;
