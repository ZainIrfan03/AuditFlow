import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { contactContent } from '../../../constants/contact';
import { demoJourneyRoute } from '../../../constants/routes';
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
          <Link className="button button--secondary contact-demo-link" to={demoJourneyRoute}>{contactContent.demoLabel}<ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
