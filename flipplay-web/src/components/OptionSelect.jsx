import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export default function OptionSelect({ label, options, value, onChange, icon: Icon, name, ...buttonProps }) {
  const id = useId();
  const root = useRef(null);
  const list = useRef(null);
  const selected = Math.max(0, options.findIndex((option) => option.id === value));
  const [cursor, setCursor] = useState(null);
  const open = cursor !== null;
  const TriggerIcon = selected === 0 && Icon ? Icon : options[selected].icon;

  useLayoutEffect(() => {
    if (!open) return;
    const menu = list.current;
    function position() {
      const rect = root.current.getBoundingClientRect();
      const above = rect.top - 18;
      const below = window.innerHeight - rect.bottom - 18;
      const flip = below < menu.scrollHeight + 2 && above > below;
      menu.dataset.side = flip ? 'top' : 'bottom';
      menu.style.maxHeight = Math.max(0, flip ? above : below) + 'px';
    }
    function dismiss(event) {
      if (!root.current.contains(event.target)) setCursor(null);
    }
    position();
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, { passive: true });
    document.addEventListener('pointerdown', dismiss);
    return () => {
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position);
      document.removeEventListener('pointerdown', dismiss);
    };
  }, [open]);

  useLayoutEffect(() => {
    if (open && list.current.scrollHeight > list.current.clientHeight) {
      list.current.children[cursor].scrollIntoView({ block: 'nearest' });
    }
  }, [cursor, open]);

  function choose(index) {
    setCursor(null);
    if (options[index].id !== value) onChange(options[index].id);
  }

  function onKeyDown(event) {
    if (event.ctrlKey || event.metaKey) return;
    const { key } = event;
    const last = options.length - 1;
    if (key === 'Escape' && open) setCursor(null);
    else if (key === 'ArrowDown') setCursor(open ? Math.min(cursor + 1, last) : selected);
    else if (key === 'ArrowUp') setCursor(open ? Math.max(cursor - 1, 0) : selected);
    else if (key === 'Home') setCursor(0);
    else if (key === 'End') setCursor(last);
    else if (key === 'Enter' || key === ' ') open ? choose(cursor) : setCursor(selected);
    else if (/^[a-z]$/i.test(key)) {
      const match = options.findIndex((option) => option.label.toLowerCase().startsWith(key.toLowerCase()));
      if (match !== -1) setCursor(match);
    } else return;
    event.preventDefault();
  }

  return (
    <div className="filter" ref={root}>
      {name && <input type="hidden" name={name} value={value} />}
      <button {...buttonProps} type="button" className="filter-trigger" role="combobox" aria-label={label}
        aria-controls={id} aria-expanded={open} aria-activedescendant={open ? id + '-' + cursor : undefined}
        onClick={() => setCursor(open ? null : selected)} onBlur={() => setCursor(null)} onKeyDown={onKeyDown}>
        <TriggerIcon aria-hidden="true" className={Icon ? undefined : 'filter-symbol'} data-symbol={value} />
        <span key={value}>{options[selected].label}</span>
        <ChevronDown className="filter-arrow" aria-hidden="true" />
      </button>
      <ul id={id} className="filter-menu" role="listbox" aria-label={label} aria-hidden={!open}
        ref={list} onMouseDown={(event) => event.preventDefault()}>
        {options.map(({ id: key, label: name, icon: OptionIcon }, index) => (
          <li key={key} id={id + '-' + index} role="option" aria-selected={index === selected}
            data-active={index === cursor} style={{ '--order': index, '--reverse': options.length - index - 1 }}
            onPointerMove={(event) => { if (event.pointerType === 'mouse') setCursor(index); }}
            onClick={() => choose(index)}>
            <OptionIcon className="filter-symbol" data-symbol={key} aria-hidden="true" />
            {name}
            {index === selected && <Check className="filter-check" aria-hidden="true" />}
          </li>
        ))}
      </ul>
    </div>
  );
}
