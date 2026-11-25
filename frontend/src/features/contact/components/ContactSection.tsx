import { Check } from 'lucide-react';
import { contactContent } from '../../../constants/contact';
import { ContactForm } from './ContactForm';
import '../styles/contact.css';

export function ContactSection() {
  return (
    <section className="section contact-section" id="contact" aria-labelledby="contact-title">
      <div className="container contact-grid">
        <div className="contact-copy">
          <span className="eyebrow">{contactContent.eyebrow}</span>
          <h1 id="contact-title">{contactContent.title}</h1>
          <p>{contactContent.description}</p>
          <ul className="contact-points">
            {contactContent.points.map((contactPoint) => (
              <li key={contactPoint.title}>
                <span><Check size={17} aria-hidden="true" /></span>
                <div><h3>{contactPoint.title}</h3><p>{contactPoint.description}</p></div>
              </li>
            ))}
          </ul>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
