// Lists the elements that can be a contact, booking, purchase, or trust element. Nothing is clicked.
() => {
  const LIMITS = { link: 400, button: 200, form: 30, frame: 30, block: 80 };
  const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, 200);
  const nameOf = (element) => clean([
    element.innerText, element.getAttribute('aria-label'), element.getAttribute('title'), element.tagName === 'INPUT' ? element.value : '',
    ...[...element.querySelectorAll('img[alt]')].map((image) => image.alt),
  ].filter(Boolean).join(' '));
  const isVisible = (element) => {
    const box = element.getBoundingClientRect();
    return box.width > 1 && box.height > 1 && box.right > 0 && box.left < innerWidth && box.bottom + scrollY > 0
      && element.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  };
  const isEnabled = (element) => !element.disabled && !element.closest('[aria-disabled="true"], [inert], fieldset:disabled');
  const hasSubmitHandler = (form) => {
    if (form.getAttribute('action') || form.onsubmit) return true;
    for (let target = form; target; target = target.parentNode) if (window.__auditHasSubmit?.(target)) return true;
    return Boolean(window.__auditHasSubmit?.(window));
  };
  const fieldsOf = (form) => [...form.elements]
    .filter((field) => /^(INPUT|TEXTAREA|SELECT)$/.test(field.tagName) && !/^(hidden|submit|button|image|reset)$/.test(field.type))
    .filter(isVisible)
    .map((field) => clean(`${field.type} ${field.name} ${field.id} ${field.placeholder ?? ''} ${field.autocomplete ?? ''}`));
  const collect = (kind, selector, describe) => [...document.querySelectorAll(selector)].slice(0, LIMITS[kind]).map((element, index) => ({
    ref: `${kind}[${index}]`, kind, text: nameOf(element), visible: isVisible(element), enabled: isEnabled(element),
    href: '', hint: '', fields: [], handled: true, ...describe(element),
  }));

  return [
    ...collect('link', 'a[href]', (link) => {
      const href = link.getAttribute('href').trim();
      const target = href.length > 1 && href.startsWith('#') ? document.getElementById(decodeURI(href.slice(1))) : null;
      return { href: href.startsWith('#') ? href : String(link.href), handled: !href.startsWith('#') || Boolean(target) };
    }),
    ...collect('button', 'button, input[type="submit"], input[type="button"], [role="button"]:not(a)', (button) => ({
      handled: !(button.form && button.type === 'submit') || hasSubmitHandler(button.form),
    })),
    ...collect('form', 'form', (form) => {
      const fields = fieldsOf(form);
      return { href: form.getAttribute('action') ? String(new URL(form.getAttribute('action'), document.baseURI)) : '', fields, visible: fields.length > 0, handled: hasSubmitHandler(form) };
    }),
    ...collect('frame', 'iframe[src]', (frame) => ({ href: String(frame.src) })),
    ...collect('block', ['testimonial', 'review', 'rating'].flatMap((word) => ['class', 'id', 'itemprop', 'aria-label', 'data-testid'].map((name) => `[${name}*="${word}" i]`)).join(', '), (block) => ({
      hint: clean(['class', 'id', 'itemprop', 'aria-label', 'data-testid'].map((name) => block.getAttribute(name) ?? '').join(' ')),
    })),
  ];
}
